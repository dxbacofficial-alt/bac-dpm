import "./styles.css";
import { render, readCardId, readSuit, type UiState } from "./render";
import {
  resetRound,
  selectSuit,
  toggleCard,
  undo,
  type RoundState,
} from "./state";
import { loadState, saveState } from "./storage";

const appElement = document.querySelector<HTMLDivElement>("#app");
if (!appElement) {
  throw new Error("Không tìm thấy #app");
}
const app: HTMLElement = appElement;

let state: RoundState = loadState();
const ui: UiState = { confirmReset: false };

function commit(next: RoundState): void {
  state = next;
  ui.confirmReset = false;
  saveState(state);
  render(app, state, ui);
}

function paint(): void {
  render(app, state, ui);
}

app.addEventListener("click", (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>("[data-action]");
  if (!target) return;

  const action = target.dataset.action;
  if (!action) return;

  if (action === "select-suit") {
    const suit = readSuit(target);
    if (suit) commit(selectSuit(state, suit));
    return;
  }

  if (action === "toggle") {
    const cardId = readCardId(target);
    if (cardId) commit(toggleCard(state, cardId));
    return;
  }

  if (action === "undo") {
    commit(undo(state));
    return;
  }

  if (action === "dialog-noop") {
    return;
  }

  if (action === "reset-request") {
    ui.confirmReset = true;
    paint();
    return;
  }

  if (action === "reset-cancel") {
    ui.confirmReset = false;
    paint();
    return;
  }

  if (action === "reset-confirm") {
    commit(resetRound(state));
  }
});

paint();
