import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/returningPulseLantern.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { arcaneLilly } from '../material/arcaneLilly';
import { tr } from '../../../util/translation';

const createReturningPulseLantern = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Returning Pulse Lantern', icon, realm, quality);

  return {
    ...edition.item,
    description:
      "Curved bronze ribs enclose the lantern's peach glass. Its handle swings freely beneath your fingers.",
    family: 'returningPulseLantern',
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
        condition: 'target.isCreation == 0 && target.hp < target.maxhp',
      },
    },
    triggeredEffects: [
      {
        trigger: 'martialReleased',
        condition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        scope: 'side',
        every: 6,
        cooldown: 2,
        retainProgress: true,
        requireUseful: true,
        effects: [
          {
            kind: 'heal',
            amount: {
              value: 0.2 * edition.physical,
              stat: undefined,
              upgradeKey: 'amount',
              eqn: String(edition.power),
              max: {
                value: 0.4,
                stat: undefined,
                eqn: String(edition.power),
              },
            },
          },
        ],
      },
    ],
    tooltip: tr(
      'After your allies use <num>{count}</num> Martials in total, heal the ally with the lowest health percentage for {heal.amount} health (<num>{cooldown}s</num> cooldown).',
      { count: 6, cooldown: 2 },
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
          }
        : undefined,
  };
};
export const returningPulseLanternMap = {
  coreFormation: createReturningPulseLantern('coreFormation', 'basic'),
  pillarCreation: createReturningPulseLantern('pillarCreation', 'basic'),
  lifeFlourishing: createReturningPulseLantern('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const returningPulseLanternMapPlus = {
  coreFormation: createReturningPulseLantern('coreFormation', 'perfect'),
  pillarCreation: createReturningPulseLantern('pillarCreation', 'perfect'),
  lifeFlourishing: createReturningPulseLantern('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const returningPulseLanternMapS = {
  coreFormation: createReturningPulseLantern('coreFormation', 'sublime'),
  pillarCreation: createReturningPulseLantern('pillarCreation', 'sublime'),
  lifeFlourishing: createReturningPulseLantern('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const returningPulseLantern: BattleTreasureItem[] = [
  returningPulseLanternMap.coreFormation,
  returningPulseLanternMapPlus.coreFormation,
  returningPulseLanternMapS.coreFormation,
  returningPulseLanternMap.pillarCreation,
  returningPulseLanternMapPlus.pillarCreation,
  returningPulseLanternMapS.pillarCreation,
  returningPulseLanternMap.lifeFlourishing,
  returningPulseLanternMapPlus.lifeFlourishing,
  returningPulseLanternMapS.lifeFlourishing,
];
export const returningPulseLanternRecipeMap = {
  coreFormation: createBattleTreasureRecipe(
    returningPulseLanternMap.coreFormation,
    returningPulseLanternMapPlus.coreFormation,
    returningPulseLanternMapS.coreFormation,
    arcaneLilly,
  ),
  pillarCreation: createBattleTreasureRecipe(
    returningPulseLanternMap.pillarCreation,
    returningPulseLanternMapPlus.pillarCreation,
    returningPulseLanternMapS.pillarCreation,
    arcaneLilly,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    returningPulseLanternMap.lifeFlourishing,
    returningPulseLanternMapPlus.lifeFlourishing,
    returningPulseLanternMapS.lifeFlourishing,
    arcaneLilly,
  ),
};
export const returningPulseLanternRecipes = Object.values(returningPulseLanternRecipeMap);
