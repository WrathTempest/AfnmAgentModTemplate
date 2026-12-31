import { CraftingBuff, CraftingBuffEffect, CraftingTechniqueCondition } from '../../../types';
import { FlameItem } from '../../../types/item';
import { stackGainedTrigger } from '../../../types/craftingBuff';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { flag } from '../../../util/flag';

import icon from '../../../assets/item/flame/CeladonFlame.png';
import fusionEmberIcon from '../../../assets/item/flame/soulFusion.png';
import refinementEmberIcon from '../../../assets/item/flame/soulRefinement.png';
import supportEmberIcon from '../../../assets/item/flame/soulQi.png';
import stabilityEmberIcon from '../../../assets/item/flame/soulStability.png';

const makeEmber = (name: string, emberIcon: string): CraftingBuff => ({
  name,
  icon: emberIcon,
  canStack: false,
  maxStacks: 1,
  stats: undefined,
  effectHint: 'Counts toward completing the <name>Celadon Cycle</name>.',
  effects: [],
  stacks: 1,
  displayLocation: 'avatar',
});

export const fusionEmber = makeEmber('Fusion Ember', fusionEmberIcon);
export const refinementEmber = makeEmber('Refinement Ember', refinementEmberIcon);
export const supportEmber = makeEmber('Support Ember', supportEmberIcon);
export const stabilityEmber = makeEmber('Stability Ember', stabilityEmberIcon);

const embers = [fusionEmber, refinementEmber, supportEmber, stabilityEmber];

const allEmbersPresent: CraftingTechniqueCondition = {
  kind: 'condition',
  condition: embers.map((ember) => `${flag(ember.name)} >= 1`).join(' and '),
};

const completeCycle: CraftingBuffEffect[] = [
  {
    kind: 'pool',
    amount: { value: 0.1, stat: 'maxpool' },
    condition: allEmbersPresent,
  },
  {
    kind: 'stability',
    amount: { value: 10, stat: undefined },
    condition: allEmbersPresent,
  },
  ...embers.map((ember): CraftingBuffEffect => ({
    kind: 'createBuff',
    buff: ember,
    stacks: { value: -1, stat: undefined },
    condition: allEmbersPresent,
  })),
];

const gainEmber = (ember: CraftingBuff): CraftingBuffEffect[] => [
  {
    kind: 'createBuff',
    buff: ember,
    stacks: { value: 1, stat: undefined },
  },
];

export const celadonCycle: CraftingBuff = {
  name: 'Celadon Cycle',
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'On each action, gain the matching <name>Ember</name>.<br/>When all four <name>Embers</name> are present, consume them to restore {trigger0.pool.amount} Qi Pool and {trigger0.stability.amount} stability.',
  effects: [],
  onFusion: gainEmber(fusionEmber),
  onRefine: gainEmber(refinementEmber),
  onSupport: gainEmber(supportEmber),
  onStabilize: gainEmber(stabilityEmber),
  triggeredEffects: embers.map((ember) => ({
    trigger: stackGainedTrigger(ember.name),
    effects: completeCycle,
  })),
  stacks: 1,
  displayLocation: 'none',
};

export const flickeringCeladonFlame: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: celadonCycle, buffStacks: { value: 1, stat: undefined } }],
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Late',
    { pool: 0.9, control: 0.7, intensity: 0.7 },
    'flame',
  ),
  name: 'Flickering Celadon Flame',
  description:
    'A blazing fragment of the great flame at the heart of the flame sanctum. Through it you can feel the touch of the living flame itself, and its voice touches on your mind regularly urging you to seek out what its maker left behind.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
  valueTier: 0,
};
