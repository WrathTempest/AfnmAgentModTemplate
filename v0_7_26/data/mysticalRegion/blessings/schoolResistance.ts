import { Blessing } from '../../../types/mysticalRegion';

import earthResistanceIcon from '../../../assets/blessing/earthResistance.png';
import skyResistanceIcon from '../../../assets/blessing/skyResistance.png';
import warResistanceIcon from '../../../assets/blessing/warResistance.png';
import natureResistanceIcon from '../../../assets/blessing/natureResistance.png';

export const earthResistanceBlessing: Blessing = {
  buff: {
    name: 'Resistance of Earth',
    icon: earthResistanceIcon,
    canStack: false,
    stats: {
      bloodResistance: {
        value: 30,
        stat: undefined,
      },
      blossomResistance: {
        value: 30,
        stat: undefined,
      },
      fistResistance: {
        value: 30,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'enemy',
};

export const skyResistanceBlessing: Blessing = {
  buff: {
    name: 'Resistance of Sky',
    icon: skyResistanceIcon,
    canStack: false,
    stats: {
      cloudResistance: {
        value: 30,
        stat: undefined,
      },
      weaponResistance: {
        value: 30,
        stat: undefined,
      },
      celestialResistance: {
        value: 30,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'enemy',
};

export const warResistanceBlessing: Blessing = {
  buff: {
    name: 'Resistance of War',
    icon: warResistanceIcon,
    canStack: false,
    stats: {
      fistResistance: {
        value: 30,
        stat: undefined,
      },
      weaponResistance: {
        value: 30,
        stat: undefined,
      },
      bloodResistance: {
        value: 30,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'enemy',
};

export const natureResistanceBlessing: Blessing = {
  buff: {
    name: 'Resistance of Nature',
    icon: natureResistanceIcon,
    canStack: false,
    stats: {
      cloudResistance: {
        value: 30,
        stat: undefined,
      },
      blossomResistance: {
        value: 30,
        stat: undefined,
      },
      celestialResistance: {
        value: 30,
        stat: undefined,
      },
    },
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction: 'enemy',
};

export const schoolResistances: Blessing[] = [
  earthResistanceBlessing,
  skyResistanceBlessing,
  warResistanceBlessing,
  natureResistanceBlessing,
];
