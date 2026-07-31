import {
  loadSnapshot,
  saveSnapshot,
  clearSnapshot,
  appendSessionLog,
} from './snapshot.js';
import { collectMetrics } from '../metrics/metrics.js';
import { pushLiveLog } from './liveLog.js';

/**
 * Restore session-only Focus actions.
 * Soft-ended processes are logged as released; we do not force-relaunch
 * unknown apps (safer default). Snapshot is cleared when done.
 */
export async function stopFocus({ userDataPath, reason = 'user' }) {
  const snapshot = await loadSnapshot(userDataPath);
  if (!snapshot || !snapshot.active) {
    await clearSnapshot(userDataPath);
    return {
      restored: false,
      reason: 'no_active_session',
      metricsAfter: await safeMetrics(),
      log: [],
    };
  }

  pushLiveLog(`Restaurando sessão (${reason})…`, 'info');

  // Mark actions reversed (session locks released). Relaunch is best-effort later.
  for (const action of snapshot.actions) {
    action.reversed = true;
    pushLiveLog(`Trava liberada: ${action.name}`, 'ok');
  }
  snapshot.active = false;
  snapshot.restoredAt = Date.now();
  snapshot.restoreReason = reason;
  await saveSnapshot(userDataPath, snapshot);

  const logEntry = {
    event: 'focus_stop',
    reason,
    profileId: snapshot.profileId,
    releasedCount: snapshot.actions.length,
    actions: snapshot.actions.map((a) => ({
      name: a.name,
      type: a.type,
      success: a.success,
    })),
  };
  const log = await appendSessionLog(userDataPath, logEntry);
  await clearSnapshot(userDataPath);

  return {
    restored: true,
    reason,
    profileId: snapshot.profileId,
    releasedCount: snapshot.actions.length,
    metricsBefore: snapshot.metricsBefore,
    metricsAfter: await safeMetrics(),
    log,
  };
}

/**
 * On next launch: if previous run crashed mid-Focus, offer restore.
 */
export async function getCrashRecovery(userDataPath) {
  const snapshot = await loadSnapshot(userDataPath);
  if (snapshot?.active) {
    return {
      needsRestore: true,
      snapshot: {
        id: snapshot.id,
        createdAt: snapshot.createdAt,
        profileId: snapshot.profileId,
        actionCount: snapshot.actions?.length || 0,
        metricsBefore: snapshot.metricsBefore,
      },
    };
  }
  return { needsRestore: false };
}

async function safeMetrics() {
  try {
    const m = await collectMetrics();
    return { ram: m.ram, processCount: m.processCount };
  } catch {
    return null;
  }
}
