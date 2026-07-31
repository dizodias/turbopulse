import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { getProfile } from '../profiles/profiles.js';
import { canActOnProcess } from '../safety/canAct.js';
import { normalizeProcessName } from '../safety/protectList.js';
import { resolvePausePatterns } from '../focus/turboOptions.js';

const execFileAsync = promisify(execFile);

/**
 * @typedef {{
 *   name: string,
 *   pid: number,
 *   memoryMb: number,
 *   ramPercent: number,
 *   cpuPercent: number|null,
 *   gpuPercent: number|null,
 *   path: string|null,
 *   safeToPause: boolean,
 *   safety: 'safe'|'protected'|'unknown'
 * }} ProcessInfo
 */

/**
 * Collect RAM + enriched process pressure.
 */
export async function collectMetrics(profileId = 'common') {
  const totalMb = Math.round(os.totalmem() / (1024 * 1024));
  const freeMb = Math.round(os.freemem() / (1024 * 1024));
  const usedMb = totalMb - freeMb;
  const usedPercent = totalMb > 0 ? Math.round((usedMb / totalMb) * 100) : 0;

  let processes = [];
  try {
    processes = await listProcesses();
  } catch {
    processes = [];
  }

  const profile = getProfile(profileId);
  const pausePatterns = resolvePausePatterns(profile, 'advanced', {
    sync: true,
    updaters: true,
    social: true,
    browsers: true,
    overlays: true,
    searchIndexer: true,
    rgb: true,
    docker: false,
  });

  processes = processes.map((p) => annotateSafety(p, profile, pausePatterns, totalMb));

  const backgroundCount = processes.filter((p) => {
    const n = (p.name || '').toLowerCase();
    return n && n !== 'system idle process' && n !== 'system' && n !== 'idle';
  }).length;

  const ranked = [...processes].sort((a, b) => {
    const scoreA = (a.memoryMb || 0) + (a.cpuPercent || 0) * 2;
    const scoreB = (b.memoryMb || 0) + (b.cpuPercent || 0) * 2;
    return scoreB - scoreA;
  });

  return {
    timestamp: Date.now(),
    ram: { totalMb, freeMb, usedMb, usedPercent },
    cpuCount: os.cpus()?.length || 1,
    processCount: backgroundCount,
    topByRam: ranked.slice(0, 20),
    processes,
  };
}

function annotateSafety(proc, profile, pausePatterns, totalMb) {
  const nameNorm = normalizeProcessName(proc.name);
  const gate = canActOnProcess(proc.name, profile.protectExtra || [], 'soft');
  const matchesPause = pausePatterns.some((pat) => nameNorm.includes(pat));
  let safety = 'unknown';
  let safeToPause = false;
  if (!gate.allowed) {
    safety = 'protected';
    safeToPause = false;
  } else if (matchesPause) {
    safety = 'safe';
    safeToPause = true;
  }
  const ramPercent =
    totalMb > 0 ? Math.round(((proc.memoryMb || 0) / totalMb) * 1000) / 10 : 0;
  return {
    ...proc,
    ramPercent,
    safeToPause,
    safety,
  };
}

/**
 * @returns {Promise<ProcessInfo[]>}
 */
export async function listProcesses() {
  if (process.platform !== 'win32') {
    return listProcessesUnix();
  }
  return listProcessesWindows();
}

async function listProcessesWindows() {
  const logical = Math.max(os.cpus()?.length || 1, 1);
  const script = `
$ErrorActionPreference = 'SilentlyContinue'
$cpuMap = @{}
try {
  Get-CimInstance Win32_PerfFormattedData_PerfProc_Process |
    Where-Object { $_.IDProcess -gt 0 } |
    ForEach-Object { $cpuMap[[int]$_.IDProcess] = [double]$_.PercentProcessorTime }
} catch {}

Get-Process |
  Where-Object { $_.Id -gt 0 } |
  ForEach-Object {
    $path = $null
    try { $path = $_.Path } catch {}
    [pscustomobject]@{
      Id = $_.Id
      ProcessName = $_.ProcessName
      WS = [math]::Round($_.WorkingSet64/1MB,1)
      Path = $path
      CpuRaw = $(if ($cpuMap.ContainsKey([int]$_.Id)) { $cpuMap[[int]$_.Id] } else { $null })
    }
  } | ConvertTo-Json -Compress
`;

  const { stdout } = await execFileAsync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', script],
    { windowsHide: true, maxBuffer: 20 * 1024 * 1024 }
  );
  const raw = stdout.trim();
  if (!raw) return [];
  const data = JSON.parse(raw);
  const arr = Array.isArray(data) ? data : [data];

  const gpuByPid = await sampleGpuByPid();

  return arr
    .filter((p) => p && p.ProcessName)
    .map((p) => {
      const cpuRaw = p.CpuRaw == null ? null : Number(p.CpuRaw);
      const cpuPercent =
        cpuRaw == null ? null : Math.min(100, Math.round((cpuRaw / logical) * 10) / 10);
      const pid = Number(p.Id);
      return {
        name: String(p.ProcessName),
        pid,
        memoryMb: Number(p.WS) || 0,
        ramPercent: 0,
        cpuPercent,
        gpuPercent: gpuByPid[pid] ?? null,
        path: p.Path ? String(p.Path) : null,
        safeToPause: false,
        safety: 'unknown',
      };
    });
}

/**
 * Best-effort GPU per PID (NVIDIA compute apps). Returns {} if unavailable.
 */
async function sampleGpuByPid() {
  /** @type {Record<number, number>} */
  const map = {};
  try {
    const { stdout } = await execFileAsync(
      'nvidia-smi',
      [
        '--query-compute-apps=pid,used_gpu_memory',
        '--format=csv,noheader,nounits',
      ],
      { windowsHide: true, timeout: 2500 }
    );
    for (const line of stdout.split(/\r?\n/)) {
      const parts = line.split(',').map((s) => s.trim());
      if (parts.length < 2) continue;
      const pid = Number(parts[0]);
      const mem = Number(parts[1]);
      if (pid > 0 && Number.isFinite(mem)) {
        // Relative hint: map MB to a soft 0–100 scale (cap 2048 MB ≈ 100%)
        map[pid] = Math.min(100, Math.round((mem / 2048) * 100));
      }
    }
  } catch {
    /* GPU probe optional */
  }
  return map;
}

async function listProcessesUnix() {
  try {
    const { stdout } = await execFileAsync('ps', ['-A', '-o', 'pid=,comm=,rss=,%cpu='], {
      maxBuffer: 5 * 1024 * 1024,
    });
    return stdout
      .trim()
      .split('\n')
      .map((line) => {
        const parts = line.trim().split(/\s+/);
        const pid = Number(parts[0]);
        const cpu = Number(parts[parts.length - 1]);
        const rssKb = Number(parts[parts.length - 2]);
        const name = parts.slice(1, -2).join(' ');
        return {
          name: name || 'unknown',
          pid,
          memoryMb: Math.round((rssKb / 1024) * 10) / 10,
          ramPercent: 0,
          cpuPercent: Number.isFinite(cpu) ? cpu : null,
          gpuPercent: null,
          path: null,
          safeToPause: false,
          safety: 'unknown',
        };
      })
      .filter((p) => p.pid > 0);
  } catch {
    return [];
  }
}
