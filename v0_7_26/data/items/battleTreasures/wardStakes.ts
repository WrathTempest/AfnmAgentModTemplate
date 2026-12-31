import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/wardStakes.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { bloodIron } from '../material/iron';
import { resonatingSilver } from '../material/resonatingSilver';
import { nebulaFern } from '../material/nebulaFern';
import { verdantSpringFlax } from '../material/verdantSpringFlax';
import { nightmantleFiber } from '../material/nightmantleFiber';
import { tr } from '../../../util/translation';

const createWardStakes = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Ward Stakes', icon, realm, quality);

  return {
    ...edition.item,
    description:
      'Three jade stakes are bound with dark cord. Bronze caps protect the channels cut into their sides.',
    family: 'wardStakes',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'selfOrAlly',
      type: 'all',
      condition: {
        kind: 'condition',
        condition: 'target.isCreation == 0',
      },
    },
    intervalEffects: [
      {
        interval: 1,
        start: 0,
        once: true,
        casterCondition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        casterSelection: { highest: 'basePower' },
        effects: [
          {
            kind: 'barrier',
            amount: {
              value: 0.3 * edition.physical,
              stat: undefined,
              upgradeKey: 'amount',
              eqn: String(edition.barrier),
              max: {
                value: 0.6,
                stat: undefined,
                eqn: String(edition.barrier),
              },
            },
          },
        ],
      },
    ],
    tooltip: 'At battle start, grant each deployed ally {barrier.amount} barrier.',
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            forge: {
              threshold: 4,
              upgradeKey: 'amount',
              change: 1.1,
              shouldMultiply: true,
              tooltip: tr('Increase {stat} by <num>{amount}%</num>.', {
                stat: 'opening barrier',
                amount: 10,
              }),
            },
          }
        : undefined,
  };
};
export const wardStakesMap = {
  meridianOpening: createWardStakes('meridianOpening', 'basic'),
  qiCondensation: createWardStakes('qiCondensation', 'basic'),
  coreFormation: createWardStakes('coreFormation', 'basic'),
  pillarCreation: createWardStakes('pillarCreation', 'basic'),
  lifeFlourishing: createWardStakes('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const wardStakesMapPlus = {
  meridianOpening: createWardStakes('meridianOpening', 'perfect'),
  qiCondensation: createWardStakes('qiCondensation', 'perfect'),
  coreFormation: createWardStakes('coreFormation', 'perfect'),
  pillarCreation: createWardStakes('pillarCreation', 'perfect'),
  lifeFlourishing: createWardStakes('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const wardStakesMapS = {
  coreFormation: createWardStakes('coreFormation', 'sublime'),
  pillarCreation: createWardStakes('pillarCreation', 'sublime'),
  lifeFlourishing: createWardStakes('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const wardStakes: BattleTreasureItem[] = [
  wardStakesMap.meridianOpening,
  wardStakesMapPlus.meridianOpening,
  wardStakesMap.qiCondensation,
  wardStakesMapPlus.qiCondensation,
  wardStakesMap.coreFormation,
  wardStakesMapPlus.coreFormation,
  wardStakesMapS.coreFormation,
  wardStakesMap.pillarCreation,
  wardStakesMapPlus.pillarCreation,
  wardStakesMapS.pillarCreation,
  wardStakesMap.lifeFlourishing,
  wardStakesMapPlus.lifeFlourishing,
  wardStakesMapS.lifeFlourishing,
];
export const wardStakesRecipeMap = {
  meridianOpening: createBattleTreasureRecipe(
    wardStakesMap.meridianOpening,
    wardStakesMapPlus.meridianOpening,
    undefined,
    resonatingSilver,
  ),
  qiCondensation: createBattleTreasureRecipe(
    wardStakesMap.qiCondensation,
    wardStakesMapPlus.qiCondensation,
    undefined,
    bloodIron,
  ),
  coreFormation: createBattleTreasureRecipe(
    wardStakesMap.coreFormation,
    wardStakesMapPlus.coreFormation,
    wardStakesMapS.coreFormation,
    nebulaFern,
  ),
  pillarCreation: createBattleTreasureRecipe(
    wardStakesMap.pillarCreation,
    wardStakesMapPlus.pillarCreation,
    wardStakesMapS.pillarCreation,
    verdantSpringFlax,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    wardStakesMap.lifeFlourishing,
    wardStakesMapPlus.lifeFlourishing,
    wardStakesMapS.lifeFlourishing,
    nightmantleFiber,
  ),
};
export const wardStakesRecipes = Object.values(wardStakesRecipeMap);
