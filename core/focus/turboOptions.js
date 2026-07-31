/**
 * Declarative Turbo option packs for Normal vs Advanced usage modes.
 */

/** @typedef {'normal'|'advanced'} UsageMode */

/**
 * @type {Record<string, { labelKey: string, patterns: string[], modes: UsageMode[], defaultOn: Record<UsageMode, boolean> }>}
 */
export const TURBO_OPTION_DEFS = {
  sync: {
    labelKey: 'optSync',
    patterns: ['onedrive', 'dropbox', 'googledrivefs', 'icloud', 'megasync'],
    modes: ['normal', 'advanced'],
    defaultOn: { normal: true, advanced: true },
  },
  updaters: {
    labelKey: 'optUpdaters',
    patterns: [
      'microsoftedgeupdate',
      'googleupdate',
      'adobeupdater',
      'ccxprocess',
      'update',
      'updater',
    ],
    modes: ['normal', 'advanced'],
    defaultOn: { normal: true, advanced: true },
  },
  social: {
    labelKey: 'optSocial',
    patterns: ['teams', 'slack', 'discord', 'whatsapp', 'telegram', 'zoom', 'spotify'],
    modes: ['normal', 'advanced'],
    defaultOn: { normal: false, advanced: true },
  },
  browsers: {
    labelKey: 'optBrowsers',
    patterns: ['chrome', 'msedge', 'firefox', 'brave', 'opera'],
    modes: ['advanced'],
    defaultOn: { normal: false, advanced: false },
  },
  overlays: {
    labelKey: 'optOverlays',
    patterns: [
      'nvidia share',
      'nvcontainer',
      'nvidia web helper',
      'radeonsoftware',
      'amdfendrsr',
      'gamebar',
      'gamebarftserver',
      'overwolf',
      'medal',
    ],
    modes: ['advanced'],
    defaultOn: { normal: false, advanced: true },
  },
  searchIndexer: {
    labelKey: 'optSearch',
    patterns: ['searchindexer', 'searchhost'],
    modes: ['advanced'],
    defaultOn: { normal: false, advanced: false },
  },
  rgb: {
    labelKey: 'optRgb',
    patterns: ['lghub', 'icue', 'armoury crate', 'aura', 'razersynapse', 'msi afterburner'],
    modes: ['advanced'],
    defaultOn: { normal: false, advanced: false },
  },
  docker: {
    labelKey: 'optDocker',
    patterns: ['docker desktop', 'com.docker.backend', 'com.docker.service'],
    modes: ['advanced'],
    defaultOn: { normal: false, advanced: false },
  },
};

export function defaultTurboOptions(usageMode = 'normal') {
  /** @type {Record<string, boolean>} */
  const out = {};
  for (const [id, def] of Object.entries(TURBO_OPTION_DEFS)) {
    if (!def.modes.includes(usageMode)) continue;
    out[id] = !!def.defaultOn[usageMode];
  }
  return out;
}

/**
 * Build pause patterns from selected options + profile base patterns.
 */
export function resolvePausePatterns(profile, usageMode, selectedOptions = {}) {
  const patterns = new Set();

  // Profile base: always in Normal mild set if matching common noise; Advanced adds all profile pauses
  if (usageMode === 'advanced') {
    for (const p of profile.pausePatterns || []) patterns.add(p.toLowerCase());
  } else {
    for (const p of (profile.pausePatterns || []).slice(0, 6)) {
      patterns.add(p.toLowerCase());
    }
  }

  for (const [id, on] of Object.entries(selectedOptions)) {
    if (!on) continue;
    const def = TURBO_OPTION_DEFS[id];
    if (!def || !def.modes.includes(usageMode)) continue;
    for (const p of def.patterns) patterns.add(p.toLowerCase());
  }

  // Gamer FPS boost: always include overlays/browsers noise when advanced turbo
  if (profile.id === 'gamer' && usageMode === 'advanced') {
    for (const p of TURBO_OPTION_DEFS.overlays.patterns) patterns.add(p.toLowerCase());
    for (const p of TURBO_OPTION_DEFS.browsers.patterns) patterns.add(p.toLowerCase());
  }

  return [...patterns];
}

export function turboCap(usageMode) {
  return usageMode === 'advanced' ? 24 : 10;
}
