import { Destiny } from '../../types/destiny';

const upgradeKey = 'tiangChosen';

export const tiangChosenI: Destiny = {
  name: 'Tiang Chosen I',
  description:
    'Having emerged victorious from the Body Forging tournament of the Dong Tiang Festival, you have been blessed with a fraction of his mastery of the Blossom arts.',
  combatStats: {
    blossomBoost: {
      value: 2.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 1,
  },
};

export const tiangChosenII: Destiny = {
  name: 'Tiang Chosen II',
  description:
    'Having emerged victorious from the Meridian Opening tournament of the Dong Tiang Festival, you have been blessed with a fraction of his mastery of the Blossom arts.',
  combatStats: {
    blossomBoost: {
      value: 5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 2,
  },
};

export const tiangChosenIII: Destiny = {
  name: 'Tiang Chosen III',
  description:
    'Having emerged victorious from the Qi Condensation tournament of the Dong Tiang Festival, you have been blessed with a fraction of his mastery of the Blossom arts.',
  combatStats: {
    blossomBoost: {
      value: 7.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 3,
  },
};

export const tiangChosenIV: Destiny = {
  name: 'Tiang Chosen IV',
  description:
    'Having emerged victorious from the Core Formation tournament of the Dong Tiang Festival, you have been blessed with a fraction of his mastery of the Blossom arts.',
  combatStats: {
    blossomBoost: {
      value: 10,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 4,
  },
};

export const tiangChosenV: Destiny = {
  name: 'Tiang Chosen V',
  description:
    'Having proven yourself against his echo at Pillar Creation in the Progenitor Shrine, you have been blessed with a fraction of his mastery of the Blossom arts.',
  combatStats: {
    blossomBoost: {
      value: 15,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 5,
  },
};

export const tiangChosenVI: Destiny = {
  name: 'Tiang Chosen VI',
  description:
    'Having proven yourself against his echo at Life Flourishing in the Progenitor Shrine, you have been blessed with a greater fraction of his mastery of the Blossom arts.',
  combatStats: {
    blossomBoost: {
      value: 20,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 6,
  },
};

export const tiangChosen = [
  tiangChosenI,
  tiangChosenII,
  tiangChosenIII,
  tiangChosenIV,
  tiangChosenV,
  tiangChosenVI,
];
