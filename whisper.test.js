// Run with: npm test  (node's built-in test runner, no extra dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WhisperType, isGmOnly, hidesNames, stripHiddenNames } from './whisper.js';

test('only real whispers are GM-only', () => {
  assert.equal(isGmOnly(WhisperType.NO), false);
  assert.equal(isGmOnly(WhisperType.YES), true);
  assert.equal(isGmOnly(WhisperType.QUERY), true);
  // the bug: hide-names rolls (3) were whispered to the GM because 3 is truthy
  assert.equal(isGmOnly(WhisperType.HIDE_NAMES), false);
});

test('settings values are strings, missing values are public', () => {
  assert.equal(isGmOnly('0'), false);
  assert.equal(isGmOnly('1'), true);
  assert.equal(isGmOnly('3'), false);
  assert.equal(isGmOnly(undefined), false);
  assert.equal(isGmOnly(null), false);
  assert.equal(isGmOnly(''), false);
});

test('unknown modes stay GM-only', () => {
  assert.equal(isGmOnly(4), true);
});

test('hidesNames', () => {
  assert.equal(hidesNames(3), true);
  assert.equal(hidesNames('3'), true);
  assert.equal(hidesNames(0), false);
  assert.equal(hidesNames(1), false);
  assert.equal(hidesNames(undefined), false);
});

// Shape of a Beyond20 RenderedRoll with "Hide monster and attack name":
// html/title/character are already replaced, request is the original.
const hiddenRoll = () => ({
  whisper: WhisperType.HIDE_NAMES,
  title: '???',
  character: '???',
  html: '<div class="beyond20-message">??? rolled 17</div>',
  request: {
    name: 'Chilling Rend',
    description: 'secret',
    character: {
      name: 'Adult White Dragon',
      url: 'https://www.dndbeyond.com/monsters/adult-white-dragon',
      avatar: 'https://example.invalid/dragon.png',
    },
  },
});

test('hidden-name rolls lose the original request before broadcast', () => {
  const safe = stripHiddenNames(hiddenRoll());
  assert.equal(safe.request, undefined);
  assert.equal(safe.charUrl, undefined);
  assert.equal(safe.character, '???');
  assert.equal(safe.whisper, WhisperType.HIDE_NAMES);
  const json = JSON.stringify(safe);
  for (const secret of ['Adult White Dragon', 'Chilling Rend', 'adult-white-dragon', 'dragon.png']) {
    assert.ok(!json.includes(secret), `broadcast leaks ${secret}`);
  }
});

// Real Beyond20 payload: Imp "Sting" attack with "Hide monster and attack name",
// received via the owl20-chrome-plugin (rendered-roll, fallback render).
// owl20's own playerName/playerColor are left out.
const impRoll = () => JSON.parse(readFileSync(new URL('./fragments/imp-hide-names-roll.json', import.meta.url), 'utf8'));

test('real Imp roll: public, and no monster or attack name left', () => {
  const roll = impRoll();
  assert.equal(isGmOnly(roll.whisper), false);
  assert.ok(JSON.stringify(roll).includes('"Imp"'), 'fixture should contain the real name');
  const json = JSON.stringify(stripHiddenNames(roll));
  for (const secret of ['Imp', 'Sting', 'Magic Resistance', '638607427690376961.png', 'Melee Attack Roll']) {
    assert.ok(!json.includes(secret), `broadcast leaks ${secret}`);
  }
  // the dice survive
  assert.equal(stripHiddenNames(roll).attack_rolls[0].total, 9);
});

test('other rolls are left untouched', () => {
  const roll = { ...hiddenRoll(), whisper: WhisperType.NO };
  assert.equal(stripHiddenNames(roll), roll);
  const whispered = { ...hiddenRoll(), whisper: WhisperType.YES };
  assert.equal(stripHiddenNames(whispered), whispered);
});
