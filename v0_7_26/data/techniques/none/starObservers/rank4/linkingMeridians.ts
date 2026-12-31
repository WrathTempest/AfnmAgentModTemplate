import { Buff, Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import icon from '../../../../../assets/techniques/none/linkingMeridians.png';

const meridianBuff: Buff = {
  name: 'Linked Meridians Buff',
  icon: icon,
  canStack: false,
  effectHint: 'Marker for consecutive Linking Meridians detection.',
  stats: undefined,
  stacks: 1,
};

const counterBuff: Buff = {
  name: 'Meridian Sensing',
  icon: icon,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const linkedMeridians: Buff = {
  name: 'Linked Meridians',
  icon: icon,
  canStack: true,
  maxStacks: 7,
  stats: {
    power: {
      value: 0.2,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 1.4,
        stat: 'power',
      },
    },
    protection: {
      value: 20,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 140,
        stat: undefined,
      },
    },
  },
  tooltip: 'Removed at the end of the round.',
  afterTechniqueEffects: [
    {
      kind: 'add',
      condition: {
        kind: 'condition',
        condition: `(${flag(counterBuff.name)} > 0) && (${flag(meridianBuff.name)} > 0)`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: counterBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
      hideBuff: true,
    },
    {
      kind: 'buffSelf',
      buff: counterBuff,
      condition: {
        kind: 'buff',
        buff: meridianBuff,
        count: 1,
        mode: 'equal',
        hideBuff: true,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
      hideBuff: true,
    },
    {
      kind: 'consumeSelf',
      buff: meridianBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
      hideBuff: true,
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const linkingMeridians: Technique = {
  name: 'Linking Meridians',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'pillarCreation',
  maxInstances: 4,
  tooltip: `Gain <name>Linked Meridians</name>.<br>Gain an additional stack if used consecutively.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: meridianBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
      hideBuff: true,
    },
    {
      kind: 'buffSelf',
      buff: linkedMeridians,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
