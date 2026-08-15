import { createInitialState, normalizeState, type RoundState } from "./state";

const STORAGE_KEY = "bac-dpm-round-v1";

export function loadState(): RoundState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return normalizeState(JSON.parse(raw)) ?? createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveState(state: RoundState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage should not break the tracker.
  }
}
