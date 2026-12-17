import { createJSONStorage, type StateStorage } from "zustand/middleware";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

/**
 * SSR-safe localStorage adapter for Zustand persist.
 * Prevents Node.js v25+/v26+ ExperimentalWarning when referencing localStorage during prerendering.
 */
export const clientLocalStorage = createJSONStorage(() =>
  typeof window !== "undefined" ? window.localStorage : noopStorage
);
