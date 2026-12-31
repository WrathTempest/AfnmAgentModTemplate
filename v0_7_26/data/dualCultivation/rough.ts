import {
  createExcitementUpgradeMap,
  createHarmonyUpgradeMap,
  createRhythmUpgradeMap,
  createSatisfactionUpgradeMap,
} from './mastery/createUpgradeMap';
import { IntimateTechnique } from '../../types/dualCultivation';

import stingingSlapIcon from '../../assets/dualCultivation/stingingSlap.png';
import pinchAndTwistIcon from '../../assets/dualCultivation/pinchAndTwist.png';
import restrainedSurrenderIcon from '../../assets/dualCultivation/restrainedSurrender.png';
import forcefulThrustsIcon from '../../assets/dualCultivation/forcefulThrusts.png';
import { dualCultivationSuccess } from '../flags/dualCultivationFlags';

export const stingingSlap: IntimateTechnique = {
  name: 'Stinging Slap',
  condition: dualCultivationSuccess + ' >= 3',
  type: 'rough',
  icon: stingingSlapIcon,
  energyCost: 6,
  upgradeMasteries: { excitement: createExcitementUpgradeMap() },
  effects: [
    {
      kind: 'excitement',
      upgradeKey: 'excitement',
      amount: 5,
    },
    {
      kind: 'pain',
      amount: 1,
    },
  ],
};

export const pinchAndTwist: IntimateTechnique = {
  name: 'Pinch and Twist',
  condition: '1',
  type: 'rough',
  icon: pinchAndTwistIcon,
  energyCost: 12,
  upgradeMasteries: {
    satisfaction: createSatisfactionUpgradeMap(),
    excitement: createExcitementUpgradeMap(),
  },
  effects: [
    {
      kind: 'satisfaction',
      upgradeKey: 'satisfaction',
      amount: 15,
    },
    {
      kind: 'excitement',
      upgradeKey: 'excitement',
      amount: 3,
    },
    {
      kind: 'pain',
      amount: 1,
    },
  ],
};

export const forcefulThrusts: IntimateTechnique = {
  name: 'Forceful Thrusts',
  condition: '1',
  type: 'rough',
  icon: forcefulThrustsIcon,
  energyCost: 12,
  upgradeMasteries: {
    satisfaction: createSatisfactionUpgradeMap(),
    rhythm: createRhythmUpgradeMap(),
  },
  effects: [
    {
      kind: 'satisfaction',
      upgradeKey: 'satisfaction',
      amount: 10,
    },
    {
      kind: 'rhythm',
      upgradeKey: 'rhythm',
      amount: 3,
    },
    {
      kind: 'pain',
      amount: 2,
    },
  ],
};

export const restrainedSurrender: IntimateTechnique = {
  name: 'Restrained Surrender',
  condition: dualCultivationSuccess + ' >= 6',
  type: 'rough',
  icon: restrainedSurrenderIcon,
  energyCost: 7,
  upgradeMasteries: { harmony: createHarmonyUpgradeMap() },
  effects: [
    {
      kind: 'harmony',
      upgradeKey: 'harmony',
      amount: 4,
    },
    {
      kind: 'pain',
      amount: 1,
    },
  ],
};

export const roughTechniques = [stingingSlap, pinchAndTwist, forcefulThrusts, restrainedSurrender];
