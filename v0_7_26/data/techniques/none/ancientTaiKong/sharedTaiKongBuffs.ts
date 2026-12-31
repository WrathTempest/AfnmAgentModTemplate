import { Buff } from '../../../../types';
import burningIcon from '../../../../assets/techniques/buffs/BurningEssence.png';
import flameInfusionIcon from '../../../../assets/techniques/buffs/flameInfusion.png';
import fuelTheFlameIcon from '../../../../assets/techniques/buffs/FueltheFlame.png';
import mergedFlameIcon from '../../../../assets/techniques/buffs/MergedFlame.png';
import ashMantleIcon from '../../../../assets/techniques/buffs/AshMantle.png';
import brandIcon from '../../../../assets/techniques/buffs/ServiceBrand.png';
import wanderingFlameIcon from '../../../../assets/techniques/buffs/WanderingFlame.png';

export const adjustedBurning: Buff = {
  name: 'Burning Essence',
  icon: burningIcon,
  canStack: true,
  stats: {
    critchance: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 15,
        stat: undefined,
      },
    },
    critmultiplier: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 75,
        stat: undefined,
      },
    },
    barrierBoost: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 15,
        stat: undefined,
      },
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.05,
        stat: 'maxhp',
      },
    },
  ],
  onRoundEffects: [],
  stacks: 1,
};

export const adjustedFuelTheFlame: Buff = {
  name: 'Fuel the Flame',
  icon: fuelTheFlameIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
    },
    vulnerability: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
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

export const adjustedMergedFlame: Buff = {
  name: 'Merged Flame',
  icon: mergedFlameIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.45,
        stat: 'power',
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const adjustedAshMantle: Buff = {
  name: 'Ash Mantle',
  icon: ashMantleIcon,
  canStack: true,
  stats: {
    dr: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 20,
        stat: undefined,
      },
    },
    protection: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 60,
        stat: undefined,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'cleanseToxicity',
      amount: {
        value: -5,
        stat: undefined,
      },
    },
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

export const adjustedBrand: Buff = {
  name: 'Brand',
  icon: brandIcon,
  canStack: true,
  maxStacks: 6,
  stats: {
    weakness: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
    maxhp: {
      value: -0.05,
      stat: 'maxhp',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [],
  stacks: 1,
};

export const adjustedWanderingFlame: Buff = {
  name: 'Wandering Flame',
  icon: wanderingFlameIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'stacks',
        max: {
          value: 5,
          stat: 'power',
        },
      },
    },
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

export const adjustedInfuse: Buff = {
  name: 'Flame Infusion',
  displayName: 'Flame Surge',
  icon: flameInfusionIcon,
  canStack: true,
  stats: {
    damageBoost: {
      value: 15,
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
