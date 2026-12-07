import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildInsights } from '../core/analyze/insights.js';
import { getProfile } from '../core/profiles/profiles.js';

const quietMetrics = { processes: [], processCount: 40, ram: { usedPercent: 30 } };

test('returns a single empty card when there is nothing to report', () => {
  const cards = buildInsights({ metrics: quietMetrics, startup: [], profile: getProfile('common') });
  assert.equal(cards.length, 1);
  assert.equal(cards[0].kind, 'empty');
});

test('heavy protected processes are shown but not actionable', () => {
  const metrics = {
    ...quietMetrics,
    processes: [{ pid: 4, name: 'MsMpEng.exe', memoryMb: 900 }],
  };
  const [card] = buildInsights({ metrics, startup: [], profile: getProfile('common') });
  assert.equal(card.kind, 'process');
  assert.equal(card.actionable, false);
  assert.equal(card.detailKey, 'insightProcessProtected');
});

test('radar keywords rank matching processes higher', () => {
  const metrics = {
    ...quietMetrics,
    processes: [
      { pid: 1, name: 'bigapp.exe', memoryMb: 300 },
      { pid: 2, name: 'spotify.exe', memoryMb: 250 },
    ],
  };
  const cards = buildInsights({ metrics, startup: [], profile: getProfile('common') });
  assert.equal(cards[0].target.name, 'spotify.exe');
  assert.equal(cards[0].titleKey, 'insightRadarProcess');
});

test('memory pressure adds a Focus suggestion and output is capped at 7 cards', () => {
  const processes = Array.from({ length: 12 }, (_, i) => ({
    pid: i + 10,
    name: `app${i}.exe`,
    memoryMb: 200 + i,
  }));
  const cards = buildInsights({
    metrics: { processes, processCount: 200, ram: { usedPercent: 90 } },
    startup: [{ name: 'OneDrive', command: 'onedrive.exe /background' }],
    profile: getProfile('common'),
  });
  assert.ok(cards.length <= 7);
  assert.ok(cards.some((c) => c.id === 'ram-pressure'));
  assert.ok(cards.some((c) => c.id === 'process-pressure'));
});
