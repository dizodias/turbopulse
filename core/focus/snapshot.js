import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * @typedef {{
 *   id: string,
 *   createdAt: number,
 *   profileId: string,
 *   metricsBefore: object,
 *   actions: Array<{
 *     type: 'end_process',
 *     name: string,
 *     pid: number,
 *     memoryMb: number,
 *     commandHint?: string,
 *     reversed: boolean
 *   }>,
 *   active: boolean
 * }} SessionSnapshot
 */

export function snapshotPath(userDataPath) {
  return path.join(userDataPath, 'session-snapshot.json');
}

export function sessionLogPath(userDataPath) {
  return path.join(userDataPath, 'session-log.json');
}

/** @returns {Promise<SessionSnapshot|null>} */
export async function loadSnapshot(userDataPath) {
  try {
    const raw = await fs.readFile(snapshotPath(userDataPath), 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** @param {SessionSnapshot} snapshot */
export async function saveSnapshot(userDataPath, snapshot) {
  await fs.mkdir(userDataPath, { recursive: true });
  await fs.writeFile(snapshotPath(userDataPath), JSON.stringify(snapshot, null, 2), 'utf8');
}

export async function clearSnapshot(userDataPath) {
  try {
    await fs.unlink(snapshotPath(userDataPath));
  } catch {
    /* ignore */
  }
}

export async function appendSessionLog(userDataPath, entry) {
  await fs.mkdir(userDataPath, { recursive: true });
  let log = [];
  try {
    log = JSON.parse(await fs.readFile(sessionLogPath(userDataPath), 'utf8'));
  } catch {
    log = [];
  }
  if (!Array.isArray(log)) log = [];
  log.unshift({ ...entry, at: Date.now() });
  log = log.slice(0, 50);
  await fs.writeFile(sessionLogPath(userDataPath), JSON.stringify(log, null, 2), 'utf8');
  return log;
}

export async function readSessionLog(userDataPath) {
  try {
    const log = JSON.parse(await fs.readFile(sessionLogPath(userDataPath), 'utf8'));
    return Array.isArray(log) ? log : [];
  } catch {
    return [];
  }
}
