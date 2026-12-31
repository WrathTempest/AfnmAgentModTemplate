import { characterMap } from '../../../../data/characters/characters';
import { followerFlag } from '../../../../data/characters/followerFlag';
import { CombatEntity } from '../../../../types';
import { Buff } from '../../../../types/buff';
import { CharactersState, RootState } from '../../../../types/reduxState';
import { getCharacterCombatVisuals } from '../../../../util/getCharacterVisuals';
import { getCompanionExecuteImage } from '../../../../util/getCompanionExecuteImage';
import { getCompanionCombatVfx } from '../../../../util/getCompanionCombatVfx';
import { getCurrentRelDef } from '../../../../util/getRelationshipArray';
import { isPermanentFollow } from '../../../../util/followDuration';
import { getActivePartyMembers } from '../../../../util/isCharacterInParty';
import { getPlayerCompanionProgression } from '../../../../util/companionProgression';
import { t } from '../../../../util/translation';
import { expeditionMembers } from '../../../../data/characters/expeditionMembers';

// Helper functions

const applyMemberBuff = (
  memberName: string,
  remainingMonths: number,
  characters: CharactersState,
  playerState: CombatEntity,
  flags: Record<string, number>,
) => {
  console.log('processing member buff for', memberName, 'with remaining months', remainingMonths);

  const character = characterMap[memberName];
  if (!character) return;
  const characterData = characters.characterData[memberName];
  if (!characterData) return;

  console.log('passed first filter');

  const visuals = getCharacterCombatVisuals(character, flags);
  const relDef = getCurrentRelDef(character, characterData);
  const followDef = character.followInteraction;

  if (relDef && relDef.followCharacter) {
    const permanent = isPermanentFollow(relDef.followCharacter.duration);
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
        executeImage: getCompanionExecuteImage(visuals),
      },
      ...(permanent ? {} : { canStack: true, stacks: remainingMonths, stacksAreMonths: true }),
    };
    playerState.buffs.push(buff);

    console.log('made follow character buff', buff);
  } else if (followDef) {
    const permanent = isPermanentFollow(followDef.duration);
    const buff: Buff = {
      ...followDef.buff,
      vfx: getCompanionCombatVfx(character, followDef.buff),
      name: t("{character_displayName}'s Aid", {
        character_displayName: character.displayName ?? character.name,
      }),
      icon: visuals.portrait,
      companionId: character.name,
      flag: followerFlag,
      combatImage: {
        position: 'companion',
        image: visuals.image,
        executeImage: getCompanionExecuteImage(visuals),
      },
      ...(permanent ? {} : { canStack: true, stacks: remainingMonths, stacksAreMonths: true }),
    };
    playerState.buffs.push(buff);

    console.log('made follow interaction buff', buff);
  }
};

const applyExpeditionTeamBuff = (
  memberName: string,
  memberBuff: Buff,
  playerState: CombatEntity,
  flags: Record<string, number>,
) => {
  const character = expeditionMembers.find((e) => e.name === memberName);
  if (!character) {
    return;
  }

  const visuals = getCharacterCombatVisuals(character, flags);
  const buff: Buff = {
    ...memberBuff,
    vfx: getCompanionCombatVfx(character, memberBuff),
    icon: visuals.portrait,
    companionId: character.name,
    flag: followerFlag,
    combatImage: {
      position: 'companion',
      image: visuals.image,
      executeImage: getCompanionExecuteImage(visuals),
    },
    canStack: true,
    stacks: 1,
  };
  playerState.buffs.push(buff);
};

export const handleFollowingCharacterBuff = (
  state: RootState,
  characters: CharactersState,
  playerState: CombatEntity,
  flags: Record<string, number>,
) => {
  const expedition = state.expedition;
  // Defensive: a save loaded without an expedition slice (or with a corrupted
  // partial expedition) would leave `state.expedition` undefined. Treating
  // that as "no expedition team" matches the rest of the codebase's
  // `state.expedition.name` existence check and prevents the same
  // black-screen failure mode reported in #7507.
  const party = expedition?.team ?? [];

  if (party?.length) {
    party.forEach((e) => {
      if (!e.buff) {
        return;
      }
      applyExpeditionTeamBuff(e.name, e.buff, playerState, flags);
    });
  }

  const progression = getPlayerCompanionProgression(state.player.player, state.breakthrough);
  playerState.charismaMultiplier = progression.aidMultiplier;
  for (const member of getActivePartyMembers(characters, progression.capacity)) {
    applyMemberBuff(member.character, member.remainingMonths, characters, playerState, flags);
  }
};
