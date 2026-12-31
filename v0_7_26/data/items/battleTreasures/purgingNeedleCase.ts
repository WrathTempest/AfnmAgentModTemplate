import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/purgingNeedleCase.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { resonatingSilver } from '../material/resonatingSilver';
import { spiritFlameGrass } from '../material/spiritFlameGrass';
import { infusedSpiritGrass, livingSpiritGrass } from '../material/spiritGrass';
import { tr } from '../../../util/translation';

const createPurgingNeedleCase = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Purging Needle Case', icon, realm, quality);

  return {
    ...edition.item,
    description:
      'Five silver needles lie in grooves inside the lacquered case. Their jade handles are cool against your fingertips.',
    family: 'purgingNeedleCase',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: { highest: 'positiveTimedBuffStacks' },
      condition: {
        kind: 'condition',
        condition: 'target.positiveTimedBuffStacks > 0',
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
        cooldown: 3,
        retainProgress: true,
        requireUseful: true,
        effects: [
          {
            kind: 'cleanse',
            mode: 'beneficialTimed',
            amount: {
              value: edition.quality === 'sublime' ? 4 : edition.quality === 'perfect' ? 3 : 2,
              stat: undefined,
              upgradeKey: 'amount',
              max: { value: 6, stat: undefined },
            },
          },
        ],
      },
    ],
    tooltip: tr(
      'After your allies use <num>{count}</num> Specials in total, remove {cleanse.amount} temporary buff stacks from the enemy with the most (<num>{cooldown}s</num> cooldown).',
      { count: 3, cooldown: 3 },
    ),
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            inscription: {
              threshold: 8,
              upgradeKey: 'amount',
              change: 1,
              tooltip: tr('Increase {stat} by <num>{amount}</num>.', {
                stat: 'buff stacks removed',
                amount: 1,
              }),
            },
          }
        : undefined,
  };
};
export const purgingNeedleCaseMap = {
  qiCondensation: createPurgingNeedleCase('qiCondensation', 'basic'),
  coreFormation: createPurgingNeedleCase('coreFormation', 'basic'),
  pillarCreation: createPurgingNeedleCase('pillarCreation', 'basic'),
  lifeFlourishing: createPurgingNeedleCase('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const purgingNeedleCaseMapPlus = {
  qiCondensation: createPurgingNeedleCase('qiCondensation', 'perfect'),
  coreFormation: createPurgingNeedleCase('coreFormation', 'perfect'),
  pillarCreation: createPurgingNeedleCase('pillarCreation', 'perfect'),
  lifeFlourishing: createPurgingNeedleCase('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const purgingNeedleCaseMapS = {
  coreFormation: createPurgingNeedleCase('coreFormation', 'sublime'),
  pillarCreation: createPurgingNeedleCase('pillarCreation', 'sublime'),
  lifeFlourishing: createPurgingNeedleCase('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const purgingNeedleCase: BattleTreasureItem[] = [
  purgingNeedleCaseMap.qiCondensation,
  purgingNeedleCaseMapPlus.qiCondensation,
  purgingNeedleCaseMap.coreFormation,
  purgingNeedleCaseMapPlus.coreFormation,
  purgingNeedleCaseMapS.coreFormation,
  purgingNeedleCaseMap.pillarCreation,
  purgingNeedleCaseMapPlus.pillarCreation,
  purgingNeedleCaseMapS.pillarCreation,
  purgingNeedleCaseMap.lifeFlourishing,
  purgingNeedleCaseMapPlus.lifeFlourishing,
  purgingNeedleCaseMapS.lifeFlourishing,
];
export const purgingNeedleCaseRecipeMap = {
  qiCondensation: createBattleTreasureRecipe(
    purgingNeedleCaseMap.qiCondensation,
    purgingNeedleCaseMapPlus.qiCondensation,
    undefined,
    resonatingSilver,
  ),
  coreFormation: createBattleTreasureRecipe(
    purgingNeedleCaseMap.coreFormation,
    purgingNeedleCaseMapPlus.coreFormation,
    purgingNeedleCaseMapS.coreFormation,
    spiritFlameGrass,
  ),
  pillarCreation: createBattleTreasureRecipe(
    purgingNeedleCaseMap.pillarCreation,
    purgingNeedleCaseMapPlus.pillarCreation,
    purgingNeedleCaseMapS.pillarCreation,
    infusedSpiritGrass,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    purgingNeedleCaseMap.lifeFlourishing,
    purgingNeedleCaseMapPlus.lifeFlourishing,
    purgingNeedleCaseMapS.lifeFlourishing,
    livingSpiritGrass,
  ),
};
export const purgingNeedleCaseRecipes = Object.values(purgingNeedleCaseRecipeMap);
