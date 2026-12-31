import {
  createExcitementUpgradeMap,
  createHarmonyUpgradeMap,
  createRhythmUpgradeMap,
  createSatisfactionUpgradeMap,
} from './mastery/createUpgradeMap';
import { IntimateTechnique } from '../../types/dualCultivation';

import passionateKissesIcon from '../../assets/dualCultivation/passionateKisses.png';
import intenseMovementIcon from '../../assets/dualCultivation/intenseMovement.png';
import inflameDesireIcon from '../../assets/dualCultivation/inflameDesire.png';
import burningEmbraceIcon from '../../assets/dualCultivation/burningEmbrace.png';
import { dualCultivationSuccess } from '../flags/dualCultivationFlags';

export const inflameDesire: IntimateTechnique = {
  name: 'Inflame Desire',
  condition: '1',
  type: 'passionate',
  icon: inflameDesireIcon,
  energyCost: 6,
  upgradeMasteries: { excitement: createExcitementUpgradeMap() },
  effects: [
    {
      kind: 'excitement',
      upgradeKey: 'excitement',
      amount: 3,
    },
  ],
};

export const passionateKisses: IntimateTechnique = {
  name: 'Passionate Kisses',
  condition: dualCultivationSuccess + ' >= 2',
  type: 'passionate',
  icon: passionateKissesIcon,
  energyCost: 15,
  upgradeMasteries: {
    satisfaction: createSatisfactionUpgradeMap(),
    excitement: createExcitementUpgradeMap(),
    harmony: createHarmonyUpgradeMap(),
  },
  effects: [
    {
      kind: 'satisfaction',
      upgradeKey: 'satisfaction',
      amount: 10,
    },
    {
      kind: 'excitement',
      upgradeKey: 'excitement',
      amount: 2,
    },
    {
      kind: 'harmony',
      upgradeKey: 'harmony',
      amount: 1,
    },
  ],
};

export const intenseMovement: IntimateTechnique = {
  name: 'Intense Movement',
  condition: dualCultivationSuccess + ' >= 5',
  type: 'passionate',
  icon: intenseMovementIcon,
  energyCost: 20,
  upgradeMasteries: { excitement: createExcitementUpgradeMap(), rhythm: createRhythmUpgradeMap() },
  effects: [
    {
      kind: 'excitement',
      upgradeKey: 'excitement',
      amount: 2,
    },
    {
      kind: 'rhythm',
      upgradeKey: 'rhythm',
      amount: 4,
    },
  ],
};

export const burningEmbrace: IntimateTechnique = {
  name: 'Burning Embrace',
  condition: '1',
  type: 'passionate',
  icon: burningEmbraceIcon,
  energyCost: 16,
  upgradeMasteries: {
    satisfaction: createSatisfactionUpgradeMap(),
    harmony: createHarmonyUpgradeMap(),
  },
  effects: [
    {
      kind: 'satisfaction',
      upgradeKey: 'satisfaction',
      amount: 10,
    },
    {
      kind: 'harmony',
      upgradeKey: 'harmony',
      amount: 1,
    },
  ],
};

export const passionateTechniques: IntimateTechnique[] = [
  inflameDesire,
  passionateKisses,
  intenseMovement,
  burningEmbrace,
];
