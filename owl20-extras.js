import OBR from "@owlbear-rodeo/sdk";
import { isGmOnly } from "./whisper";
/*
Things thar are not core functionality but are nice to have.
*/

export const checkBrokenSettings = (settings) => {
  // initial version by Uberdragon.
  const warnings = [];

  if (!settings) return warnings;

  // Digital dice produce pre-rendered HTML without structured roll data;
  // owl20 receives the rendered result but the Owlbear extension may not be
  // able to parse dice details from it.
  if (settings['use-digital-dice'] === true) {
    warnings.push({
      id: 'digital-dice',
      message:
        'ℹ️ D&D Beyond Digital Dice is enabled. This is a frequent cause of issues.' +
        ' It\'s best to disable them, to avoid current or future problems.' 
    });
  }

  // Whispered rolls are shown to the GM (and the roller) only, marked with ⓦ.
  // "Hide monster and attack name" (3) is a public roll, so no warning for it.
  if (isGmOnly(settings['whisper-type'])) {
    warnings.push({
      id: 'whisper-rolls',
      message:
        'ℹ️ Beyond20 "Whisper Rolls to GM" is enabled, these will display with a ⓦ.'
      });
  }

  // Without Quick Rolls only Beyond20's own roll icons roll; clicking the
  // hit/damage area of a spell, weapon or skill goes to D&D Beyond's roller
  // and never reaches owl20. Missing key = older Beyond20, no warning.
  if (settings['quick-rolls'] === false) {
    warnings.push({
      id: 'quick-rolls',
      message:
        'ℹ️ Beyond20 "Add Quick Rolls areas to main page" is disabled. Clicks on the' +
        ' attack/damage areas of spells, weapons and skills won\'t reach Owlbear Rodeo,' +
        ' only the Beyond20 roll icons do.'
    });
  }

  // When Discord integration is active Beyond20 may redirect output away
  // from the page, bypassing the DOM events that owl20 listens to.
  if (Array.isArray(settings['discord-channels']) && settings['discord-channels'].some(c => c.active === true)) {
    warnings.push({
      id: 'discord',
      message:
        '⚠️ Beyond20 Discord integration is enabled. Some roll events may be ' +
        'redirected to Discord instead of the page, and may not reach Owlbear Rodeo.'
    });
  }

  return warnings;
}

export const broadcastHP = async (payload) => {
    // Future
    // This broadast can be picked up by other extensions.
    payload.playerColor = await OBR.player.getColor();
    payload.playerName = await OBR.player.getName();

    OBR.broadcast.sendMessage("owl20.hp", payload, {destination:"ALL"});
}
