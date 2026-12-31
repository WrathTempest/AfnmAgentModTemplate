import { Destiny } from '../../types/destiny';

const upgradeKey = 'luBuLinChosen';

export const luBuLinChosenI: Destiny = {
  name: 'Lu Bu Lin Chosen I',
  description:
    'Having emerged victorious from the Body Forging tournament of the Lu Bu Lin Festival, you have been blessed with a fraction of his mastery of the Celestial arts.',
  combatStats: {
    celestialBoost: {
      value: 2.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 1,
  },
};

export const luBuLinChosenII: Destiny = {
  name: 'Lu Bu Lin Chosen II',
  description:
    'Having emerged victorious from the Meridian Opening tournament of the Lu Bu Lin Festival, you have been blessed with a fraction of his mastery of the Celestial arts.',
  combatStats: {
    celestialBoost: {
      value: 5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 2,
  },
};

export const luBuLinChosenIII: Destiny = {
  name: 'Lu Bu Lin Chosen III',
  description:
    'Having emerged victorious from the Qi Condensation tournament of the Lu Bu Lin Festival, you have been blessed with a fraction of his mastery of the Celestial arts.',
  combatStats: {
    celestialBoost: {
      value: 7.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 3,
  },
};

export const luBuLinChosenIV: Destiny = {
  name: 'Lu Bu Lin Chosen IV',
  description:
    'Having emerged victorious from the Core Formation tournament of the Lu Bu Lin Festival, you have been blessed with a fraction of his mastery of the Celestial arts.',
  combatStats: {
    celestialBoost: {
      value: 10,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 4,
  },
};

export const luBuLinChosenV: Destiny = {
  name: 'Lu Bu Lin Chosen V',
  description:
    'Having proven yourself against his echo at Pillar Creation in the Progenitor Shrine, you have been blessed with a fraction of his mastery of the Celestial arts.',
  combatStats: {
    celestialBoost: {
      value: 15,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 5,
  },
};

export const luBuLinChosenVI: Destiny = {
  name: 'Lu Bu Lin Chosen VI',
  description:
    'Having proven yourself against his echo at Life Flourishing in the Progenitor Shrine, you have been blessed with a greater fraction of his mastery of the Celestial arts.',
  combatStats: {
    celestialBoost: {
      value: 20,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 6,
  },
};

export const luBuLinChosen = [
  luBuLinChosenI,
  luBuLinChosenII,
  luBuLinChosenIII,
  luBuLinChosenIV,
  luBuLinChosenV,
  luBuLinChosenVI,
];
