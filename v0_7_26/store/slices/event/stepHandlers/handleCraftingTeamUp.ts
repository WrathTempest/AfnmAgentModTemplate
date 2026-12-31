import { RootState } from '../../..';
import { characterMap } from '../../../../data/characters/characters';
import { CraftingTeamUpStep } from '../../../../types/event';
import { getCharacterVisuals } from '../../../../util/getCharacterVisuals';
import { getFlags } from '../../../../util/getFlags';
import { getGlobalModFlags } from '../../../../util/globalModFlags';
import { getCurrentRelDef } from '../../../../util/getRelationshipArray';
import { isCharacterInParty } from '../../../../util/isCharacterInParty';
import { t } from '../../../../util/translation';

export const handleCraftingTeamUp = (state: RootState, nextEvent: CraftingTeamUpStep): boolean => {
  const character = characterMap[nextEvent.character];
  if (character) {
    if (isCharacterInParty(character.name, state.characters)) {
      return true;
    }

    const characterData = state.characters.characterData[character.name];
    const flags = getFlags(state, getGlobalModFlags());
    const visuals = getCharacterVisuals(character, flags);
    if (characterData) {
      const relDef = getCurrentRelDef(character, characterData);
      const craftingBuff =
        relDef?.followCharacter?.craftingBuff ?? character.followInteraction?.craftingBuff;
      if (craftingBuff) {
        state.gameEvent.craftingTeamUpOverride = {
          ...craftingBuff,
          name: t("{character_displayName}'s assistance", {
            character_displayName: character.displayName ?? character.name,
          }),
          icon: visuals.portrait,
          displayLocation: 'companion',
          companionImage: visuals.image,
        };
      }
    }
  }

  return true;
};
