/** In-memory live optimization log for the Log window. */

/** @type {Array<{ ts: number, level: string, message: string }>} */
let lines = [];
/** @type {Set<(entry: object) => void>} */
const listeners = new Set();

const MAX = 500;

export function pushLiveLog(message, level = 'info') {
  const entry = { ts: Date.now(), level, message: String(message) };
  lines.push(entry);
  if (lines.length > MAX) lines = lines.slice(-MAX);
  for (const fn of listeners) {
    try {
      fn(entry);
    } catch {
      /* ignore */
    }
  }
  return entry;
}

export function getLiveLog() {
  return [...lines];
}

export function clearLiveLog() {
  lines = [];
}

export function subscribeLiveLog(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
