import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/stormsteelRack.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { constructCore } from '../material/constructCore';
import { tr } from '../../../util/translation';

const createStormsteelRack = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Stormsteel Rack', icon, realm, quality);
  const cooldown = 4;
  return {
    ...edition.item,
    description:
      'Three short swords rest in a dark wooden rack. Frost gathers along their silver edges.',
    family: 'stormsteelRack',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'ally',
      range: 'far',
      count: 1,
      ignoreRange: false,
      selection: { lowest: { resource: 'Hoarfrost' } },
      condition: {
        kind: 'condition',
        condition: 'target.isCreation == 0',
      },
    },
    triggeredEffects: [
      {
        trigger: 'specialsReleased',
        specialResource: 'Edge Directives',
        condition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        requireUseful: true,
        effects: [
          {
            kind: 'grantResource',
            resource: 'Hoarfrost',
            amount: {
              value: 4 * edition.resource,
              stat: undefined,
              upgradeKey: 'amount',
              max: { value: 6, stat: undefined },
            },
            normalizePower: true,
            sharedLimit: { perSecond: 1.5, burst: 3 },
            recipientCooldown: cooldown,
            queue: {
              duration: cooldown,
              capacity: {
                value: 6,
                stat: undefined,
              },
              range: 'far',
            },
          },
        ],
      },
    ],
    tooltip: tr(
      'When an ally uses a Special that spends <name>Edge Directives</name>, give {grantResource.amount} <name>Hoarfrost</name> to another ally within <name>Far</name> (once every <num>{cooldown}s</num> per receiving ally).',
      { cooldown },
    ),
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            resonance: {
              threshold: 4,
              upgradeKey: 'amount',
              change: 0.5,
              tooltip: tr('Increase {stat} by <num>{amount}</num>.', {
                stat: 'Hoarfrost granted',
                amount: 0.5,
              }),
            },
          }
        : undefined,
  };
};
export const stormsteelRackMap = {
  coreFormation: createStormsteelRack('coreFormation', 'basic'),
  pillarCreation: createStormsteelRack('pillarCreation', 'basic'),
  lifeFlourishing: createStormsteelRack('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const stormsteelRackMapPlus = {
  coreFormation: createStormsteelRack('coreFormation', 'perfect'),
  pillarCreation: createStormsteelRack('pillarCreation', 'perfect'),
  lifeFlourishing: createStormsteelRack('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const stormsteelRackMapS = {
  coreFormation: createStormsteelRack('coreFormation', 'sublime'),
  pillarCreation: createStormsteelRack('pillarCreation', 'sublime'),
  lifeFlourishing: createStormsteelRack('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const stormsteelRack: BattleTreasureItem[] = [
  stormsteelRackMap.coreFormation,
  stormsteelRackMapPlus.coreFormation,
  stormsteelRackMapS.coreFormation,
  stormsteelRackMap.pillarCreation,
  stormsteelRackMapPlus.pillarCreation,
  stormsteelRackMapS.pillarCreation,
  stormsteelRackMap.lifeFlourishing,
  stormsteelRackMapPlus.lifeFlourishing,
  stormsteelRackMapS.lifeFlourishing,
];
export const stormsteelRackRecipeMap = {
  coreFormation: createBattleTreasureRecipe(
    stormsteelRackMap.coreFormation,
    stormsteelRackMapPlus.coreFormation,
    stormsteelRackMapS.coreFormation,
    constructCore,
  ),
  pillarCreation: createBattleTreasureRecipe(
    stormsteelRackMap.pillarCreation,
    stormsteelRackMapPlus.pillarCreation,
    stormsteelRackMapS.pillarCreation,
    constructCore,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    stormsteelRackMap.lifeFlourishing,
    stormsteelRackMapPlus.lifeFlourishing,
    stormsteelRackMapS.lifeFlourishing,
    constructCore,
  ),
};
export const stormsteelRackRecipes = Object.values(stormsteelRackRecipeMap);
