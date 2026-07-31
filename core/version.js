import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PKG = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

/** App version — single source of truth: package.json (same pattern as gerador-apk). */
export const APP_VERSION = String(PKG.version || '0.0.0');

export function getVersionInfo() {
  return {
    version: APP_VERSION,
    name: PKG.name || 'turbopulse',
  };
}
