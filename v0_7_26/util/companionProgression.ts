import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import { Realm } from '../types/realm';
import { getCharisma } from './getCharisma';
import { getExpectedCharisma } from './getExpectedCharisma';
import { getFullItem } from './getFullItem';

export const COMPANION_AID_BONUS_PER_EXPECTED_REALM = 0.05;

const FIRST_COMPANION_UNLOCK_CAPACITY = 2;
const COMPANION_CAPACITY_CHARISMA_GROWTH = 2;
const FIRST_COMPANION_UNLOCK_REALM: Realm = 'qiCondensation';

export const getCompanionCapacityCharismaRequirement = (capacity: number): number => {
  if (capacity <= 1) return 0;
  return (
    getExpectedCharisma(FIRST_COMPANION_UNLOCK_REALM) *
    COMPANION_CAPACITY_CHARISMA_GROWTH ** (capacity - FIRST_COMPANION_UNLOCK_CAPACITY)
  );
};

export const getCompanionCapacity = (charisma: number, _realm: Realm): number => {
  let capacity = 1;
  while (charisma >= getCompanionCapacityCharismaRequirement(capacity + 1)) {
    capacity++;
  }
  return capacity;
};

export interface CompanionCapacityRequirement {
  capacity: number;
  charisma: number;
}

export const getNextCompanionCapacityRequirement = (
  charisma: number,
): CompanionCapacityRequirement => {
  const capacity = getCompanionCapacity(charisma, 'mundane') + 1;
  return {
    capacity,
    charisma: getCompanionCapacityCharismaRequirement(capacity),
  };
};

export const COMPANION_AID_CHARISMA_STEP = getExpectedCharisma('bodyForging');

export const getExpectedCompanionAidBonus = (realm: Realm): number =>
  (getExpectedCharisma(realm) / COMPANION_AID_CHARISMA_STEP) *
  COMPANION_AID_BONUS_PER_EXPECTED_REALM;

export const getCompanionAidMultiplier = (charisma: number, realm: Realm): number => {
  if (charisma <= 0) return 1;

  const expectedCharisma = getExpectedCharisma(realm);
  return 1 + getExpectedCompanionAidBonus(realm) * Math.sqrt(charisma / expectedCharisma);
};

export const getPlayerCompanionProgression = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): { charisma: number; capacity: number; aidMultiplier: number } => {
  const charisma = getCharisma(player, breakthrough);
  const clothing = player.clothing ? getFullItem(player.clothing) : undefined;
  const scalingBonus = clothing?.kind === 'clothing' ? (clothing.companionCharismaScaling ?? 0) : 0;
  const baseAidMultiplier = getCompanionAidMultiplier(charisma, player.realm);
  return {
    charisma,
    capacity: getCompanionCapacity(charisma, player.realm),
    aidMultiplier: 1 + (baseAidMultiplier - 1) * (1 + scalingBonus / 100),
  };
};
