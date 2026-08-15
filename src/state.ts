import { type CardId, type Suit, isCardId } from "./deck";

export interface LastAction {
  type: "mark" | "unmark";
  cardId: CardId;
}

export interface RoundState {
  playedIds: CardId[];
  selectedSuit: Suit;
  lastAction: LastAction | null;
  updatedAt: number;
}

export function createInitialState(): RoundState {
  return {
    playedIds: [],
    selectedSuit: "hearts",
    lastAction: null,
    updatedAt: Date.now(),
  };
}

export function isPlayed(state: RoundState, cardId: CardId): boolean {
  return state.playedIds.includes(cardId);
}

export function remainingTotal(state: RoundState): number {
  return 52 - state.playedIds.length;
}

export function remainingBySuit(state: RoundState, suit: Suit): number {
  const played = state.playedIds.filter((id) => id.startsWith(`${suit}-`)).length;
  return 13 - played;
}

export function selectSuit(state: RoundState, suit: Suit): RoundState {
  if (state.selectedSuit === suit) return state;
  return { ...state, selectedSuit: suit };
}

export function toggleCard(state: RoundState, cardId: CardId): RoundState {
  if (isPlayed(state, cardId)) {
    return {
      ...state,
      playedIds: state.playedIds.filter((id) => id !== cardId),
      lastAction: { type: "unmark", cardId },
      updatedAt: Date.now(),
    };
  }

  return {
    ...state,
    playedIds: [...state.playedIds, cardId],
    lastAction: { type: "mark", cardId },
    updatedAt: Date.now(),
  };
}

export function undo(state: RoundState): RoundState {
  const action = state.lastAction;
  if (!action) return state;

  if (action.type === "mark") {
    return {
      ...state,
      playedIds: state.playedIds.filter((id) => id !== action.cardId),
      lastAction: null,
      updatedAt: Date.now(),
    };
  }

  if (isPlayed(state, action.cardId)) {
    return { ...state, lastAction: null, updatedAt: Date.now() };
  }

  return {
    ...state,
    playedIds: [...state.playedIds, action.cardId],
    lastAction: null,
    updatedAt: Date.now(),
  };
}

export function resetRound(state: RoundState): RoundState {
  return {
    ...createInitialState(),
    selectedSuit: state.selectedSuit,
  };
}

export function normalizeState(raw: unknown): RoundState | null {
  if (!raw || typeof raw !== "object") return null;

  const data = raw as Partial<RoundState>;
  const playedIds = Array.isArray(data.playedIds)
    ? data.playedIds.filter(isCardId)
    : [];

  const selectedSuit: Suit =
    data.selectedSuit === "spades" ||
    data.selectedSuit === "hearts" ||
    data.selectedSuit === "diamonds" ||
    data.selectedSuit === "clubs"
      ? data.selectedSuit
      : "hearts";

  let lastAction: LastAction | null = null;
  if (
    data.lastAction &&
    (data.lastAction.type === "mark" || data.lastAction.type === "unmark") &&
    isCardId(data.lastAction.cardId)
  ) {
    lastAction = {
      type: data.lastAction.type,
      cardId: data.lastAction.cardId,
    };
  }

  return {
    playedIds,
    selectedSuit,
    lastAction,
    updatedAt: typeof data.updatedAt === "number" ? data.updatedAt : Date.now(),
  };
}
