import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/impactCatcherJar.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { pressureEssenceCrystal } from '../material/pressureEssenceCrystal';
import { crushingEssenceCrystal, voidEssenceCrystal } from '../material/pressureEssenceCrystal';
import { tr } from '../../../util/translation';

const createImpactCatcherJar = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Impact Catcher Jar', icon, realm, quality);

  return {
    ...edition.item,
    description:
      'Thick bronze bands hold the iron jar together. A shallow dent crosses one of its hammered sides.',
    family: 'impactCatcherJar',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: { target: 'self' },
    triggeredEffects: [
      {
        trigger: 'damageTaken',
        condition: {
          kind: 'condition',
          condition:
            'isCreation == 0 && event.barrierLost >= maxbarrier * 0.15 && event.barrierLost > 0',
        },
        cooldown: 8,
        effects: [
          {
            kind: 'createBuff',
            amount: {
              value: 1,
              stat: undefined,
            },
            requireUseful: true,
            buff: {
              name: edition.name + ' Protection',
              icon: edition.icon,
              canStack: false,
              unique: true,
              duration: {
                value: 3,
                stat: undefined,
                upgradeKey: 'duration',
                max: { value: 4, stat: undefined },
              },
              stats: {
                ['damageReduction']: {
                  value: 25 * edition.physical,
                  stat: undefined,
                  upgradeKey: 'amount',
                  max: { value: 35, stat: undefined },
                },
              },
            },
          },
        ],
      },
    ],
    tooltip: tr(
      "When one hit removes at least <num>{threshold}%</num> of an ally's maximum barrier, grant them {createBuff.stats.damageReduction.percentage} Damage Reduction for {createBuff.duration} seconds (<num>{cooldown}s</num> cooldown per ally).",
      { threshold: 15, cooldown: 8 },
    ),
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            forge: {
              threshold: 4,
              upgradeKey: 'amount',
              change: 2,
              tooltip: tr('Increase {stat} by <num>{amount}%</num>.', {
                stat: 'Damage Reduction',
                amount: 2,
              }),
            },
            resonance: {
              threshold: 4,
              upgradeKey: 'duration',
              change: 0.25,
              tooltip: tr('Increase {stat} by <num>{amount}</num>.', {
                stat: 'protection duration in seconds',
                amount: 0.25,
              }),
            },
          }
        : undefined,
  };
};
export const impactCatcherJarMap = {
  coreFormation: createImpactCatcherJar('coreFormation', 'basic'),
  pillarCreation: createImpactCatcherJar('pillarCreation', 'basic'),
  lifeFlourishing: createImpactCatcherJar('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const impactCatcherJarMapPlus = {
  coreFormation: createImpactCatcherJar('coreFormation', 'perfect'),
  pillarCreation: createImpactCatcherJar('pillarCreation', 'perfect'),
  lifeFlourishing: createImpactCatcherJar('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const impactCatcherJarMapS = {
  coreFormation: createImpactCatcherJar('coreFormation', 'sublime'),
  pillarCreation: createImpactCatcherJar('pillarCreation', 'sublime'),
  lifeFlourishing: createImpactCatcherJar('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const impactCatcherJar: BattleTreasureItem[] = [
  impactCatcherJarMap.coreFormation,
  impactCatcherJarMapPlus.coreFormation,
  impactCatcherJarMapS.coreFormation,
  impactCatcherJarMap.pillarCreation,
  impactCatcherJarMapPlus.pillarCreation,
  impactCatcherJarMapS.pillarCreation,
  impactCatcherJarMap.lifeFlourishing,
  impactCatcherJarMapPlus.lifeFlourishing,
  impactCatcherJarMapS.lifeFlourishing,
];
export const impactCatcherJarRecipeMap = {
  coreFormation: createBattleTreasureRecipe(
    impactCatcherJarMap.coreFormation,
    impactCatcherJarMapPlus.coreFormation,
    impactCatcherJarMapS.coreFormation,
    pressureEssenceCrystal,
  ),
  pillarCreation: createBattleTreasureRecipe(
    impactCatcherJarMap.pillarCreation,
    impactCatcherJarMapPlus.pillarCreation,
    impactCatcherJarMapS.pillarCreation,
    crushingEssenceCrystal,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    impactCatcherJarMap.lifeFlourishing,
    impactCatcherJarMapPlus.lifeFlourishing,
    impactCatcherJarMapS.lifeFlourishing,
    voidEssenceCrystal,
  ),
};
export const impactCatcherJarRecipes = Object.values(impactCatcherJarRecipeMap);
