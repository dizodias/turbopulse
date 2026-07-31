import { normalizeProcessName } from '../safety/protectList.js';
import { canActOnProcess } from '../safety/canAct.js';

/**
 * Build 3–7 plain-language insight cards from analysis + profile radar.
 */
export function buildInsights({ metrics, startup, profile }) {
  const cards = [];
  const processes = metrics.processes || [];
  const radar = (profile.radarKeywords || []).map((k) => k.toLowerCase());
  const protectExtra = profile.protectExtra || [];

  const scored = processes
    .map((p) => {
      const name = normalizeProcessName(p.name);
      let score = p.memoryMb;
      for (const kw of radar) {
        if (name.includes(kw)) score += 80;
      }
      return { ...p, nameNorm: name, score };
    })
    .filter((p) => p.memoryMb >= 80)
    .sort((a, b) => b.score - a.score);

  const heavy = scored.slice(0, 5);
  for (const p of heavy) {
    const gate = canActOnProcess(p.name, protectExtra, 'soft');
    const radarHit = radar.some((kw) => p.nameNorm.includes(kw));
    cards.push({
      id: `proc-${p.pid}`,
      kind: 'process',
      severity: gate.allowed ? 'soft' : 'info',
      titleKey: radarHit ? 'insightRadarProcess' : 'insightHeavyProcess',
      titleParams: { name: p.name, mb: Math.round(p.memoryMb) },
      detailKey: gate.allowed ? 'insightProcessDetail' : 'insightProcessProtected',
      actionable: gate.allowed,
      target: { type: 'process', name: p.name, pid: p.pid },
      score: p.score,
    });
  }

  if (startup?.length) {
    const noisy = startup.filter((e) => {
      const blob = `${e.name} ${e.command}`.toLowerCase();
      return radar.some((kw) => blob.includes(kw)) || /update|sync|cloud|helper/i.test(blob);
    });
    if (noisy.length) {
      cards.push({
        id: 'startup-noise',
        kind: 'startup',
        severity: 'info',
        titleKey: 'insightStartup',
        titleParams: { count: noisy.length },
        detailKey: 'insightStartupDetail',
        actionable: false,
        target: { type: 'startup', items: noisy.slice(0, 5) },
        score: 60 + noisy.length * 10,
      });
    }
  }

  if (metrics.ram?.usedPercent >= 75) {
    cards.push({
      id: 'ram-pressure',
      kind: 'metric',
      severity: 'soft',
      titleKey: 'insightRamPressure',
      titleParams: { percent: metrics.ram.usedPercent },
      detailKey: 'insightRamPressureDetail',
      actionable: true,
      target: { type: 'focus' },
      score: 200,
    });
  }

  if (metrics.processCount >= 120) {
    cards.push({
      id: 'process-pressure',
      kind: 'metric',
      severity: 'soft',
      titleKey: 'insightProcessPressure',
      titleParams: { count: metrics.processCount },
      detailKey: 'insightProcessPressureDetail',
      actionable: true,
      target: { type: 'focus' },
      score: 150,
    });
  }

  if (profile.id === 'dental') {
    cards.push({
      id: 'dental-note',
      kind: 'trust',
      severity: 'info',
      titleKey: 'insightDentalTrust',
      titleParams: {},
      detailKey: 'insightDentalTrustDetail',
      actionable: false,
      target: null,
      score: 40,
    });
  }

  const unique = [];
  const seen = new Set();
  for (const c of cards.sort((a, b) => b.score - a.score)) {
    const key = c.kind === 'process' ? `p:${c.target?.name}` : c.id;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(c);
    if (unique.length >= 7) break;
  }

  if (unique.length === 0) {
    unique.push({
      id: 'empty',
      kind: 'empty',
      severity: 'info',
      titleKey: 'insightEmpty',
      titleParams: {},
      detailKey: 'insightEmptyDetail',
      actionable: false,
      target: null,
      score: 0,
    });
  }

  return unique.slice(0, 7);
}
