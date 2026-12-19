// Everything the app remembers stays on this device. Nothing is sent anywhere.
const KEY = 'python-quest-v1';
const EMPTY = { name: '', stars: {}, drafts: {}, costume: 0, muted: false, unlockAll: false, slow: false };

function load() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...EMPTY };
  }
}

let state = load();

export const getState = () => state;

export function setState(patch) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private browsing: progress lasts until the tab closes.
  }
  return state;
}

export const resetState = () => setState({ ...EMPTY, name: state.name, stars: {}, drafts: {} });
