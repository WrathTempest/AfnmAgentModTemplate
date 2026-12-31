import empoweredIcon from '../../../assets/techniques/mastery/empowered.png';
import cuttingIcon from '../../../assets/techniques/mastery/cutting.png';
import armouredIcon from '../../../assets/techniques/mastery/armoured.png';
import shieldedIcon from '../../../assets/techniques/mastery/shielded.png';
import weakenedIcon from '../../../assets/techniques/mastery/weakened.png';
import vulnerableIcon from '../../../assets/techniques/mastery/vulnerable.png';
import { Buff } from '../../../types/buff';
import { createStackingRoundBuffMap } from './createStackingRoundBuffMap';
import { TechniqueMasteryKindMap } from '../../../types/technique';
import { createFullKindMap } from './createFullKindMap';

const powerBuff: Buff = {
  name: 'Building Rage',
  icon: empoweredIcon,
  canStack: true,
  deweight: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: { value: -0.5, stat: undefined },
    },
  ],
  stacks: 1,
};

const critBuff: Buff = {
  name: 'Building Focus',
  icon: cuttingIcon,
  canStack: true,
  deweight: true,
  stats: {
    critchance: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: { value: -0.5, stat: undefined },
    },
  ],
  stacks: 1,
};

const defenseBuff: Buff = {
  name: 'Building Toughness',
  icon: armouredIcon,
  canStack: true,
  deweight: true,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: { value: -0.5, stat: undefined },
    },
  ],
  stacks: 1,
};

const shieldedBuff: Buff = {
  name: 'Building Barrier',
  icon: shieldedIcon,
  canStack: true,
  deweight: true,
  stats: {
    barrierMitigation: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: { value: -0.5, stat: undefined },
    },
  ],
  stacks: 1,
};

const weakenedBuff: Buff = {
  name: 'Building Weakness',
  icon: weakenedIcon,
  canStack: true,
  deweight: true,
  stats: {
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: { value: -0.5, stat: undefined },
    },
  ],
  stacks: 1,
};

const vulnerableBuff: Buff = {
  name: 'Building Vulnerability',
  icon: vulnerableIcon,
  canStack: true,
  deweight: true,
  stats: {
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: { value: -0.5, stat: undefined },
    },
  ],
  stacks: 1,
};

const power = createStackingRoundBuffMap(powerBuff, 'incandescent', {
  mundane: 0,
  qitouched: 0,
  empowered: 1,
  resplendent: 2,
  incandescent: 3,
  transcendent: 4,
});

const crit = createStackingRoundBuffMap(critBuff, 'incandescent', {
  mundane: 0,
  qitouched: 0,
  empowered: 1,
  resplendent: 2,
  incandescent: 3,
  transcendent: 4,
});

const defense = createStackingRoundBuffMap(defenseBuff, 'incandescent', {
  mundane: 0,
  qitouched: 0,
  empowered: 1,
  resplendent: 2,
  incandescent: 3,
  transcendent: 4,
});

const barrierMit = createStackingRoundBuffMap(shieldedBuff, 'incandescent', {
  mundane: 0,
  qitouched: 0,
  empowered: 1,
  resplendent: 2,
  incandescent: 3,
  transcendent: 4,
});

const weakened = createStackingRoundBuffMap(
  weakenedBuff,
  'incandescent',
  {
    mundane: 0,
    qitouched: 0,
    empowered: 1,
    resplendent: 2,
    incandescent: 3,
    transcendent: 4,
  },
  'buffTarget',
);

const vulnerable = createStackingRoundBuffMap(
  vulnerableBuff,
  'incandescent',
  {
    mundane: 0,
    qitouched: 0,
    empowered: 1,
    resplendent: 2,
    incandescent: 3,
    transcendent: 4,
  },
  'buffTarget',
);

const masteryMap = { power, crit, defense, weakened, vulnerable, barrierMit };

export const coreFormationMasteryPool: TechniqueMasteryKindMap = createFullKindMap(masteryMap);
