import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/copperStormVane.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { arcWisp } from '../material/arcWisp';
import { tr } from '../../../util/translation';

const createCopperStormVane = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Copper Storm Vane', icon, realm, quality);

  return {
    ...edition.item,
    description:
      "A copper cloud turns on the vane's narrow spindle. You can see green tarnish in its carved channels.",
    family: 'copperStormVane',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'ally',
      range: 'far',
      count: 1,
      ignoreRange: false,
      selection: { lowest: { resource: 'Solar Crown' } },
      condition: {
        kind: 'condition',
        condition: 'target.isCreation == 0',
      },
    },
    triggeredEffects: [
      {
        trigger: 'martialReleased',
        martialResource: 'Storm Canopy',
        condition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        cooldown: 2,
        requireUseful: true,
        effects: [
          {
            kind: 'grantResource',
            resource: 'Solar Crown',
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
      { input: 'Storm Canopy', output: 'Solar Crown', cooldown: 2 },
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
                stat: 'Solar Crown granted',
                amount: 10,
              }),
            },
          }
        : undefined,
  };
};
export const copperStormVaneMap = {
  coreFormation: createCopperStormVane('coreFormation', 'basic'),
  pillarCreation: createCopperStormVane('pillarCreation', 'basic'),
  lifeFlourishing: createCopperStormVane('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const copperStormVaneMapPlus = {
  coreFormation: createCopperStormVane('coreFormation', 'perfect'),
  pillarCreation: createCopperStormVane('pillarCreation', 'perfect'),
  lifeFlourishing: createCopperStormVane('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const copperStormVaneMapS = {
  coreFormation: createCopperStormVane('coreFormation', 'sublime'),
  pillarCreation: createCopperStormVane('pillarCreation', 'sublime'),
  lifeFlourishing: createCopperStormVane('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const copperStormVane: BattleTreasureItem[] = [
  copperStormVaneMap.coreFormation,
  copperStormVaneMapPlus.coreFormation,
  copperStormVaneMapS.coreFormation,
  copperStormVaneMap.pillarCreation,
  copperStormVaneMapPlus.pillarCreation,
  copperStormVaneMapS.pillarCreation,
  copperStormVaneMap.lifeFlourishing,
  copperStormVaneMapPlus.lifeFlourishing,
  copperStormVaneMapS.lifeFlourishing,
];
export const copperStormVaneRecipeMap = {
  coreFormation: createBattleTreasureRecipe(
    copperStormVaneMap.coreFormation,
    copperStormVaneMapPlus.coreFormation,
    copperStormVaneMapS.coreFormation,
    arcWisp,
  ),
  pillarCreation: createBattleTreasureRecipe(
    copperStormVaneMap.pillarCreation,
    copperStormVaneMapPlus.pillarCreation,
    copperStormVaneMapS.pillarCreation,
    arcWisp,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    copperStormVaneMap.lifeFlourishing,
    copperStormVaneMapPlus.lifeFlourishing,
    copperStormVaneMapS.lifeFlourishing,
    arcWisp,
  ),
};
export const copperStormVaneRecipes = Object.values(copperStormVaneRecipeMap);
