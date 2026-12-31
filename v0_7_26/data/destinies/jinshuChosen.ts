import { Destiny } from '../../types/destiny';

const upgradeKey = 'jinshuChosen';

export const jinshuChosenI: Destiny = {
  name: 'Jinshu Chosen I',
  description:
    'Having emerged victorious from the Body Forging tournament of the Te Jinshu Festival, you have been blessed with a fraction of his mastery of the Weapon arts.',
  combatStats: {
    weaponBoost: {
      value: 2.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 1,
  },
};

export const jinshuChosenII: Destiny = {
  name: 'Jinshu Chosen II',
  description:
    'Having emerged victorious from the Meridian Opening tournament of the Te Jinshu Festival, you have been blessed with a fraction of his mastery of the Weapon arts.',
  combatStats: {
    weaponBoost: {
      value: 5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 2,
  },
};

export const jinshuChosenIII: Destiny = {
  name: 'Jinshu Chosen III',
  description:
    'Having emerged victorious from the Qi Condensation tournament of the Te Jinshu Festival, you have been blessed with a fraction of his mastery of the Weapon arts.',
  combatStats: {
    weaponBoost: {
      value: 7.5,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 3,
  },
};

export const jinshuChosenIV: Destiny = {
  name: 'Jinshu Chosen IV',
  description:
    'Having emerged victorious from the Core Formation tournament of the Te Jinshu Festival, you have been blessed with a fraction of his mastery of the Weapon arts.',
  combatStats: {
    weaponBoost: {
      value: 10,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 4,
  },
};

export const jinshuChosenV: Destiny = {
  name: 'Jinshu Chosen V',
  description:
    'Having proven yourself against his echo at Pillar Creation in the Progenitor Shrine, you have been blessed with a fraction of his mastery of the Weapon arts.',
  combatStats: {
    weaponBoost: {
      value: 15,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 5,
  },
};

export const jinshuChosenVI: Destiny = {
  name: 'Jinshu Chosen VI',
  description:
    'Having proven yourself against his echo at Life Flourishing in the Progenitor Shrine, you have been blessed with a greater fraction of his mastery of the Weapon arts.',
  combatStats: {
    weaponBoost: {
      value: 20,
      stat: undefined,
    },
  },
  upgradable: {
    key: upgradeKey,
    rank: 6,
  },
};

export const jinshuChosen = [
  jinshuChosenI,
  jinshuChosenII,
  jinshuChosenIII,
  jinshuChosenIV,
  jinshuChosenV,
  jinshuChosenVI,
];
