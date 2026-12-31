import { TechniqueMasteryKindMap } from '../../../types/technique';

import empoweredIcon from '../../../assets/techniques/mastery/empowered.png';
import cuttingIcon from '../../../assets/techniques/mastery/cutting.png';
import armouredIcon from '../../../assets/techniques/mastery/armoured.png';
import shieldedIcon from '../../../assets/techniques/mastery/shielded.png';
import weakenedIcon from '../../../assets/techniques/mastery/weakened.png';
import vulnerableIcon from '../../../assets/techniques/mastery/vulnerable.png';
import { Buff } from '../../../types/buff';
import { createRoundBuffMap } from './createRoundBuffMap';
import { createFullKindMap } from './createFullKindMap';

const powerBuff: Buff = {
  name: 'Vicious',
  icon: empoweredIcon,
  canStack: true,
  deweight: true,
  stats: {
    power: {
      value: 0.2,
      stat: 'power',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const critBuff: Buff = {
  name: 'Precise',
  icon: cuttingIcon,
  canStack: true,
  deweight: true,
  stats: {
    critchance: {
      value: 5,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const defenseBuff: Buff = {
  name: 'Enduring',
  icon: armouredIcon,
  canStack: true,
  deweight: true,
  stats: {
    protection: {
      value: 20,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const shieldedBuff: Buff = {
  name: 'Deflection',
  icon: shieldedIcon,
  canStack: true,
  deweight: true,
  stats: {
    barrierMitigation: {
      value: 5,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const weakenedBuff: Buff = {
  name: 'Frail',
  icon: weakenedIcon,
  canStack: true,
  deweight: true,
  stats: {
    weakness: {
      value: 20,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const vulnerableBuff: Buff = {
  name: 'Exposed',
  icon: vulnerableIcon,
  canStack: true,
  deweight: true,
  stats: {
    vulnerability: {
      value: 20,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const power = createRoundBuffMap(powerBuff, 'qitouched', 5);

const crit = createRoundBuffMap(critBuff, 'empowered', 5);

const defense = createRoundBuffMap(defenseBuff, 'qitouched', 5);

const barrierMit = createRoundBuffMap(shieldedBuff, 'qitouched', 5);

const weakened = createRoundBuffMap(weakenedBuff, 'qitouched', 5, 'buffTarget');

const vulnerable = createRoundBuffMap(vulnerableBuff, 'qitouched', 5, 'buffTarget');

const masteryMap = { power, crit, defense, weakened, vulnerable, barrierMit };

export const qiCondensationMasteryPool: TechniqueMasteryKindMap = createFullKindMap(masteryMap);
