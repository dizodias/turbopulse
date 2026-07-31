/**
 * Ensures the Electron binary is present (some npm script policies skip postinstall).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const electronDir = path.dirname(require.resolve('electron/package.json'));
const pathTxt = path.join(electronDir, 'path.txt');
const exeHint = process.platform === 'win32' ? 'electron.exe' : 'electron';
const exePath = path.join(electronDir, 'dist', exeHint);

if (fs.existsSync(exePath) && fs.existsSync(pathTxt)) {
  process.exit(0);
}

console.log('Electron binary missing — running install.js…');
const result = spawnSync(process.execPath, [path.join(electronDir, 'install.js')], {
  stdio: 'inherit',
  env: process.env,
});

if (result.status !== 0 || !fs.existsSync(exePath)) {
  console.warn(
    'Automatic Electron install incomplete. On Windows you can expand the cached zip into node_modules/electron/dist and write path.txt = electron.exe'
  );
  process.exit(0);
}
