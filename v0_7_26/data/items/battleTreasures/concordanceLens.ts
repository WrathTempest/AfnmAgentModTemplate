import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/concordanceLens.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { resonantCrystalFragment } from '../material/resonantCrystalFragment';
import { tr } from '../../../util/translation';

const createConcordanceLens = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Concordance Lens', icon, realm, quality);

  return {
    ...edition.item,
    description:
      'Three bronze rings hold a violet lens above a small stand. The crystal magnifies the lines of your palm.',
    family: 'concordanceLens',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'selfOrAlly',
      range: 'far',
      count: 1,
      selection: { highest: 'finisherQiPercent' },
      condition: {
        kind: 'condition',
        condition:
          'target.isCreation == 0 && target.maxFinisherQi > 0 && target.finisherQi < target.maxFinisherQi',
      },
    },
    triggeredEffects: [
      {
        trigger: 'specialsReleased',
        condition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        every: 3,
        scope: 'side',
        cooldown: 4,
        retainProgress: true,
        requireUseful: true,
        effects: [
          {
            kind: 'finisherQi',
            amount: {
              value: 12 * edition.physical,
              stat: undefined,
              upgradeKey: 'amount',
              max: { value: 18, stat: undefined },
            },
          },
        ],
      },
    ],
    tooltip: tr(
      'After your allies use <num>{count}</num> Specials in total, grant {finisherQi.amount} <name>Finisher Qi</name> to the ally closest to a full Finisher charge (<num>{cooldown}s</num> cooldown).',
      { count: 3, cooldown: 4 },
    ),
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            resonance: {
              threshold: 4,
              upgradeKey: 'amount',
              change: 1,
              tooltip: tr('Increase {stat} by <num>{amount}</num>.', {
                stat: 'Finisher Qi granted',
                amount: 1,
              }),
            },
          }
        : undefined,
  };
};
export const concordanceLensMap = {
  pillarCreation: createConcordanceLens('pillarCreation', 'basic'),
  lifeFlourishing: createConcordanceLens('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const concordanceLensMapPlus = {
  pillarCreation: createConcordanceLens('pillarCreation', 'perfect'),
  lifeFlourishing: createConcordanceLens('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const concordanceLensMapS = {
  pillarCreation: createConcordanceLens('pillarCreation', 'sublime'),
  lifeFlourishing: createConcordanceLens('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const concordanceLens: BattleTreasureItem[] = [
  concordanceLensMap.pillarCreation,
  concordanceLensMapPlus.pillarCreation,
  concordanceLensMapS.pillarCreation,
  concordanceLensMap.lifeFlourishing,
  concordanceLensMapPlus.lifeFlourishing,
  concordanceLensMapS.lifeFlourishing,
];
export const concordanceLensRecipeMap = {
  pillarCreation: createBattleTreasureRecipe(
    concordanceLensMap.pillarCreation,
    concordanceLensMapPlus.pillarCreation,
    concordanceLensMapS.pillarCreation,
    resonantCrystalFragment,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    concordanceLensMap.lifeFlourishing,
    concordanceLensMapPlus.lifeFlourishing,
    concordanceLensMapS.lifeFlourishing,
    resonantCrystalFragment,
  ),
};
export const concordanceLensRecipes = Object.values(concordanceLensRecipeMap);
