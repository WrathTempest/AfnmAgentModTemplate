import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/retreatingCraneFigurine.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { deepCopper } from '../material/copper';
import { soulvine } from '../material/soulvine';
import { stillnessThorn } from '../material/stillnessThorn';
import { marrowVine } from '../material/marrowVine';
import { yuheHerb } from '../material/yuheHerb';
import { tr } from '../../../util/translation';

const createRetreatingCraneFigurine = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Retreating Crane Figurine', icon, realm, quality);

  return {
    ...edition.item,
    description:
      'The jade crane stands with its wings folded. You can trace the feathers carved along its smooth back.',
    family: 'retreatingCraneFigurine',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: { target: 'self' },
    triggeredEffects: [
      {
        trigger: 'healthLost',
        healthBelow: 35,
        condition: {
          kind: 'condition',
          condition: 'isCreation == 0 && hp > 0',
        },
        once: true,
        effects: [
          {
            kind: 'move',
            mode: 'retreat',
            amount: {
              value: 2,
              stat: undefined,
              upgradeKey: 'distance',
              max: { value: 4, stat: undefined },
            },
          },
          {
            kind: 'barrier',
            amount: {
              value: 0.8 * edition.physical,
              stat: undefined,
              upgradeKey: 'amount',
              eqn: String(edition.power),
              max: {
                value: 1.6,
                stat: undefined,
                eqn: String(edition.power),
              },
            },
          },
        ],
      },
    ],
    tooltip: tr(
      'The first time each ally falls below <num>{threshold}%</num> health, move them back up to {move.amount} ground units and grant them {barrier.amount} barrier.',
      { threshold: 35 },
    ),
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            inscription: {
              threshold: 4,
              upgradeKey: 'distance',
              change: 0.5,
              tooltip: tr('Increase {stat} by <num>{amount}</num>.', {
                stat: 'retreat distance in ground units',
                amount: 0.5,
              }),
            },
            forge: {
              threshold: 4,
              upgradeKey: 'amount',
              change: 1.1,
              shouldMultiply: true,
              tooltip: tr('Increase {stat} by <num>{amount}%</num>.', {
                stat: 'barrier',
                amount: 10,
              }),
            },
          }
        : undefined,
  };
};
export const retreatingCraneFigurineMap = {
  meridianOpening: createRetreatingCraneFigurine('meridianOpening', 'basic'),
  qiCondensation: createRetreatingCraneFigurine('qiCondensation', 'basic'),
  coreFormation: createRetreatingCraneFigurine('coreFormation', 'basic'),
  pillarCreation: createRetreatingCraneFigurine('pillarCreation', 'basic'),
  lifeFlourishing: createRetreatingCraneFigurine('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const retreatingCraneFigurineMapPlus = {
  meridianOpening: createRetreatingCraneFigurine('meridianOpening', 'perfect'),
  qiCondensation: createRetreatingCraneFigurine('qiCondensation', 'perfect'),
  coreFormation: createRetreatingCraneFigurine('coreFormation', 'perfect'),
  pillarCreation: createRetreatingCraneFigurine('pillarCreation', 'perfect'),
  lifeFlourishing: createRetreatingCraneFigurine('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const retreatingCraneFigurineMapS = {
  coreFormation: createRetreatingCraneFigurine('coreFormation', 'sublime'),
  pillarCreation: createRetreatingCraneFigurine('pillarCreation', 'sublime'),
  lifeFlourishing: createRetreatingCraneFigurine('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const retreatingCraneFigurine: BattleTreasureItem[] = [
  retreatingCraneFigurineMap.meridianOpening,
  retreatingCraneFigurineMapPlus.meridianOpening,
  retreatingCraneFigurineMap.qiCondensation,
  retreatingCraneFigurineMapPlus.qiCondensation,
  retreatingCraneFigurineMap.coreFormation,
  retreatingCraneFigurineMapPlus.coreFormation,
  retreatingCraneFigurineMapS.coreFormation,
  retreatingCraneFigurineMap.pillarCreation,
  retreatingCraneFigurineMapPlus.pillarCreation,
  retreatingCraneFigurineMapS.pillarCreation,
  retreatingCraneFigurineMap.lifeFlourishing,
  retreatingCraneFigurineMapPlus.lifeFlourishing,
  retreatingCraneFigurineMapS.lifeFlourishing,
];
export const retreatingCraneFigurineRecipeMap = {
  meridianOpening: createBattleTreasureRecipe(
    retreatingCraneFigurineMap.meridianOpening,
    retreatingCraneFigurineMapPlus.meridianOpening,
    undefined,
    yuheHerb,
  ),
  qiCondensation: createBattleTreasureRecipe(
    retreatingCraneFigurineMap.qiCondensation,
    retreatingCraneFigurineMapPlus.qiCondensation,
    undefined,
    deepCopper,
  ),
  coreFormation: createBattleTreasureRecipe(
    retreatingCraneFigurineMap.coreFormation,
    retreatingCraneFigurineMapPlus.coreFormation,
    retreatingCraneFigurineMapS.coreFormation,
    soulvine,
  ),
  pillarCreation: createBattleTreasureRecipe(
    retreatingCraneFigurineMap.pillarCreation,
    retreatingCraneFigurineMapPlus.pillarCreation,
    retreatingCraneFigurineMapS.pillarCreation,
    stillnessThorn,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    retreatingCraneFigurineMap.lifeFlourishing,
    retreatingCraneFigurineMapPlus.lifeFlourishing,
    retreatingCraneFigurineMapS.lifeFlourishing,
    marrowVine,
  ),
};
export const retreatingCraneFigurineRecipes = Object.values(retreatingCraneFigurineRecipeMap);
