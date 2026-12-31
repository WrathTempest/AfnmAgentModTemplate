import { TalismanItem } from '../../../types';
import { cyclicCorruption } from '../../techniques/none/starObservers/starBuffs';
import recluseIcon from '../../../assets/blessing/burstShield.png';
import instinctIcon from '../../../assets/blessing/regeneratingShield.png';
import rageIcon from '../../../assets/item/artefact/techniques/icon9.png';
import icon from '../../../assets/item/talisman/stellarInfiltration.png';

export const firmamentsCycle: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: cyclicCorruption,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Stellar Infiltration',
  description:
    'Utilizing the remnant energies found within the fragments of star touched spirit beasts, this talisman channels the energies from beyond in a mostly autonomous cycle. This cycle imparts a higher tier of energies on users, which can be utilized with other equipment forged in a similar manner, unleashing effects that have shocking results.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const firmamentsCycleIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: cyclicCorruption,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: {
        name: 'Instinctual Defense',
        icon: instinctIcon,
        canStack: true,
        stats: {
          protection: {
            value: 10,
            stat: undefined,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Stellar Infiltration (III)',
  description:
    'Utilizing the remnant energies found within the fragments of star touched spirit beasts, this talisman channels the energies from beyond in a mostly autonomous cycle. This cycle imparts a higher tier of energies on users, which can be utilized with other equipment forged in a similar manner, unleashing effects that have shocking results.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const firmamentsCycleIV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: cyclicCorruption,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: {
        name: "Heaven's Rage",
        icon: rageIcon,
        canStack: true,
        stats: {
          maxhp: {
            value: 0.1,
            stat: 'maxhp',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Stellar Infiltration (IV)',
  description:
    'Utilizing the remnant energies found within the fragments of star touched spirit beasts, this talisman channels the energies from beyond in a mostly autonomous cycle. This cycle imparts a higher tier of energies on users, which can be utilized with other equipment forged in a similar manner, unleashing effects that have shocking results.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const firmamentsCycleV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: cyclicCorruption,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: {
        name: 'Cosmic Recluse',
        icon: recluseIcon,
        canStack: true,
        stats: {
          maxbarrier: {
            value: 0.1,
            stat: 'maxbarrier',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Stellar Infiltration (V)',
  description:
    'Utilizing the remnant energies found within the fragments of star touched spirit beasts, this talisman channels the energies from beyond in a mostly autonomous cycle. This cycle imparts a higher tier of energies on users, which can be utilized with other equipment forged in a similar manner, unleashing effects that have shocking results.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const firmamentsCycles = [
  firmamentsCycle,
  firmamentsCycleIII,
  firmamentsCycleIV,
  firmamentsCycleV,
];
