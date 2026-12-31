import { Destiny } from '../../types/destiny';

const upgradeKey = 'meihuaChosen';

export const meihuaChosenI: Destiny = {
  name: 'Meihua Chosen I',
  description:
    'Having emerged victorious from the Body Forging tournament of the Ying Meihua Festival, you have been blessed with a fraction of her mastery of the Fist arts.',
  combatStats: {
    fistBoost: {
      value: 2.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 1,
  },
};

export const meihuaChosenII: Destiny = {
  name: 'Meihua Chosen II',
  description:
    'Having emerged victorious from the Meridian Opening tournament of the Ying Meihua Festival, you have been blessed with a fraction of her mastery of the Fist arts.',
  combatStats: {
    fistBoost: {
      value: 5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 2,
  },
};

export const meihuaChosenIII: Destiny = {
  name: 'Meihua Chosen III',
  description:
    'Having emerged victorious from the Qi Condensation tournament of the Ying Meihua Festival, you have been blessed with a fraction of her mastery of the Fist arts.',
  combatStats: {
    fistBoost: {
      value: 7.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 3,
  },
};

export const meihuaChosenIV: Destiny = {
  name: 'Meihua Chosen IV',
  description:
    'Having emerged victorious from the Core Formation tournament of the Ying Meihua Festival, you have been blessed with a fraction of her mastery of the Fist arts.',
  combatStats: {
    fistBoost: {
      value: 10,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 4,
  },
};

export const meihuaChosenV: Destiny = {
  name: 'Meihua Chosen V',
  description:
    'Having proven yourself against her echo at Pillar Creation in the Progenitor Shrine, you have been blessed with a fraction of her mastery of the Fist arts.',
  combatStats: {
    fistBoost: {
      value: 15,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 5,
  },
};

export const meihuaChosenVI: Destiny = {
  name: 'Meihua Chosen VI',
  description:
    'Having proven yourself against her echo at Life Flourishing in the Progenitor Shrine, you have been blessed with a greater fraction of her mastery of the Fist arts.',
  combatStats: {
    fistBoost: {
      value: 20,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 6,
  },
};

export const meihuaChosen = [
  meihuaChosenI,
  meihuaChosenII,
  meihuaChosenIII,
  meihuaChosenIV,
  meihuaChosenV,
  meihuaChosenVI,
];
