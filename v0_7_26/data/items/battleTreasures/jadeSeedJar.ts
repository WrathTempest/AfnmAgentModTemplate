import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/jadeSeedJar.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { petalOfDevastation } from '../material/petalOfDevastation';
import { pureDragonJade } from '../material/jade';
import { resonatingSilver } from '../material/resonatingSilver';
import { tr } from '../../../util/translation';

const createJadeSeedJar = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Jade Seed Jar', icon, realm, quality);

  return {
    ...edition.item,
    description:
      'Round seeds fill the jade jar beneath its pierced lid. You smell damp soil when you lift it.',
    family: 'jadeSeedJar',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'ally',
      range: 'far',
      count: 1,
      ignoreRange: false,
      selection: { lowest: { resource: 'Bloom Sap' } },
      condition: {
        kind: 'condition',
        condition: 'target.isCreation == 0',
      },
    },
    triggeredEffects: [
      {
        trigger: 'martialReleased',
        martialResource: 'Bloom Sap',
        condition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        cooldown: 2,
        requireUseful: true,
        effects: [
          {
            kind: 'grantResource',
            resource: 'Bloom Sap',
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
      { input: 'Bloom Sap', output: 'Bloom Sap', cooldown: 2 },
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
                stat: 'Bloom Sap granted',
                amount: 10,
              }),
            },
          }
        : undefined,
  };
};
export const jadeSeedJarMap = {
  meridianOpening: createJadeSeedJar('meridianOpening', 'basic'),
  qiCondensation: createJadeSeedJar('qiCondensation', 'basic'),
  coreFormation: createJadeSeedJar('coreFormation', 'basic'),
  pillarCreation: createJadeSeedJar('pillarCreation', 'basic'),
  lifeFlourishing: createJadeSeedJar('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const jadeSeedJarMapPlus = {
  meridianOpening: createJadeSeedJar('meridianOpening', 'perfect'),
  qiCondensation: createJadeSeedJar('qiCondensation', 'perfect'),
  coreFormation: createJadeSeedJar('coreFormation', 'perfect'),
  pillarCreation: createJadeSeedJar('pillarCreation', 'perfect'),
  lifeFlourishing: createJadeSeedJar('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const jadeSeedJarMapS = {
  coreFormation: createJadeSeedJar('coreFormation', 'sublime'),
  pillarCreation: createJadeSeedJar('pillarCreation', 'sublime'),
  lifeFlourishing: createJadeSeedJar('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const jadeSeedJar: BattleTreasureItem[] = [
  jadeSeedJarMap.meridianOpening,
  jadeSeedJarMapPlus.meridianOpening,
  jadeSeedJarMap.qiCondensation,
  jadeSeedJarMapPlus.qiCondensation,
  jadeSeedJarMap.coreFormation,
  jadeSeedJarMapPlus.coreFormation,
  jadeSeedJarMapS.coreFormation,
  jadeSeedJarMap.pillarCreation,
  jadeSeedJarMapPlus.pillarCreation,
  jadeSeedJarMapS.pillarCreation,
  jadeSeedJarMap.lifeFlourishing,
  jadeSeedJarMapPlus.lifeFlourishing,
  jadeSeedJarMapS.lifeFlourishing,
];
export const jadeSeedJarRecipeMap = {
  meridianOpening: createBattleTreasureRecipe(
    jadeSeedJarMap.meridianOpening,
    jadeSeedJarMapPlus.meridianOpening,
    undefined,
    resonatingSilver,
  ),
  qiCondensation: createBattleTreasureRecipe(
    jadeSeedJarMap.qiCondensation,
    jadeSeedJarMapPlus.qiCondensation,
    undefined,
    pureDragonJade,
  ),
  coreFormation: createBattleTreasureRecipe(
    jadeSeedJarMap.coreFormation,
    jadeSeedJarMapPlus.coreFormation,
    jadeSeedJarMapS.coreFormation,
    petalOfDevastation,
  ),
  pillarCreation: createBattleTreasureRecipe(
    jadeSeedJarMap.pillarCreation,
    jadeSeedJarMapPlus.pillarCreation,
    jadeSeedJarMapS.pillarCreation,
    petalOfDevastation,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    jadeSeedJarMap.lifeFlourishing,
    jadeSeedJarMapPlus.lifeFlourishing,
    jadeSeedJarMapS.lifeFlourishing,
    petalOfDevastation,
  ),
};
export const jadeSeedJarRecipes = Object.values(jadeSeedJarRecipeMap);
