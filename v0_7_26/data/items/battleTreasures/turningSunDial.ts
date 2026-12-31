import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/turningSunDial.png';
import { formationVfx } from '../../vfx/techniques/formation';
import {
  battleTreasureEdition,
  createBattleTreasureRecipe,
} from '../../../util/battleTreasureVariants';
import type { Realm } from '../../../types/realm';
import type { CraftQuality } from '../../../util/craftQiMultipliers';
import { dualityShard } from '../material/dualityShard';
import { tr } from '../../../util/translation';

const createTurningSunDial = (
  realm: Realm,
  quality: Exclude<CraftQuality, 'failed'>,
): BattleTreasureItem => {
  const edition = battleTreasureEdition('Turning Sun Dial', icon, realm, quality);
  const cooldown = 4;
  return {
    ...edition.item,
    description:
      'Engraved bronze rings turn around a raised sun. You can adjust each ring with your fingertips.',
    family: 'turningSunDial',
    colour: '#cab582',
    vfx: [formationVfx],
    allowTriggeredTreasures: false,
    grantsFinisherQi: false,

    targetting: {
      target: 'ally',
      range: 'far',
      count: 1,
      ignoreRange: false,
      selection: { lowest: { resource: 'Lunar Shroud' } },
      condition: {
        kind: 'condition',
        condition: 'target.isCreation == 0',
      },
    },
    triggeredEffects: [
      {
        trigger: 'specialsReleased',
        specialResource: 'Solar Crown',
        condition: {
          kind: 'condition',
          condition: 'isCreation == 0',
        },
        requireUseful: true,
        effects: [
          {
            kind: 'grantResource',
            resource: 'Lunar Shroud',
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
      'When an ally uses a Special that spends <name>Solar Crown</name>, give {grantResource.amount} <name>Lunar Shroud</name> to another ally within <name>Far</name> (once every <num>{cooldown}s</num> per receiving ally).',
      { cooldown },
    ),
    upgradeHarmonies:
      edition.quality === 'sublime'
        ? {
            returningCycle: {
              threshold: 4,
              upgradeKey: 'amount',
              change: 0.5,
              tooltip: tr('Increase {stat} by <num>{amount}</num>.', {
                stat: 'Lunar Shroud granted',
                amount: 0.5,
              }),
            },
          }
        : undefined,
  };
};
export const turningSunDialMap = {
  coreFormation: createTurningSunDial('coreFormation', 'basic'),
  pillarCreation: createTurningSunDial('pillarCreation', 'basic'),
  lifeFlourishing: createTurningSunDial('lifeFlourishing', 'basic'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const turningSunDialMapPlus = {
  coreFormation: createTurningSunDial('coreFormation', 'perfect'),
  pillarCreation: createTurningSunDial('pillarCreation', 'perfect'),
  lifeFlourishing: createTurningSunDial('lifeFlourishing', 'perfect'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const turningSunDialMapS = {
  coreFormation: createTurningSunDial('coreFormation', 'sublime'),
  pillarCreation: createTurningSunDial('pillarCreation', 'sublime'),
  lifeFlourishing: createTurningSunDial('lifeFlourishing', 'sublime'),
} satisfies Partial<Record<Realm, BattleTreasureItem>>;
export const turningSunDial: BattleTreasureItem[] = [
  turningSunDialMap.coreFormation,
  turningSunDialMapPlus.coreFormation,
  turningSunDialMapS.coreFormation,
  turningSunDialMap.pillarCreation,
  turningSunDialMapPlus.pillarCreation,
  turningSunDialMapS.pillarCreation,
  turningSunDialMap.lifeFlourishing,
  turningSunDialMapPlus.lifeFlourishing,
  turningSunDialMapS.lifeFlourishing,
];
export const turningSunDialRecipeMap = {
  coreFormation: createBattleTreasureRecipe(
    turningSunDialMap.coreFormation,
    turningSunDialMapPlus.coreFormation,
    turningSunDialMapS.coreFormation,
    dualityShard,
  ),
  pillarCreation: createBattleTreasureRecipe(
    turningSunDialMap.pillarCreation,
    turningSunDialMapPlus.pillarCreation,
    turningSunDialMapS.pillarCreation,
    dualityShard,
  ),
  lifeFlourishing: createBattleTreasureRecipe(
    turningSunDialMap.lifeFlourishing,
    turningSunDialMapPlus.lifeFlourishing,
    turningSunDialMapS.lifeFlourishing,
    dualityShard,
  ),
};
export const turningSunDialRecipes = Object.values(turningSunDialRecipeMap);
