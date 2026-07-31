import fs from 'node:fs/promises';
import path from 'node:path';

const DEFAULTS = {
  profileId: null,
  locale: 'pt-BR',
  focusCloseNoticeSeen: false,
  pauseDocker: false,
  onboardingDone: false,
  usageMode: 'normal',
  turboOptions: null,
};

export function prefsPath(userDataPath) {
  return path.join(userDataPath, 'preferences.json');
}

export async function loadPrefs(userDataPath) {
  try {
    const raw = await fs.readFile(prefsPath(userDataPath), 'utf8');
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

export async function savePrefs(userDataPath, patch) {
  const current = await loadPrefs(userDataPath);
  const next = { ...current, ...patch };
  await fs.mkdir(userDataPath, { recursive: true });
  await fs.writeFile(prefsPath(userDataPath), JSON.stringify(next, null, 2), 'utf8');
  return next;
}
