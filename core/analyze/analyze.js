import { collectMetrics } from '../metrics/metrics.js';
import { listStartupEntries } from './startup.js';
import { buildInsights } from './insights.js';
import { getProfile } from '../profiles/profiles.js';

/**
 * Full analyze pass: metrics + startup + profile-filtered insights.
 */
export async function runAnalyze(profileId) {
  const profile = getProfile(profileId);
  const metrics = await collectMetrics(profile.id);
  const startup = await listStartupEntries();
  const insights = buildInsights({ metrics, startup, profile });

  return {
    profileId: profile.id,
    analyzedAt: Date.now(),
    metrics: {
      timestamp: metrics.timestamp,
      ram: metrics.ram,
      processCount: metrics.processCount,
      topByRam: metrics.topByRam,
    },
    processes: metrics.topByRam,
    startup,
    insights,
  };
}
