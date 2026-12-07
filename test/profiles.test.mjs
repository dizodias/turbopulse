import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PROFILES,
  PROFILE_ORDER,
  getProfile,
  getProfileTheme,
  listProfiles,
} from '../core/profiles/profiles.js';
import { isGloballyProtected } from '../core/safety/protectList.js';

test('every profile in PROFILE_ORDER exists and is listed once', () => {
  assert.equal(new Set(PROFILE_ORDER).size, PROFILE_ORDER.length);
  for (const id of PROFILE_ORDER) assert.ok(PROFILES[id], `missing profile ${id}`);
  assert.equal(listProfiles().length, PROFILE_ORDER.length);
});

test('profiles have the fields the UI and Focus engine rely on', () => {
  for (const profile of Object.values(PROFILES)) {
    assert.equal(typeof profile.id, 'string');
    assert.equal(typeof profile.focusKey, 'string');
    assert.match(profile.color, /^#[0-9a-f]{6}$/i);
    assert.ok(Array.isArray(profile.protectExtra));
    assert.ok(Array.isArray(profile.radarKeywords));
    assert.ok(Array.isArray(profile.pausePatterns));
  }
});

test('no profile asks Focus to pause a globally protected process', () => {
  for (const profile of Object.values(PROFILES)) {
    for (const pattern of profile.pausePatterns) {
      assert.equal(
        isGloballyProtected(pattern),
        false,
        `${profile.id} would pause protected process "${pattern}"`
      );
    }
  }
});

test('unknown profile ids fall back to the common profile', () => {
  assert.equal(getProfile('does-not-exist').id, 'common');
  assert.equal(getProfileTheme(undefined).id, 'common');
});
