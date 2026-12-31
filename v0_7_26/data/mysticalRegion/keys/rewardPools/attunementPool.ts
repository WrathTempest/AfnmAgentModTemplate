import type { RewardPool } from '../../../../types/item';
import { craftingTechniqueType } from '../../../../types/craftingTechnique';
import { craftingTechniqueTypeToName } from '../../../../types/crafting';
import { elementToName, techniqueElements } from '../../../../types/element';
import { tr } from '../../../../util/translation';
import { attunementGem, craftingAttunementGem } from '../../../items/attunementGems';
import type { Realm } from '../../../../types/realm';

export const createAttunementPool = (realm: Realm, count: number): RewardPool => {
  const drop = { realm, count, bonusSlotChance: 0.001 };
  const attunementPools: RewardPool[] = [
    ...techniqueElements.map((school) => ({
      label: elementToName[school],
      item: { name: attunementGem.name, stacks: 1, dropAttunements: { ...drop, school } },
    })),
    ...craftingTechniqueType.map((craftingType) => ({
      label: craftingTechniqueTypeToName[craftingType],
      item: {
        name: craftingAttunementGem.name,
        stacks: 1,
        dropAttunements: { ...drop, craftingType },
      },
    })),
  ].map(({ label, item }) => ({
    name: `${label} Attunement Gems (${realm})`,
    displayName: tr('{type} Attunement Gems', { type: label }),
    rarity: 'transcendent',
    rewards: [{ rarity: 'transcendent', item }],
  }));
  return {
    name: `Attunement Gems (${realm})`,
    displayName: tr('Attunement Gems', {}, 'itemKindPlural'),
    rarity: 'transcendent',
    attunementPools,
    rewards: attunementPools.flatMap((pool) => pool.rewards),
  };
};

export const attunementPoolIV = createAttunementPool('coreFormation', 1);
export const attunementPoolV = createAttunementPool('pillarCreation', 1);
export const attunementPoolVI = createAttunementPool('lifeFlourishing', 2);
export const attunementPools = [attunementPoolIV, attunementPoolV, attunementPoolVI];
