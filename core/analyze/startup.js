import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/**
 * Best-effort startup entries (Run keys). Session-safe read only.
 * @returns {Promise<Array<{ name: string, command: string, hive: string }>>}
 */
export async function listStartupEntries() {
  if (process.platform !== 'win32') return [];

  const script = `
$ErrorActionPreference = 'SilentlyContinue'
$paths = @(
  'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run',
  'HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'
)
$result = @()
foreach ($p in $paths) {
  $props = Get-ItemProperty -Path $p
  if (-not $props) { continue }
  $props.PSObject.Properties | Where-Object {
    $_.Name -notin @('PSPath','PSParentPath','PSChildName','PSDrive','PSProvider')
  } | ForEach-Object {
    $result += [pscustomobject]@{
      Name = $_.Name
      Command = [string]$_.Value
      Hive = $p
    }
  }
}
$result | ConvertTo-Json -Compress
`;

  try {
    const { stdout } = await execFileAsync(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { windowsHide: true, maxBuffer: 2 * 1024 * 1024 }
    );
    const raw = stdout.trim();
    if (!raw) return [];
    const data = JSON.parse(raw);
    const arr = Array.isArray(data) ? data : [data];
    return arr
      .filter((e) => e && e.Name)
      .map((e) => ({
        name: String(e.Name),
        command: String(e.Command || ''),
        hive: String(e.Hive || ''),
      }));
  } catch {
    return [];
  }
}
