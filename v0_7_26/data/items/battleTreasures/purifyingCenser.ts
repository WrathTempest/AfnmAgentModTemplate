import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/purifyingCenser.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { celestialBlossom } from '../material/celestialBlossom';
import { latticeRoot } from '../material/latticeRoot';
import { flashBloom } from '../material/flashBloom';
import { spiritDewBud } from '../material/spiritDewBud';
import { tr } from '../../../util/translation';

const createPurifyingCenser = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Purifying Censer', icon, realm, quality);

  return {
    ...edition.item,
    description:
      "Small holes pierce the censer's celadon lid. A bitter herbal smell clings to its warm bronze feet.",
    family: 'purifyingCenser',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'selfOrAlly',
      range: 'far',
      count: 1,
      selection: { lowest: 'healthPercent' },
      condition: {
        kind: 'condition',
        condition: 'target.isCreation == 0 && target.negativeBuffStacks > 0',
      },
    },
    intervalEffects: [
      {
        interval: 4,
        casterCondition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        casterSelection: { highest: 'basePower' },
        effects: [
          {
            kind: 'cleanse',
            amount: {
              value: 1,
              stat: undefined,
              upgradeKey: 'bonus',
              max: { value: 3, stat: undefined },
            },
            onSuccess: [
              {
                kind: 'heal',
                amount: {
                  value: 0.3 * edition.physical,
                  stat: undefined,
                  upgradeKey: 'amount',
                  eqn: String(edition.power),
                  max: {
                    value: 0.6,
                    stat: undefined,
                    eqn: String(edition.power),
                  },
                },
              },
            ],
          },
        ],
      },
    ],
    tooltip: tr(
      'Every <num>{seconds}s</num>, remove {cleanse.amount.stacks} of harmful effects from the afflicted ally with the lowest health percentage, healing them for {heal.amount} health if successful.',
      { seconds: 4 },
    ),
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            alchemical: {
              threshold: 4,
              upgradeKey: 'amount',
              change: 1.1,
              shouldMultiply: true,
              tooltip: tr('Increase {stat} by <num>{amount}%</num>.', {
                stat: 'healing',
                amount: 10,
              }),
            },
            inscription: {
              threshold: 8,
              upgradeKey: 'bonus',
              change: 1,
              tooltip: tr('Increase {stat} by <num>{amount}</num>.', {
                stat: 'stacks cleansed',
                amount: 1,
              }),
            },
          }
        : undefined,
  };
};
export const purifyingCenserMap = {
  qiCondensation: createPurifyingCenser('qiCondensation', 'basic'),
  coreFormation: createPurifyingCenser('coreFormation', 'basic'),
  pillarCreation: createPurifyingCenser('pillarCreation', 'basic'),
  lifeFlourishing: createPurifyingCenser('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const purifyingCenserMapPlus = {
  qiCondensation: createPurifyingCenser('qiCondensation', 'perfect'),
  coreFormation: createPurifyingCenser('coreFormation', 'perfect'),
  pillarCreation: createPurifyingCenser('pillarCreation', 'perfect'),
  lifeFlourishing: createPurifyingCenser('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const purifyingCenserMapS = {
  coreFormation: createPurifyingCenser('coreFormation', 'sublime'),
  pillarCreation: createPurifyingCenser('pillarCreation', 'sublime'),
  lifeFlourishing: createPurifyingCenser('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const purifyingCenser: BattleTreasureItem[] = [
  purifyingCenserMap.qiCondensation,
  purifyingCenserMapPlus.qiCondensation,
  purifyingCenserMap.coreFormation,
  purifyingCenserMapPlus.coreFormation,
  purifyingCenserMapS.coreFormation,
  purifyingCenserMap.pillarCreation,
  purifyingCenserMapPlus.pillarCreation,
  purifyingCenserMapS.pillarCreation,
  purifyingCenserMap.lifeFlourishing,
  purifyingCenserMapPlus.lifeFlourishing,
  purifyingCenserMapS.lifeFlourishing,
];
export const purifyingCenserRecipeMap = {
  qiCondensation: createBattleTreasureRecipe(
    purifyingCenserMap.qiCondensation,
    purifyingCenserMapPlus.qiCondensation,
    undefined,
    flashBloom,
  ),
  coreFormation: createBattleTreasureRecipe(
    purifyingCenserMap.coreFormation,
    purifyingCenserMapPlus.coreFormation,
    purifyingCenserMapS.coreFormation,
    celestialBlossom,
  ),
  pillarCreation: createBattleTreasureRecipe(
    purifyingCenserMap.pillarCreation,
    purifyingCenserMapPlus.pillarCreation,
    purifyingCenserMapS.pillarCreation,
    spiritDewBud,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    purifyingCenserMap.lifeFlourishing,
    purifyingCenserMapPlus.lifeFlourishing,
    purifyingCenserMapS.lifeFlourishing,
    latticeRoot,
  ),
};
export const purifyingCenserRecipes = Object.values(purifyingCenserRecipeMap);
