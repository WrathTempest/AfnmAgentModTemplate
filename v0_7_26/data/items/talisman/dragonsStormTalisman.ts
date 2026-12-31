import { Buff, TalismanItem } from '../../../types';
import { aspectType } from '../../techniques/cloud/cloud';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/DragonsStormTalismanS.png';

const talismanBuff: Buff = {
  name: 'Expanding Storm',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip: `At the end of each round add {round.[0].amount} stacks to every <name>Storm Aspect</name> buff currently on you.`,
  onRoundEffects: [
    {
      kind: 'modifyBuffGroup',
      group: aspectType,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'aspectStacks',
      },
    },
  ],
  stacks: 1,
};

export const dragonsStormTalisman: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    cloudBoost: 10,
  },
  buffs: [
    {
      buff: talismanBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: "Dragon's Storm Talisman",
  description:
    'The control over storms that dragon hold is one bordering on a blessing. Years are spent submerged in storms for a typical cultivator to feel the essence of Cloud qi, but these dragons seem to be born with it. Through a clever combination of materials, a small portion of the innate control they embody can be rendered to bolster the storms in the surrounding area.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const dragonsStormTalismanPlus: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    cloudBoost: 20,
  },
  buffs: [
    {
      buff: talismanBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: "Dragon's Storm Talisman+",
  description:
    'The control over storms that dragon hold is one bordering on a blessing. Years are spent submerged in storms for a typical cultivator to feel the essence of Cloud qi, but these dragons seem to be born with it. Through a clever combination of materials, a small portion of the innate control they embody can be rendered to bolster the storms in the surrounding area.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const dragonsStormTalismanS: TalismanItem = {
  kind: 'talisman',
  combatStats: {
    cloudBoost: 30,
  },
  buffs: [
    {
      buff: talismanBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: "Dragon's Storm Talisman S",
  description:
    'The control over storms that dragon hold is one bordering on a blessing. Years are spent submerged in storms for a typical cultivator to feel the essence of Cloud qi, but these dragons seem to be born with it. Through a clever combination of materials, a small portion of the innate control they embody can be rendered to bolster the storms in the surrounding area.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatStep('aspectStacks', 'Storm Aspect', 6, {
        step: 1,
        tooltip:
          'Increase <name>Storm Aspect</name> stacks added each round by <num>{change}</num>',
      }),
  },
};

export const dragonsStormTalismans = [
  dragonsStormTalisman,
  dragonsStormTalismanPlus,
  dragonsStormTalismanS,
];
