/**
 * Global protect list — never target by default (docs/SAFETY.md).
 * Profiles may ADD names; they never remove from this set.
 */

export const GLOBAL_PROTECT = new Set(
  [
    // Critical OS
    'system',
    'csrss',
    'wininit',
    'services',
    'lsass',
    'smss',
    'winlogon',
    'svchost',
    'dwm',
    'explorer',
    'fontdrvhost',
    'sihost',
    'taskhostw',
    'runtimebroker',
    'searchhost',
    'startmenuexperiencehost',
    'shellexperiencehost',
    'applicationframehost',
    'textinputhost',
    'ctfmon',
    'conhost',
    'dllhost',
    'audiodg',
    'spoolsv',
    'lsm',
    'registry',
    'memory compression',
    'secure system',
    // Security / Defender
    'msmpeng',
    'mssense',
    'securityhealthservice',
    'securityhealthsystray',
    'smartscreen',
    'mpcmdrun',
    'nissrv',
    // Display / input / session
    'nvcontainer',
    'nvdisplay.container',
    'amdfendrsr',
    'atiesrxx',
    'igfxem',
    // Self
    'electron',
    'turbopulse',
  ].map((n) => n.toLowerCase())
);

/** Normalize process name for protect checks (strip .exe). */
export function normalizeProcessName(name) {
  if (!name) return '';
  return String(name)
    .trim()
    .replace(/\.exe$/i, '')
    .trim()
    .toLowerCase();
}

export function isGloballyProtected(name) {
  return GLOBAL_PROTECT.has(normalizeProcessName(name));
}
