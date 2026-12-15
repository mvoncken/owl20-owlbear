/*
Beyond20 whisper modes, as they arrive in a rendered roll (`roll.whisper`) and in
the "whisper-type" setting (as a string there).

`whisper` is a *mode*, not a yes/no flag, so never test it for truthiness:
HIDE_NAMES (3) is a public roll. Beyond20 has already replaced the monster/attack
name in `roll.html`, `roll.title` and `roll.character` with the
"hidden-monster-replacement" setting, and dropped the description.
Beyond20's own clients treat it the same way: Foundry maps HIDE_NAMES to a public
"roll" (src/fvtt/page-script.js `_whisperToRollMode`), and Roll20 posts it publicly.

The original request (`roll.request`) is NOT anonymised: it still holds the
monster name, attack name, description, D&D Beyond url and avatar. Strip it before
the roll is broadcast to the other players.

Source of the values: Beyond20 src/common/settings.js `class WhisperType`.
*/
export const WhisperType = Object.freeze({
  NO: 0,
  YES: 1,
  QUERY: 2,      // "ask every time"; normally resolved to another mode before rendering
  HIDE_NAMES: 3, // public roll, with monster and attack names hidden
});

// GM-only: everything except NO and HIDE_NAMES. Unknown values stay GM-only
// so that a new or unresolved mode never leaks a roll to the players.
export const isGmOnly = (whisper) => {
  if (whisper === undefined || whisper === null || whisper === '') return false;
  const mode = Number(whisper);
  return mode !== WhisperType.NO && mode !== WhisperType.HIDE_NAMES;
}

export const hidesNames = (whisper) =>
  whisper !== undefined && whisper !== null && whisper !== '' && Number(whisper) === WhisperType.HIDE_NAMES;

// Return a copy of the roll that is safe to broadcast: when names are hidden,
// drop the original request (the only place the real names are still present).
export const stripHiddenNames = (roll) => {
  if (!hidesNames(roll.whisper)) return roll;
  const { request, charUrl, ...rest } = roll;
  return rest;
}
