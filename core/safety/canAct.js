import { isGloballyProtected, normalizeProcessName } from './protectList.js';

/**
 * @typedef {'soft'|'medium'|'hard'|'forbidden'} ActionSeverity
 */

/**
 * Decide if TurboPulse may act on a process.
 * @param {string} processName
 * @param {string[]} profileProtectExtra
 * @param {ActionSeverity} severity
 */
export function canActOnProcess(processName, profileProtectExtra = [], severity = 'soft') {
  const normalized = normalizeProcessName(processName);
  if (!normalized) {
    return { allowed: false, reason: 'empty_name', severity: 'forbidden' };
  }
  if (isGloballyProtected(normalized)) {
    return { allowed: false, reason: 'global_protect', severity: 'forbidden' };
  }
  const extra = profileProtectExtra.map(normalizeProcessName);
  if (extra.includes(normalized)) {
    return { allowed: false, reason: 'profile_protect', severity: 'forbidden' };
  }
  if (severity === 'hard') {
    return { allowed: true, reason: 'needs_opt_in', severity: 'hard' };
  }
  return { allowed: true, reason: 'ok', severity };
}
