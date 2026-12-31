import { Buff } from '../../types/buff';

import sicknessIcon from '../../assets/screens/mine/shadowSickness.png';
import resistanceIcon from '../../assets/screens/mine/shadowResistance.png';

export const ShadowBuffType = 'Shadow';

// A one-beat suppression of the shadow school's self-harm. While present, the
// corrupt self-damage baked into Shadow Sickness (and the other shadow debuffs that
// check for it) is skipped. It is spent before the wielder's next technique, so it
// covers exactly the technique that applied it. Applied by Umbral Reprieve.
export const shadowReprieve: Buff = {
  name: 'Shadow Reprieve',
  icon: resistanceIcon,
  canStack: true,
  stats: undefined,
  tooltip:
    'You take no damage from your <name>Shadow</name> buffs. Before each technique lose a stack.',
  buffType: ShadowBuffType,
  beforeTechniqueEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
};

export const shadowSickness: Buff = {
  name: 'Shadow Sickness',
  icon: sicknessIcon,
  buffType: ShadowBuffType,
  canStack: true,
  stats: {
    maxbarrier: {
      value: -0.03,
      stat: 'maxbarrier',
      scaling: 'stacks',
    },
  },
  tooltip:
    'After each technique lose <num>5%</num> health per stack as <name>Corrupt Damage</name>.',
  afterTechniqueEffects: [
    {
      kind: 'damageSelf',
      condition: { kind: 'buff', buff: shadowReprieve, mode: 'less', count: 1, hideBuff: true },
      amount: {
        value: 0.05,
        stat: undefined,
        scaling: 'stacks',
        eqn: 'holder.maxhp',
      },
      damageType: 'corrupt',
    },
  ],
  stacks: 1,
};

export const shadowResistance: Buff = {
  name: 'Shadow Resistance',
  icon: resistanceIcon,
  canStack: true,
  stats: undefined,
  tooltip: `At the start of combat, negates one stack of <name>${shadowSickness.name}</name> per stack.`,
  buffType: ShadowBuffType,
  onRoundStartEffects: [
    {
      kind: 'consumeSelf',
      buff: shadowSickness,
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
      },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};
