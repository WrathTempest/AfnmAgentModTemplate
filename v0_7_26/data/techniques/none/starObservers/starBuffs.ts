import { Buff, CraftingBuff } from '../../../../types';
import icon from '../../../../assets/techniques/none/cyclicCorruption.png';
import burrowIcon from '../../../../assets/buffs/burrowingContamination.png';
import controlIcon from '../../../../assets/buffs/controlledRevitalize.png';
import culminateIcon from '../../../../assets/buffs/culminatingDestruction.png';
import endlessIcon from '../../../../assets/buffs/endlessExpansePower.png';
import focusIcon from '../../../../assets/buffs/focusedSuppression.png';
import instinctIcon from '../../../../assets/buffs/instinctualDefense.png';
import shareIcon from '../../../../assets/buffs/sharedSuffering.png';
import twistedIcon from '../../../../assets/buffs/twistedEmpowerment.png';
import wildIcon from '../../../../assets/buffs/wildGrowth.png';
import assimilateIcon from '../../../../assets/buffs/slowAssimilation.png';
import unsustainIcon from '../../../../assets/buffs/unsustainableRush.png';
import bestowalIcon from '../../../../assets/buffs/lifeBestowal.png';
import { flag } from '../../../../util/flag';

export const rampagingEnergies: Buff = {
  name: 'Rampaging Energies',
  icon,
  canStack: false,
  stats: {
    weakness: {
      value: 50,
      stat: undefined,
    },
    vulnerability: {
      value: 50,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const instinctualDefense: Buff = {
  name: 'Instinctual Defense',
  icon: instinctIcon,
  canStack: true,
  maxStacks: 20,
  stats: {
    protection: {
      value: 2.5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 50,
        stat: undefined,
      },
    },
  },
  stacks: 1,
};

export const endlessExpansePower: Buff = {
  name: "Endless Expanse's Power",
  icon: endlessIcon,
  canStack: true,
  maxStacks: 20,
  stats: {
    power: {
      value: 0.025,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.5,
        stat: 'power',
        upgradeKey: 'endlessPowerMax',
      },
    },
  },
  stacks: 1,
};

export const twistedEmpowerment: Buff = {
  name: 'Twisted Empowerment',
  icon: twistedIcon,
  canStack: false,
  stats: {
    power: {
      value: 0.3,
      stat: 'power',
      upgradeKey: 'power',
    },
  },
  tooltip:
    'Before each technique gain {barrier.amount} barrier and lose {damageSelf.amount} health as <name>True Damage</name>.<br>Removed at the end of the round.',
  beforeTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.05,
        stat: 'maxbarrier',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'damageSelf',
      damageType: 'true',
      amount: {
        value: 0.03,
        stat: 'maxhp',
        upgradeKey: 'trueDamage',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const burrowingContamination: Buff = {
  name: 'Burrowing Contamination',
  icon: burrowIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 20,
      stat: undefined,
      scaling: 'stacks',
    },
    vulnerability: {
      value: 20,
      stat: undefined,
      scaling: 'stacks',
    },
    maxhp: {
      value: -0.1,
      stat: 'maxhp',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const culminatingDestruction: Buff = {
  name: 'Culminating Destruction',
  icon: culminateIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const wildGrowth: Buff = {
  name: 'Wild Growth',
  icon: wildIcon,
  canStack: false,
  stats: {
    protection: {
      value: 25,
      stat: undefined,
      upgradeKey: 'growthProtection',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const focusedSuppression: Buff = {
  name: 'Focused Suppression',
  icon: focusIcon,
  canStack: false,
  stats: {
    dr: {
      value: 10,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const beserkSuffering: Buff = {
  name: 'Berserk Suffering',
  icon: shareIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip: `Before each technique deal {damage.amount} damage and take {damageSelf.amount} damage.<br>Removed at the end of the round.`,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.01,
        stat: 'maxhp',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.03,
        stat: 'maxhp',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const controlledRevitalize: Buff = {
  name: 'Controlled Revitalize',
  icon: controlIcon,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.2,
        stat: 'maxhp',
        upgradeKey: `maxHpHeal`,
      },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const slowAssimilation: Buff = {
  name: 'Slow Assimilation',
  icon: assimilateIcon,
  canStack: false,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.005,
        stat: 'maxhp',
        upgradeKey: 'assimilateHeal',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const lifeBestowal: Buff = {
  name: 'Life Bestowal',
  icon: bestowalIcon,
  canStack: true,
  stats: {
    maxhp: {
      value: 0.05,
      stat: 'maxhp',
      scaling: 'stacks',
      max: {
        value: 0.5,
        stat: 'maxhp',
        upgradeKey: 'lifeMaxHp',
      },
    },
  },
  stacks: 1,
};

export const unsustainableRush: Buff = {
  name: 'Unsustainable Rush',
  icon: unsustainIcon,
  canStack: false,
  stats: {
    power: {
      value: 0.5,
      stat: 'power',
      upgradeKey: 'rushPower',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const cyclicCorruption: Buff = {
  name: 'Cyclic Corruption',
  icon: icon,
  canStack: true,
  tooltip: `Every <num>4</num> rounds, gain {roundStart.buffSelf.buff} and disable <name>Cyclic Corruption's</name> <num>power</num> buff until the end of the round.`,
  stats: {
    power: {
      value: 0.25,
      stat: 'power',
      eqn: `${flag('Cyclic Corruption')} < 4`,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      condition: {
        buff: 'self',
        kind: 'buff',
        mode: 'less',
        count: 4,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        buff: 'self',
        kind: 'buff',
        mode: 'equal',
        count: 4,
      },
      amount: {
        value: -3,
        stat: undefined,
      },
    },
  ],
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: rampagingEnergies,
      condition: {
        buff: 'self',
        kind: 'buff',
        mode: 'equal',
        count: 4,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const firmamentsTaint: CraftingBuff = {
  name: "Outer World's Invasion",
  icon,
  canStack: true,
  maxStacks: 3,
  tooltip: `
  On any action, activate effects based on the current stage:<br/>
  <name>1st Stage</name>: Lose {stability.amount} Stability.<br/>
  <name>2nd Stage</name>: Restore {pool.amount} Qi Pool.<br/>
  <name>3rd Stage</name>: Cleanse {changeToxicity.amount} Toxicity.<br/>
  Fusion actions <num>advance</num> the stage.<br/>
  Refine actions <num>reduce</num> the stage.`,
  stats: {},
  effects: [
    {
      kind: 'stability',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 1,
        mode: 'equal',
      },
      amount: {
        value: -2,
        stat: undefined,
        upgradeKey: `stab`,
      },
    },
    {
      kind: 'pool',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 2,
        mode: 'equal',
      },
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: `recPool`,
      },
    },
    {
      kind: 'changeToxicity',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 3,
        mode: 'equal',
      },
      amount: {
        value: 10,
        stat: undefined,
        upgradeKey: `recTox`,
      },
    },
  ],
  onFusion: [
    {
      kind: 'addStack',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'less',
        count: 3,
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRefine: [
    {
      kind: 'addStack',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'more',
        count: 1,
      },
      stacks: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  displayLocation: 'avatar',
};
