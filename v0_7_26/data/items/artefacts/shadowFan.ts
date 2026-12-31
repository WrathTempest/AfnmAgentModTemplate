import { shadowVfx } from '../../vfx/techniques/shadow';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import icon from '../../../assets/item/artefact/shadowFan.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon15.png';
import { Buff } from '../../../types/buff';
import { shadowSickness } from '../../mine/shadowSickness';

const corrosion: Buff = {
  name: 'Shadow Corrosion',
  icon: attackIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 100,
        stat: undefined,
      },
    },
  },
  stacks: 1,
};

const shadowSurge: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If you have at least <num>1</num> stack of <name>Shadow Sickness</name>, then inflict {buffTarget.amount} of {buffTarget.buff} and deal {damage.amount} damage.',
  effects: [
    {
      kind: 'buffTarget',
      buff: corrosion,
      condition: {
        kind: 'buff',
        buff: shadowSickness,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: shadowSickness,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.5,
        stat: 'artefactpower',
      },
    },
  ],
};

const shadowSurgePlus: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If you have at least <num>1</num> stack of <name>Shadow Sickness</name>, then inflict {buffTarget.amount} of {buffTarget.buff} and deal {damage.amount} damage.',
  effects: [
    {
      kind: 'buffTarget',
      condition: {
        kind: 'buff',
        buff: shadowSickness,
        count: 1,
        mode: 'more',
      },
      buff: corrosion,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: shadowSickness,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.7,
        stat: 'artefactpower',
      },
    },
  ],
};

export const shadowFan: ArtefactItem = {
  vfx: [shadowVfx],
  kind: 'artefact',
  techniques: [shadowSurge, shadowSurge, shadowSurge, shadowSurge, shadowSurge],
  name: 'Shadow Fan',
  description:
    'This fan, crafted from the shadow-touched materials of the Yinying Mine, has the power to control those same shadows. If present, it can utilize them to blast over the target, an effect that few can withstand for long.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const shadowFanPlus: ArtefactItem = {
  vfx: [shadowVfx],
  kind: 'artefact',
  techniques: [shadowSurgePlus, shadowSurgePlus, shadowSurgePlus, shadowSurgePlus, shadowSurgePlus],
  name: 'Shadow Fan+',
  description:
    'This fan, crafted from the shadow-touched materials of the Yinying Mine, has the power to control those same shadows. If present, it can utilize them to blast over the target, an effect that few can withstand for long.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const shadowFans = [shadowFan, shadowFanPlus];
