import { cloneDeep } from 'lodash';
import { RootState } from '../../..';
import { characterMap } from '../../../../data/characters/characters';
import { FightCharacterStep } from '../../../../types/event';
import { getSparCultivation } from '../../../../util/battleLengthToTTK';
import { createEnemyCombatEntity } from '../../../../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../../../../util/createPlayerCombatEntity';
import { getCharacterStats } from '../../../../util/getCharacterStats';
import { isCharacterInParty } from '../../../../util/isCharacterInParty';
import { handleFollowingCharacterBuff } from './handleFollowingCharacterBuff';
import { t } from '../../../../util/translation';
import { resolveGeneratedSectCharacter } from '../../../../util/sectWorldCharacters';

export const handleFightCharacter = (
  state: RootState,
  nextEvent: FightCharacterStep,
  flags: Record<string, number>,
) => {
  const characterToFight =
    characterMap[nextEvent.character] ??
    resolveGeneratedSectCharacter(state.sect, nextEvent.character);
  if (!characterToFight) {
    return;
  }
  let enemyCharacter = getCharacterStats(characterToFight, state.characters, flags);

  const cultivation = nextEvent.isSpar
    ? getSparCultivation(state.player.player, enemyCharacter)
    : undefined;
  state.combat.player = state.player.player;
  state.combat.playerState = createPlayerCombatEntity(
    state.player.player,
    state.breakthrough,
    flags,
    cultivation,
  );
  state.combat.playerState.buffs.push(...state.gameEvent.eventBuffs);

  if (state.gameEvent.teamUpOverride) {
    state.combat.playerState.buffs.push(state.gameEvent.teamUpOverride);
  }
  if (!isCharacterInParty(nextEvent.character, state.characters) && !nextEvent.isSpar) {
    handleFollowingCharacterBuff(state, state.characters, state.combat.playerState, flags);
  }

  if (nextEvent.isSpar) {
    enemyCharacter = { ...enemyCharacter, shardMult: 0 };
  }

  if (nextEvent.spawnCondition) {
    enemyCharacter.spawnCondition = { ...nextEvent.spawnCondition };
  }

  state.combat.enemies = [enemyCharacter];
  state.combat.enemyState = createEnemyCombatEntity(enemyCharacter, flags, cultivation);

  state.combat.isSpar = nextEvent.isSpar;

  state.gameEvent.textHistory.push({
    text: `&gt; <i style="color: grey">${t('Combat', undefined, 'screenLabel')}...</i>`,
    sfx: 'Text',
  });

  state.combat.eventStateSnapshot = cloneDeep(state.gameEvent);
};
