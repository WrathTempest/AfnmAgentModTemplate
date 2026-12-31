import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/marchingFistDrum.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { temperedMarrow } from '../material/temperedMarrow';
import { greaterSpiritGrass } from '../material/spiritGrass';
import { tr } from '../../../util/translation';

const createMarchingFistDrum = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Marching Fist Drum', icon, realm, quality);

  return {
    ...edition.item,
    description:
      "Red lacquer covers the drum's wooden body. You can feel the tight hide give beneath your thumb.",
    family: 'marchingFistDrum',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'ally',
      range: 'far',
      count: 1,
      ignoreRange: false,
      selection: { lowest: { resource: 'War Cadence' } },
      condition: {
        kind: 'condition',
        condition: 'target.isCreation == 0',
      },
    },
    triggeredEffects: [
      {
        trigger: 'specialsReleased',
        condition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        effects: [
          {
            kind: 'grantResource',
            resource: 'War Cadence',
            amount: {
              value: 0.5 * edition.resource,
              stat: undefined,
              upgradeKey: 'amount',
              scaling: 'event.schoolResourceSpent',
              max: {
                value: 0.85,
                stat: undefined,
                scaling: 'event.schoolResourceSpent',
              },
            },
            normalizePower: true,
            sharedLimit: { perSecond: 1.5, burst: 3 },
            limit: {
              perSecond: {
                value: 0.75 * edition.resource,
                stat: undefined,
                upgradeKey: 'rate',
                max: { value: 1.35, stat: undefined },
              },
              burst: {
                value: 2,
                stat: undefined,
              },
            },
            queue: {
              duration: 4,
              capacity: {
                value: 2,
                stat: undefined,
              },
              range: 'far',
            },
          },
        ],
      },
    ],
    tooltip:
      'When an ally uses a Special, grant {grantResource.amount.percent} of its resource cost as <name>War Cadence</name> to another ally within <name>Far</name> (up to {grantResource.limit.perSecond}/s per ally).',
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            inscription: {
              threshold: 4,
              upgradeKey: 'amount',
              change: 0.05,
              tooltip: tr(
                "Convert an additional <num>{amount}%</num> of the Special's resource cost into <name>War Cadence</name>.",
                { amount: 5 },
              ),
            },
            resonance: {
              threshold: 4,
              upgradeKey: 'rate',
              change: 0.1,
              tooltip: tr('Increase {stat} by <num>{amount}</num>.', {
                stat: 'War Cadence granted per second',
                amount: 0.1,
              }),
            },
          }
        : undefined,
  };
};
export const marchingFistDrumMap = {
  qiCondensation: createMarchingFistDrum('qiCondensation', 'basic'),
  coreFormation: createMarchingFistDrum('coreFormation', 'basic'),
  pillarCreation: createMarchingFistDrum('pillarCreation', 'basic'),
  lifeFlourishing: createMarchingFistDrum('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const marchingFistDrumMapPlus = {
  qiCondensation: createMarchingFistDrum('qiCondensation', 'perfect'),
  coreFormation: createMarchingFistDrum('coreFormation', 'perfect'),
  pillarCreation: createMarchingFistDrum('pillarCreation', 'perfect'),
  lifeFlourishing: createMarchingFistDrum('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const marchingFistDrumMapS = {
  coreFormation: createMarchingFistDrum('coreFormation', 'sublime'),
  pillarCreation: createMarchingFistDrum('pillarCreation', 'sublime'),
  lifeFlourishing: createMarchingFistDrum('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const marchingFistDrum: BattleTreasureItem[] = [
  marchingFistDrumMap.qiCondensation,
  marchingFistDrumMapPlus.qiCondensation,
  marchingFistDrumMap.coreFormation,
  marchingFistDrumMapPlus.coreFormation,
  marchingFistDrumMapS.coreFormation,
  marchingFistDrumMap.pillarCreation,
  marchingFistDrumMapPlus.pillarCreation,
  marchingFistDrumMapS.pillarCreation,
  marchingFistDrumMap.lifeFlourishing,
  marchingFistDrumMapPlus.lifeFlourishing,
  marchingFistDrumMapS.lifeFlourishing,
];
export const marchingFistDrumRecipeMap = {
  qiCondensation: createBattleTreasureRecipe(
    marchingFistDrumMap.qiCondensation,
    marchingFistDrumMapPlus.qiCondensation,
    undefined,
    greaterSpiritGrass,
  ),
  coreFormation: createBattleTreasureRecipe(
    marchingFistDrumMap.coreFormation,
    marchingFistDrumMapPlus.coreFormation,
    marchingFistDrumMapS.coreFormation,
    temperedMarrow,
  ),
  pillarCreation: createBattleTreasureRecipe(
    marchingFistDrumMap.pillarCreation,
    marchingFistDrumMapPlus.pillarCreation,
    marchingFistDrumMapS.pillarCreation,
    temperedMarrow,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    marchingFistDrumMap.lifeFlourishing,
    marchingFistDrumMapPlus.lifeFlourishing,
    marchingFistDrumMapS.lifeFlourishing,
    temperedMarrow,
  ),
};
export const marchingFistDrumRecipes = Object.values(marchingFistDrumRecipeMap);
