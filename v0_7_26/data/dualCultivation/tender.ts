import {
  createExcitementUpgradeMap,
  createHarmonyUpgradeMap,
  createRhythmUpgradeMap,
  createSatisfactionUpgradeMap,
} from './mastery/createUpgradeMap';
import { IntimateTechnique } from '../../types/dualCultivation';

import soothingKissesIcon from '../../assets/dualCultivation/soothingKisses.png';
import teasingWhispersIcon from '../../assets/dualCultivation/teasingWhispers.png';
import becomeAsOneIcon from '../../assets/dualCultivation/becomeAsOne.png';
import moveTogetherIcon from '../../assets/dualCultivation/moveTogether.png';
import { dualCultivationSuccess } from '../flags/dualCultivationFlags';

export const soothingKisses: IntimateTechnique = {
  name: 'Soothing Kisses',
  condition: '1',
  type: 'tender',
  icon: soothingKissesIcon,
  energyCost: 18,
  upgradeMasteries: {
    satisfaction: createSatisfactionUpgradeMap(),
    excitement: createExcitementUpgradeMap(),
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
      amount: 3,
    },
    {
      kind: 'pain',
      amount: -1,
    },
  ],
};

export const becomeAsOne: IntimateTechnique = {
  name: 'Become as One',
  condition: dualCultivationSuccess + ' >= 4',
  type: 'tender',
  icon: becomeAsOneIcon,
  energyCost: 25,
  upgradeMasteries: {
    satisfaction: createSatisfactionUpgradeMap(),
    rhythm: createRhythmUpgradeMap(),
  },
  effects: [
    {
      kind: 'satisfaction',
      upgradeKey: 'satisfaction',
      amount: 20,
    },
    {
      kind: 'rhythm',
      upgradeKey: 'rhythm',
      amount: 1,
    },
  ],
};

export const teasingWhispers: IntimateTechnique = {
  name: 'Teasing Whispers',
  condition: dualCultivationSuccess + ' >= 1',
  type: 'tender',
  icon: teasingWhispersIcon,
  energyCost: 12,
  upgradeMasteries: {
    harmony: createHarmonyUpgradeMap(),
    excitement: createExcitementUpgradeMap(),
  },
  effects: [
    {
      kind: 'harmony',
      upgradeKey: 'harmony',
      amount: 1,
    },
    {
      kind: 'excitement',
      upgradeKey: 'excitement',
      amount: 4,
    },
  ],
};

export const moveTogether: IntimateTechnique = {
  name: 'Move Together',
  condition: '1',
  type: 'tender',
  icon: moveTogetherIcon,
  energyCost: 18,
  upgradeMasteries: {
    satisfaction: createSatisfactionUpgradeMap(),
    rhythm: createRhythmUpgradeMap(),
  },
  effects: [
    {
      kind: 'satisfaction',
      upgradeKey: 'satisfaction',
      amount: 15,
    },
    {
      kind: 'rhythm',
      upgradeKey: 'rhythm',
      amount: 3,
    },
  ],
};

export const tenderTechniques = [soothingKisses, becomeAsOne, teasingWhispers, moveTogether];
