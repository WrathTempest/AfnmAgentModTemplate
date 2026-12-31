import { cloneDeep } from 'lodash';
import { Buff } from '../../types';
import { Character } from '../../types/character';
import { CharactersState } from '../../types/reduxState';
import { getCharacterRelationshipDef } from '../../util/getCharacterRelationshipDef';
import { getCharacterStats } from '../../util/getCharacterStats';
import { getExpectedPlayerPower } from '../../util/getExpectedPlayerPower';

export const getCompanionRaidBuff = (
  character: Character,
  characters: CharactersState,
  flags: Record<string, number>,
): Omit<Buff, 'name' | 'icon'> | undefined => {
  const charDef = getCharacterStats(character, characters, flags);
  const relDef = getCharacterRelationshipDef(character, characters)?.followCharacter;
  let followBuff = relDef?.buff;

  if (followBuff) {
    followBuff = cloneDeep(followBuff);
    followBuff.beforeTechniqueEffects = (followBuff.beforeTechniqueEffects ?? []).filter(
      (e) => e.kind !== 'damage',
    );
    followBuff.beforeTechniqueEffects.push({
      kind: 'damage',
      amount: {
        value: Math.floor(getExpectedPlayerPower(charDef.realm, charDef.realmProgress) * 0.75),
        stat: undefined,
      },
    });
  }

  return followBuff;
};
