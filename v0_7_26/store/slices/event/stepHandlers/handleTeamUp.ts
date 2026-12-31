import { RootState } from '../../..';
import { characterMap } from '../../../../data/characters/characters';
import { followerFlag } from '../../../../data/characters/followerFlag';
import { Buff } from '../../../../types/buff';
import { TeamUpStep } from '../../../../types/event';
import { getCharacterCombatVisuals } from '../../../../util/getCharacterVisuals';
import { getCompanionExecuteImage } from '../../../../util/getCompanionExecuteImage';
import { getCompanionCombatVfx } from '../../../../util/getCompanionCombatVfx';
import { getFlags } from '../../../../util/getFlags';
import { getGlobalModFlags } from '../../../../util/globalModFlags';
import { getCurrentRelDef } from '../../../../util/getRelationshipArray';
import { isCharacterInParty } from '../../../../util/isCharacterInParty';
import { t } from '../../../../util/translation';

export const handleTeamUp = (state: RootState, nextEvent: TeamUpStep): boolean => {
  const character = characterMap[nextEvent.character];
  if (character) {
    if (isCharacterInParty(character.name, state.characters)) {
      return true;
    }

    const characterData = state.characters.characterData[character.name];
    const flags = getFlags(state, getGlobalModFlags());
    const visuals = getCharacterCombatVisuals(character, flags);
    if (characterData) {
      const relDef = getCurrentRelDef(character, characterData);
      const executeImage = getCompanionExecuteImage(visuals);
      if (relDef && relDef.followCharacter) {
        const buff: Buff = {
          ...relDef.followCharacter.buff,
          vfx: getCompanionCombatVfx(character, relDef.followCharacter.buff),
          name: t("{character_displayName}'s Aid", {
            character_displayName: character.displayName ?? character.name,
          }),
          icon: visuals.portrait,
          companionId: character.name,
          flag: followerFlag,
          combatImage: {
            position: 'companion',
            image: visuals.image,
            executeImage,
          },
        };
        state.gameEvent.teamUpOverride = buff;
      } else if (nextEvent.fallbackBuff) {
        state.gameEvent.teamUpOverride = {
          ...nextEvent.fallbackBuff,
          vfx: getCompanionCombatVfx(character, nextEvent.fallbackBuff),
          name: t("{character_displayName}'s Aid", {
            character_displayName: character.displayName ?? character.name,
          }),
          icon: visuals.portrait,
          companionId: character.name,
          flag: followerFlag,
          combatImage: {
            position: 'companion',
            image: visuals.image,
            executeImage,
          },
        };
      } else {
        state.gameEvent.teamUpOverride = {
          vfx: getCompanionCombatVfx(character),
          name: t("{character_displayName}'s Aid", {
            character_displayName: character.displayName ?? character.name,
          }),
          icon: visuals.portrait,
          companionId: character.name,
          flag: followerFlag,
          combatImage: {
            position: 'companion',
            image: visuals.image,
            executeImage,
          },
          canStack: false,
          stats: {},
          beforeTechniqueEffects: [
            {
              kind: 'damage',
              amount: {
                value: 0.2,
                stat: 'power',
              },
            },
          ],
          stacks: 1,
        };
      }
    }
  }

  return true;
};
