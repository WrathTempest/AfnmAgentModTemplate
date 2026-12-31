import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/coagulatingCup.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { sanguineCrystal } from '../material/sanguineCrystal';
import { tr } from '../../../util/translation';

const createCoagulatingCup = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Coagulating Cup', icon, realm, quality);

  return {
    ...edition.item,
    description:
      "The cup's red lacquer is smooth beneath your fingers. A narrow bronze channel circles its rim.",
    family: 'coagulatingCup',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'ally',
      range: 'far',
      count: 1,
      ignoreRange: false,
      selection: { lowest: { resource: 'Vital Reserve' } },
      condition: {
        kind: 'condition',
        condition: 'target.isCreation == 0',
      },
    },
    triggeredEffects: [
      {
        trigger: 'martialReleased',
        martialResource: 'Vital Reserve',
        condition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        cooldown: 2,
        requireUseful: true,
        effects: [
          {
            kind: 'grantResource',
            resource: 'Vital Reserve',
            amount: {
              value: 1.5 * edition.resource,
              stat: undefined,
              upgradeKey: 'amount',
              max: { value: 3, stat: undefined },
            },
            normalizePower: true,
            sharedLimit: { perSecond: 1.5, burst: 3 },
            recipientCooldown: 2,
          },
        ],
      },
    ],
    tooltip: tr(
      'When an ally uses a <name>{input}</name> Martial, grant up to {grantResource.amount} bonus <name>{output}</name> to another ally within <name>Far</name> (once every <num>{cooldown}s</num> per giving and receiving ally).',
      { input: 'Vital Reserve', output: 'Vital Reserve', cooldown: 2 },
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
                stat: 'Vital Reserve granted',
                amount: 10,
              }),
            },
          }
        : undefined,
  };
};
export const coagulatingCupMap = {
  coreFormation: createCoagulatingCup('coreFormation', 'basic'),
  pillarCreation: createCoagulatingCup('pillarCreation', 'basic'),
  lifeFlourishing: createCoagulatingCup('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const coagulatingCupMapPlus = {
  coreFormation: createCoagulatingCup('coreFormation', 'perfect'),
  pillarCreation: createCoagulatingCup('pillarCreation', 'perfect'),
  lifeFlourishing: createCoagulatingCup('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const coagulatingCupMapS = {
  coreFormation: createCoagulatingCup('coreFormation', 'sublime'),
  pillarCreation: createCoagulatingCup('pillarCreation', 'sublime'),
  lifeFlourishing: createCoagulatingCup('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const coagulatingCup: BattleTreasureItem[] = [
  coagulatingCupMap.coreFormation,
  coagulatingCupMapPlus.coreFormation,
  coagulatingCupMapS.coreFormation,
  coagulatingCupMap.pillarCreation,
  coagulatingCupMapPlus.pillarCreation,
  coagulatingCupMapS.pillarCreation,
  coagulatingCupMap.lifeFlourishing,
  coagulatingCupMapPlus.lifeFlourishing,
  coagulatingCupMapS.lifeFlourishing,
];
export const coagulatingCupRecipeMap = {
  coreFormation: createBattleTreasureRecipe(
    coagulatingCupMap.coreFormation,
    coagulatingCupMapPlus.coreFormation,
    coagulatingCupMapS.coreFormation,
    sanguineCrystal,
  ),
  pillarCreation: createBattleTreasureRecipe(
    coagulatingCupMap.pillarCreation,
    coagulatingCupMapPlus.pillarCreation,
    coagulatingCupMapS.pillarCreation,
    sanguineCrystal,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    coagulatingCupMap.lifeFlourishing,
    coagulatingCupMapPlus.lifeFlourishing,
    coagulatingCupMapS.lifeFlourishing,
    sanguineCrystal,
  ),
};
export const coagulatingCupRecipes = Object.values(coagulatingCupRecipeMap);
