import { Buff } from '../../../types/buff';
// NOTE: placeholder art, reuses the Heal Talisman icon until bespoke art exists.
import icon from '../../../assets/item/talisman/AlchemicSynergyTalisman.png';
import { TalismanItem } from '../../../types/item';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

// Granted (as a recipe) by the Yanshi Yun shard. Item Effectiveness scales with the
// number of distinct active Pill buffs (combat pills carry buffType 'Pill', exposed as
// the `unique_Pill` variable). The sublime (S) craft additionally grants +1 Pill
// Replication, which returns pills used in combat and crafting afterward.

const createBuff = (name: string, effectivenessPerPill: number, pillReplication: number): Buff => ({
  name,
  icon,
  canStack: true,
  stacks: 1,
  statsTooltip:
    pillReplication > 0
      ? '<name>Item Effectiveness</name>: {itemEffectiveness} per active <name>Pill</name>.<br /><name>Pill Replication</name>: {pillReplication}.'
      : '<name>Item Effectiveness</name>: {itemEffectiveness} per active <name>Pill</name>.',
  stats: {
    itemEffectiveness: {
      value: effectivenessPerPill,
      stat: undefined,
      scaling: 'unique_Pill',
      upgradeKey: 'itemEffectiveness',
    },
    ...(pillReplication > 0
      ? {
          pillReplication: {
            value: pillReplication,
            stat: undefined,
            upgradeKey: 'pillReplication',
          },
        }
      : {}),
  },
});

const description =
  'A talisman that resonates with the pills carried against it, drawing more from each and returning what it can after the work is done.';

export const alchemicSynergyTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    { buff: createBuff('Alchemic Synergy', 5, 0), buffStacks: { value: 1, stat: undefined } },
  ],
  name: 'Alchemic Synergy Talisman',
  description,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const alchemicSynergyTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    { buff: createBuff('Alchemic Synergy+', 5, 1), buffStacks: { value: 1, stat: undefined } },
  ],
  name: 'Alchemic Synergy Talisman+',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const alchemicSynergyTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    { buff: createBuff('Alchemic Synergy S', 5, 2), buffStacks: { value: 1, stat: undefined } },
  ],
  name: 'Alchemic Synergy Talisman S',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('itemEffectiveness', 'Item Effectiveness'),
    enhancingEcho: harmonyStatStep('pillReplication', 'Pill Replication', 4, { step: 1 }),
  },
};
