import { TechniqueElement, elementToName, techniqueElements } from '../../../types/element';
import { Blessing } from '../../../types/mysticalRegion';
import { tr } from '../../../util/translation';

import fist from '../../../assets/blessing/fistAttunement.png';
import blossom from '../../../assets/blessing/blossomAttunement.png';
import weapon from '../../../assets/blessing/weaponAttunement.png';
import cloud from '../../../assets/blessing/cloudAttunement.png';
import blood from '../../../assets/blessing/bloodAttunement.png';
import celestial from '../../../assets/blessing/celestialAttunement.png';

import powerIcon from '../../../assets/blessing/violence.png';
import precisionIcon from '../../../assets/blessing/accuracy.png';
import brutalityIcon from '../../../assets/blessing/brutality.png';
import fortressIcon from '../../../assets/blessing/resistance.png';
import aegisIcon from '../../../assets/blessing/burstShield.png';
import mendIcon from '../../../assets/blessing/regeneratingShield.png';
import reflexIcon from '../../../assets/blessing/redoublingArmour.png';
import endurantIcon from '../../../assets/blessing/violentSurge.png';

const icons: Record<TechniqueElement, string> = {
  fist,
  blossom,
  weapon,
  cloud,
  blood,
  celestial,
  none: '',
};

export const attunementBlessings: Blessing[] = techniqueElements
  .filter((e) => e !== 'none')
  .map(
    (e): Blessing => ({
      buff: {
        name: `${elementToName[e]} Attunement`,
        displayName: tr(`${elementToName[e]} Attunement`),
        icon: icons[e],
        canStack: false,
        stats: {
          [`${e}Boost`]: {
            value: 30,
            stat: undefined,
          },
        },
        stacks: 1,
      },
      stacks: 1,
      rarity: 'empowered',
      restriction: 'player',
    }),
  );

/** Fallback pool offered when the main blessing or curse pool is exhausted in a
 *  Soul Shard Delve run. Each entry mirrors a real blessing stat (power, crit
 *  chance, crit multiplier, protection, barrier boost, healing boost, defence,
 *  damage reduction) at a smaller per-stack value, and every pick canStack so
 *  repeated picks aggregate instead of replacing each other. */
export const residualBlessings: Blessing[] = [
  {
    buff: {
      name: 'Vestige of Power',
      displayName: tr('Vestige of Power'),
      icon: powerIcon,
      canStack: true,
      stats: {
        power: {
          value: 0.03,
          stat: 'power',
          scaling: 'stacks',
        },
      },
      stacks: 1,
    },
    stacks: 1,
    rarity: 'empowered',
  },
  {
    buff: {
      name: 'Vestige of Precision',
      displayName: tr('Vestige of Precision'),
      icon: precisionIcon,
      canStack: true,
      stats: {
        critchance: {
          value: 4,
          stat: undefined,
          scaling: 'stacks',
        },
      },
      stacks: 1,
    },
    stacks: 1,
    rarity: 'empowered',
  },
  {
    buff: {
      name: 'Vestige of Brutality',
      displayName: tr('Vestige of Brutality'),
      icon: brutalityIcon,
      canStack: true,
      stats: {
        critmultiplier: {
          value: 15,
          stat: undefined,
          scaling: 'stacks',
        },
      },
      stacks: 1,
    },
    stacks: 1,
    rarity: 'empowered',
  },
  {
    buff: {
      name: 'Vestige of the Mountain',
      displayName: tr('Vestige of the Mountain'),
      icon: fortressIcon,
      canStack: true,
      stats: {
        protection: {
          value: 5,
          stat: undefined,
          scaling: 'stacks',
        },
      },
      stacks: 1,
    },
    stacks: 1,
    rarity: 'empowered',
  },
  {
    buff: {
      name: 'Vestige of the Aegis',
      displayName: tr('Vestige of the Aegis'),
      icon: aegisIcon,
      canStack: true,
      stats: {
        barrierBoost: {
          value: 6,
          stat: undefined,
          scaling: 'stacks',
        },
      },
      stacks: 1,
    },
    stacks: 1,
    rarity: 'empowered',
  },
  {
    buff: {
      name: 'Vestige of Mending',
      displayName: tr('Vestige of Mending'),
      icon: mendIcon,
      canStack: true,
      stats: {
        healingBoost: {
          value: 6,
          stat: undefined,
          scaling: 'stacks',
        },
      },
      stacks: 1,
    },
    stacks: 1,
    rarity: 'empowered',
  },
  {
    buff: {
      name: 'Vestige of Reflex',
      displayName: tr('Vestige of Reflex'),
      icon: reflexIcon,
      canStack: true,
      stats: {
        defense: {
          value: 5,
          stat: undefined,
          scaling: 'stacks',
        },
      },
      stacks: 1,
    },
    stacks: 1,
    rarity: 'empowered',
  },
  {
    buff: {
      name: 'Vestige of Endurance',
      displayName: tr('Vestige of Endurance'),
      icon: endurantIcon,
      canStack: true,
      stats: {
        dr: {
          value: 1.5,
          stat: undefined,
          scaling: 'stacks',
        },
      },
      stacks: 1,
    },
    stacks: 1,
    rarity: 'empowered',
  },
];
