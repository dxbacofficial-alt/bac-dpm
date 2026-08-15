import { cardsOfSuit, SUIT_META, SUITS, type CardId, type Suit } from "./deck";
import {
  isPlayed,
  remainingBySuit,
  remainingTotal,
  type RoundState,
} from "./state";

export interface UiState {
  confirmReset: boolean;
}

function suitClass(suit: Suit): string {
  return SUIT_META[suit].tone === "red" ? "tone-red" : "tone-black";
}

function renderHeader(state: RoundState): string {
  const remaining = remainingTotal(state);
  const undoDisabled = state.lastAction ? "" : "disabled";

  return `
    <header class="header">
      <div class="header-copy">
        <p class="kicker">Bảng theo dõi · Tiến lên miền Bắc</p>
        <h1 class="total">
          Còn <span class="total-num">${remaining}</span>/52 quân
        </h1>
      </div>
      <div class="header-actions">
        <button
          class="btn btn-ghost"
          type="button"
          data-action="undo"
          ${undoDisabled}
        >
          Hoàn tác
        </button>
        <button class="btn btn-danger" type="button" data-action="reset-request">
          Reset ván
        </button>
      </div>
    </header>
  `;
}

function renderGrid(state: RoundState): string {
  const suit = state.selectedSuit;
  const meta = SUIT_META[suit];
  const left = remainingBySuit(state, suit);
  const cards = cardsOfSuit(suit);

  const buttons = cards
    .map((card) => {
      const played = isPlayed(state, card.id);
      const twoClass = card.rank === "2" ? " rank-two" : "";
      return `
        <button
          class="rank-btn ${suitClass(suit)}${twoClass}${played ? " is-played" : ""}"
          type="button"
          data-action="toggle"
          data-card="${card.id}"
          aria-pressed="${played}"
        >
          <span class="rank-symbol">${meta.symbol}</span>
          <span class="rank-value">${card.rank}</span>
          <span class="rank-state">${played ? "Đã ra" : "Còn"}</span>
        </button>
      `;
    })
    .join("");

  return `
    <main class="board">
      <div class="board-heading">
        <h2 class="${suitClass(suit)}">
          <span class="heading-symbol">${meta.symbol}</span>
          ${meta.label}
        </h2>
        <p>${left}/13 quân còn lại</p>
      </div>
      <div class="rank-grid">${buttons}</div>
    </main>
  `;
}

function renderSuitNav(state: RoundState): string {
  const buttons = SUITS.map((suit) => {
    const meta = SUIT_META[suit];
    const left = remainingBySuit(state, suit);
    const selected = state.selectedSuit === suit ? " is-selected" : "";
    return `
      <button
        class="suit-btn ${suitClass(suit)}${selected}"
        type="button"
        data-action="select-suit"
        data-suit="${suit}"
        aria-pressed="${state.selectedSuit === suit}"
      >
        <span class="suit-symbol">${meta.symbol}</span>
        <span class="suit-label">${meta.label}</span>
        <span class="suit-count">${left}/13</span>
      </button>
    `;
  }).join("");

  return `<nav class="suit-nav" aria-label="Chọn chất">${buttons}</nav>`;
}

function renderConfirm(state: RoundState): string {
  const remaining = remainingTotal(state);
  const played = 52 - remaining;
  return `
    <div class="overlay" data-action="reset-cancel">
      <div class="dialog" data-action="dialog-noop" role="dialog" aria-modal="true" aria-labelledby="reset-title">
        <h2 id="reset-title">Reset ván này?</h2>
        <p>Sẽ đưa toàn bộ 52 quân về trạng thái chưa ra. Hiện đã đánh dấu ${played} quân.</p>
        <div class="dialog-actions">
          <button class="btn btn-ghost" type="button" data-action="reset-cancel">Hủy</button>
          <button class="btn btn-danger" type="button" data-action="reset-confirm">Xóa ván</button>
        </div>
      </div>
    </div>
  `;
}

export function render(app: HTMLElement, state: RoundState, ui: UiState): void {
  app.innerHTML = `
    ${renderHeader(state)}
    ${renderGrid(state)}
    ${renderSuitNav(state)}
    ${ui.confirmReset ? renderConfirm(state) : ""}
  `;
}

export function readCardId(el: HTMLElement): CardId | null {
  const value = el.dataset.card;
  return value ? (value as CardId) : null;
}

export function readSuit(el: HTMLElement): Suit | null {
  const value = el.dataset.suit;
  if (
    value === "spades" ||
    value === "hearts" ||
    value === "diamonds" ||
    value === "clubs"
  ) {
    return value;
  }
  return null;
}
