import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/barrierSiphonSeal.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { constructCore } from '../material/constructCore';
import { tr } from '../../../util/translation';

const createBarrierSiphonSeal = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Barrier Siphon Seal', icon, realm, quality);

  return {
    ...edition.item,
    description:
      'A short chain joins two bronze seals. Blue and amber stones sit at the centres of their carved channels.',
    family: 'barrierSiphonSeal',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: { highest: 'barrier' },
      named: {
        recipient: {
          target: 'selfOrAlly',
          range: 'far',
          count: 1,
          selection: { lowest: 'barrierPercent' },
          condition: {
            kind: 'condition',
            condition: 'target.isCreation == 0 && target.barrier < target.maxbarrier',
          },
        },
      },
    },
    intervalEffects: [
      {
        interval: 3,
        casterCondition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        casterSelection: { highest: 'basePower' },
        effects: [
          {
            kind: 'transferBarrier',
            to: 'recipient',
            amount: {
              value: 0.6 * edition.physical,
              stat: undefined,
              upgradeKey: 'amount',
              eqn: String(edition.power),
              max: {
                value: 1.2,
                stat: undefined,
                eqn: String(edition.power),
              },
            },
          },
        ],
      },
    ],
    tooltip: tr(
      'Every <num>{seconds}s</num>, steal up to {transferBarrier.amount} barrier from the enemy with the most barrier and give it to the ally with the lowest barrier percentage.',
      { seconds: 3 },
    ),
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            resonance: {
              threshold: 4,
              upgradeKey: 'amount',
              change: 1.1,
              shouldMultiply: true,
              tooltip: tr('Increase {stat} by <num>{amount}%</num>.', {
                stat: 'barrier stolen',
                amount: 10,
              }),
            },
          }
        : undefined,
  };
};
export const barrierSiphonSealMap = {
  coreFormation: createBarrierSiphonSeal('coreFormation', 'basic'),
  pillarCreation: createBarrierSiphonSeal('pillarCreation', 'basic'),
  lifeFlourishing: createBarrierSiphonSeal('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const barrierSiphonSealMapPlus = {
  coreFormation: createBarrierSiphonSeal('coreFormation', 'perfect'),
  pillarCreation: createBarrierSiphonSeal('pillarCreation', 'perfect'),
  lifeFlourishing: createBarrierSiphonSeal('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const barrierSiphonSealMapS = {
  coreFormation: createBarrierSiphonSeal('coreFormation', 'sublime'),
  pillarCreation: createBarrierSiphonSeal('pillarCreation', 'sublime'),
  lifeFlourishing: createBarrierSiphonSeal('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const barrierSiphonSeal: BattleTreasureItem[] = [
  barrierSiphonSealMap.coreFormation,
  barrierSiphonSealMapPlus.coreFormation,
  barrierSiphonSealMapS.coreFormation,
  barrierSiphonSealMap.pillarCreation,
  barrierSiphonSealMapPlus.pillarCreation,
  barrierSiphonSealMapS.pillarCreation,
  barrierSiphonSealMap.lifeFlourishing,
  barrierSiphonSealMapPlus.lifeFlourishing,
  barrierSiphonSealMapS.lifeFlourishing,
];
export const barrierSiphonSealRecipeMap = {
  coreFormation: createBattleTreasureRecipe(
    barrierSiphonSealMap.coreFormation,
    barrierSiphonSealMapPlus.coreFormation,
    barrierSiphonSealMapS.coreFormation,
    constructCore,
  ),
  pillarCreation: createBattleTreasureRecipe(
    barrierSiphonSealMap.pillarCreation,
    barrierSiphonSealMapPlus.pillarCreation,
    barrierSiphonSealMapS.pillarCreation,
    constructCore,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    barrierSiphonSealMap.lifeFlourishing,
    barrierSiphonSealMapPlus.lifeFlourishing,
    barrierSiphonSealMapS.lifeFlourishing,
    constructCore,
  ),
};
export const barrierSiphonSealRecipes = Object.values(barrierSiphonSealRecipeMap);
