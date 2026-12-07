import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GLOBAL_PROTECT,
  isGloballyProtected,
  normalizeProcessName,
} from '../core/safety/protectList.js';
import { canActOnProcess } from '../core/safety/canAct.js';

test('normalizeProcessName strips .exe, trims and lowercases', () => {
  assert.equal(normalizeProcessName('Chrome.EXE'), 'chrome');
  assert.equal(normalizeProcessName('  Spotify.exe '), 'spotify');
  assert.equal(normalizeProcessName(''), '');
  assert.equal(normalizeProcessName(null), '');
});

test('critical OS, security and self processes are globally protected', () => {
  for (const name of ['lsass.exe', 'CSRSS.exe', 'explorer.exe', 'MsMpEng.exe', 'turbopulse.exe']) {
    assert.ok(isGloballyProtected(name), `${name} should be protected`);
  }
  assert.equal(isGloballyProtected('spotify.exe'), false);
});

test('global protect list is stored normalized', () => {
  for (const name of GLOBAL_PROTECT) {
    assert.equal(name, normalizeProcessName(name));
  }
});

test('canActOnProcess refuses empty names', () => {
  assert.deepEqual(canActOnProcess(''), {
    allowed: false,
    reason: 'empty_name',
    severity: 'forbidden',
  });
});

test('canActOnProcess never acts on globally protected processes, even when hard', () => {
  const result = canActOnProcess('svchost.exe', [], 'hard');
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'global_protect');
});

test('profile protect list blocks extra processes', () => {
  const result = canActOnProcess('Code.exe', ['code'], 'soft');
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'profile_protect');
});

test('hard actions are allowed only as opt-in', () => {
  assert.deepEqual(canActOnProcess('discord.exe', [], 'hard'), {
    allowed: true,
    reason: 'needs_opt_in',
    severity: 'hard',
  });
});

test('soft and medium actions on unprotected processes are allowed', () => {
  assert.equal(canActOnProcess('onedrive.exe').allowed, true);
  assert.equal(canActOnProcess('onedrive.exe', [], 'medium').severity, 'medium');
});
