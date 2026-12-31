import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';
import { bloodReinforcement } from '../../../blood/blood';
import { fragrantBlossom } from '../../../blossom/blossom';

import icon from '../../../../../assets/techniques/dual/symbioticParasite.png';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';

const symbioticParasiteBuff: Buff = {
  name: 'Symbiotic Parasite',
  icon,
  canStack: true,
  stats: undefined,
  type: 'blossom',
  // Cost is 2 Fragrant Blossom per stack per round, refunding 2 Blood
  // Reinforcement per stack (the 2 -> 1 ratio the technique is balanced
  // around; Fragrant Blossom is cheap and easy to stack so the upkeep is
  // intentionally heavy). The parasite self-negates when `stacks * 2`
  // exceeds the Fragrant Blossom pool, killing it outright instead of
  // letting it limp along at partial sustain.
  tooltip:
    'At the end of each round convert {consumeSelf.amount} of {consumeSelf.buff} to {buffSelf.amount} of {buffSelf.buff} per stack of <name>Symbiotic Parasite</name>. If there is not enough {consumeSelf.buff} to consume, the parasite dies.',
  onRoundEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: `stacks * 2 > ${flag(fragrantBlossom.name)}`,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `stacks * 2 <= ${flag(fragrantBlossom.name)}`,
      },
      buff: bloodReinforcement,
      amount: {
        value: 2,
        stat: undefined,
        scaling: 'stacks',
        upgradeKey: 'bloodGain',
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'condition',
        condition: `stacks * 2 <= ${flag(fragrantBlossom.name)}`,
      },
      buff: fragrantBlossom,
      amount: {
        value: 2,
        stat: undefined,
        scaling: 'stacks',
      },
    },
  ],
  priority: 1,
  stacks: 1,
  combatImage: {
    image: icon,
    position: 'ground',
    scale: 0.4,
    stacksScale: 0.2,
  },
};

export const symbioticParasite: Technique = {
  name: 'Symbiotic Parasite',
  icon,
  type: ['blossom', 'blood'],
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: symbioticParasiteBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    bloodGain: createUpgradeMapSimple(
      'bloodGain',
      'empowered',
      `Increase ${bloodReinforcement.name} granted by <num>{change}</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 1,
        incandescent: 2,
        transcendent: 3,
      },
      (change: number) => change,
    ),
  },
};
