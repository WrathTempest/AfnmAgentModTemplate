import { Destiny } from '../../types/destiny';

const upgradeKey = 'ruGongChosen';

export const ruGongChosenI: Destiny = {
  name: 'Ru Gong Chosen I',
  description:
    'Having emerged victorious from the Body Forging tournament of the Ru Gong Festival, you have been blessed with a fraction of his mastery of the Blood arts.',
  combatStats: {
    bloodBoost: {
      value: 2.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 1,
  },
};

export const ruGongChosenII: Destiny = {
  name: 'Ru Gong Chosen II',
  description:
    'Having emerged victorious from the Meridian Opening tournament of the Ru Gong Festival, you have been blessed with a fraction of his mastery of the Blood arts.',
  combatStats: {
    bloodBoost: {
      value: 5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 2,
  },
};

export const ruGongChosenIII: Destiny = {
  name: 'Ru Gong Chosen III',
  description:
    'Having emerged victorious from the Qi Condensation tournament of the Ru Gong Festival, you have been blessed with a fraction of his mastery of the Blood arts.',
  combatStats: {
    bloodBoost: {
      value: 7.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 3,
  },
};

export const ruGongChosenIV: Destiny = {
  name: 'Ru Gong Chosen IV',
  description:
    'Having emerged victorious from the Core Formation tournament of the Ru Gong Festival, you have been blessed with a fraction of his mastery of the Blood arts.',
  combatStats: {
    bloodBoost: {
      value: 10,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 4,
  },
};

export const ruGongChosenV: Destiny = {
  name: 'Ru Gong Chosen V',
  description:
    'Having proven yourself against his echo at Pillar Creation in the Progenitor Shrine, you have been blessed with a fraction of his mastery of the Blood arts.',
  combatStats: {
    bloodBoost: {
      value: 15,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 5,
  },
};

export const ruGongChosenVI: Destiny = {
  name: 'Ru Gong Chosen VI',
  description:
    'Having proven yourself against his echo at Life Flourishing in the Progenitor Shrine, you have been blessed with a greater fraction of his mastery of the Blood arts.',
  combatStats: {
    bloodBoost: {
      value: 20,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 6,
  },
};

export const ruGongChosen = [
  ruGongChosenI,
  ruGongChosenII,
  ruGongChosenIII,
  ruGongChosenIV,
  ruGongChosenV,
  ruGongChosenVI,
];
