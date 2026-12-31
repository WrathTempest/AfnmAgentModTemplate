import { Destiny } from '../../types/destiny';

const upgradeKey = 'diaoGianChosen';

export const diaoGianChosenI: Destiny = {
  name: 'Diao Gian Chosen I',
  description:
    'Having emerged victorious from the Body Forging tournament of the Diao Gian Festival, you have been blessed with a fraction of her mastery of the Cloud arts.',
  combatStats: {
    cloudBoost: {
      value: 2.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 1,
  },
};

export const diaoGianChosenII: Destiny = {
  name: 'Diao Gian Chosen II',
  description:
    'Having emerged victorious from the Meridian Opening tournament of the Diao Gian Festival, you have been blessed with a fraction of her mastery of the Cloud arts.',
  combatStats: {
    cloudBoost: {
      value: 5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 2,
  },
};

export const diaoGianChosenIII: Destiny = {
  name: 'Diao Gian Chosen III',
  description:
    'Having emerged victorious from the Qi Condensation tournament of the Diao Gian Festival, you have been blessed with a fraction of her mastery of the Cloud arts.',
  combatStats: {
    cloudBoost: {
      value: 7.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 3,
  },
};

export const diaoGianChosenIV: Destiny = {
  name: 'Diao Gian Chosen IV',
  description:
    'Having emerged victorious from the Core Formation tournament of the Diao Gian Festival, you have been blessed with a fraction of her mastery of the Cloud arts.',
  combatStats: {
    cloudBoost: {
      value: 10,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 4,
  },
};

export const diaoGianChosenV: Destiny = {
  name: 'Diao Gian Chosen V',
  description:
    'Having proven yourself against her echo at Pillar Creation in the Progenitor Shrine, you have been blessed with a fraction of her mastery of the Cloud arts.',
  combatStats: {
    cloudBoost: {
      value: 15,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 5,
  },
};

export const diaoGianChosenVI: Destiny = {
  name: 'Diao Gian Chosen VI',
  description:
    'Having proven yourself against her echo at Life Flourishing in the Progenitor Shrine, you have been blessed with a greater fraction of her mastery of the Cloud arts.',
  combatStats: {
    cloudBoost: {
      value: 20,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 6,
  },
};

export const diaoGianChosen = [
  diaoGianChosenI,
  diaoGianChosenII,
  diaoGianChosenIII,
  diaoGianChosenIV,
  diaoGianChosenV,
  diaoGianChosenVI,
];
