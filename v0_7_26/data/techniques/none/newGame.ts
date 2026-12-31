import qipunchIcon from '../../../assets/techniques/none/qipunch.png';
import qiblockIcon from '../../../assets/techniques/none/qiblock.png';
import qiRecoveryIcon from '../../../assets/techniques/none/qiRecovery.png';
import qiFocusIcon from '../../../assets/techniques/none/qiFocus.png';
import qiHardeningIcon from '../../../assets/techniques/none/qiHardening.png';
import { Technique } from '../../../types/technique';

export const qiPunch: Technique = {
  name: 'Qi Punch',
  icon: qipunchIcon,
  type: 'none',
  noneType: 'Qi',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
  ],
};

export const qiBlock: Technique = {
  name: 'Qi Block',
  icon: qiblockIcon,
  type: 'none',
  noneType: 'Qi',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.4,
        stat: 'power',
      },
    },
  ],
};

export const qiRecovery: Technique = {
  name: 'Qi Recovery',
  icon: qiRecoveryIcon,
  type: 'none',
  noneType: 'Qi',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.25,
        stat: 'power',
      },
    },
  ],
};

export const qiFocus: Technique = {
  name: 'Qi Focus',
  icon: qiFocusIcon,
  type: 'none',
  noneType: 'Qi',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Qi Focus',
        icon: qiFocusIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.15,
            stat: 'power',
          },
        },
        stacks: 1,
        tooltip: 'At the end of each round lose a stack.',
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const qiHardening: Technique = {
  name: 'Qi Hardening',
  icon: qiHardeningIcon,
  type: 'none',
  noneType: 'Qi',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Qi Hardening',
        icon: qiHardeningIcon,
        canStack: true,
        stats: {
          protection: {
            value: 10,
            stat: undefined,
          },
          barrierMitigation: {
            value: 5,
            stat: undefined,
          },
        },
        stacks: 1,
        tooltip: 'At the end of each round lose a stack.',
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const newgameTechniques = [qiPunch, qiBlock, qiRecovery, qiFocus, qiHardening];
