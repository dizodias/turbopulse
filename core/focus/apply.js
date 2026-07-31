import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomUUID } from 'node:crypto';
import { collectMetrics } from '../metrics/metrics.js';
import { getProfile } from '../profiles/profiles.js';
import { canActOnProcess } from '../safety/canAct.js';
import { normalizeProcessName } from '../safety/protectList.js';
import { saveSnapshot, appendSessionLog } from './snapshot.js';
import { pushLiveLog } from './liveLog.js';
import { resolvePausePatterns, turboCap } from './turboOptions.js';

const execFileAsync = promisify(execFile);

/**
 * Apply Focus / Turbo Mode (session-only).
 */
export async function startFocus({ userDataPath, profileId, options = {} }) {
  const profile = getProfile(profileId);
  const usageMode = options.usageMode === 'advanced' ? 'advanced' : 'normal';
  const selectedOptions = options.turboOptions || {};
  const metricsBefore = await collectMetrics(profile.id);

  let pausePatterns = resolvePausePatterns(profile, usageMode, selectedOptions);

  if (profile.dockerAsk && (options.pauseDocker || selectedOptions.docker)) {
    pausePatterns = [
      ...pausePatterns,
      'docker desktop',
      'com.docker.backend',
      'com.docker.service',
    ];
  }

  pushLiveLog(
    `Aceleração ${usageMode === 'advanced' ? 'completa' : 'simples'} · perfil ${profile.id}${profile.fpsFocus ? ' (jogos)' : ''} — preparando snapshot`,
    'info'
  );

  const protectExtra = profile.protectExtra || [];
  const candidates = [];
  const seenNames = new Set();

  for (const p of metricsBefore.processes) {
    const nameNorm = normalizeProcessName(p.name);
    if (seenNames.has(nameNorm)) continue;
    const matches = pausePatterns.some((pat) => nameNorm.includes(pat.toLowerCase()));
    if (!matches) continue;
    const gate = canActOnProcess(p.name, protectExtra, 'soft');
    if (!gate.allowed) {
      pushLiveLog(`Protegido (ignorado): ${p.name}`, 'warn');
      continue;
    }
    seenNames.add(nameNorm);
    candidates.push(p);
  }

  const cap = turboCap(usageMode);
  const toAct = candidates.sort((a, b) => b.memoryMb - a.memoryMb).slice(0, cap);

  /** @type {import('./snapshot.js').SessionSnapshot} */
  const snapshot = {
    id: randomUUID(),
    createdAt: Date.now(),
    profileId: profile.id,
    usageMode,
    metricsBefore: {
      ram: metricsBefore.ram,
      processCount: metricsBefore.processCount,
    },
    actions: [],
    active: true,
  };

  await saveSnapshot(userDataPath, snapshot);
  pushLiveLog(`Snapshot ${snapshot.id.slice(0, 8)} gravado · até ${cap} ações`, 'info');

  for (const proc of toAct) {
    pushLiveLog(
      `Pausando ${proc.name} (PID ${proc.pid}) · memória ~${Math.round(proc.memoryMb)} MB`,
      'action'
    );
    const ended = await endProcess(proc.pid);
    snapshot.actions.push({
      type: 'end_process',
      name: proc.name,
      pid: proc.pid,
      memoryMb: proc.memoryMb,
      reversed: false,
      success: ended.ok,
      error: ended.error || null,
    });
    pushLiveLog(
      ended.ok
        ? `OK: ${proc.name} liberou recursos nesta sessão`
        : `Não deu: ${proc.name} — ${ended.error || 'erro'}`,
      ended.ok ? 'ok' : 'error'
    );
  }

  await saveSnapshot(userDataPath, snapshot);
  const pausedCount = snapshot.actions.filter((a) => a.success).length;
  await appendSessionLog(userDataPath, {
    event: 'focus_start',
    profileId: profile.id,
    usageMode,
    pausedCount,
    attempted: snapshot.actions.length,
  });

  pushLiveLog(
    `Aceleração ligada · ${pausedCount}/${snapshot.actions.length} programas · ao fechar volta ao normal`,
    'ok'
  );

  const metricsAfter = await collectMetrics(profile.id);

  return {
    snapshot,
    usageMode,
    metricsBefore: snapshot.metricsBefore,
    metricsAfter: {
      ram: metricsAfter.ram,
      processCount: metricsAfter.processCount,
    },
    paused: snapshot.actions.filter((a) => a.success),
    skipped: snapshot.actions.filter((a) => !a.success),
  };
}

async function endProcess(pid) {
  if (!pid || pid <= 0) return { ok: false, error: 'invalid_pid' };
  try {
    if (process.platform === 'win32') {
      await execFileAsync('taskkill', ['/PID', String(pid), '/T'], {
        windowsHide: true,
      });
    } else {
      process.kill(pid, 'SIGTERM');
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'kill_failed' };
  }
}
