import type { Buff, EnemyEntity, Technique } from '../../../types';
import chargeIcon from '../../../assets/monster/techniques/buff3.png';
import dischargeIcon from '../../../assets/monster/techniques/attackBig3.png';
import recoverIcon from '../../../assets/monster/techniques/block2.png';
import currentImage from '../../../assets/monster/towerJadeCurrent.png';
import { jadeStrike } from './lowerJadeGuardian';
import towerJadeCurrentOffensiveImageAsset from '../../../assets/monster/towerJadeCurrent-offensive.png';
import towerJadeCurrentHitImageAsset from '../../../assets/monster/towerJadeCurrent-hit.png';

export const gatheredPulse: Buff = {
  name: 'Gathered Pulse',
  icon: chargeIcon,
  canStack: true,
  stacks: 1,
  stats: { power: { value: 0.05, stat: 'power', scaling: 'stacks' } },
};

export const spentPulse: Buff = {
  name: 'Spent Pulse',
  icon: recoverIcon,
  canStack: false,
  stacks: 1,
  stats: { vulnerability: { value: 50, stat: undefined } },
};

export const gatherPulse: Technique = {
  name: 'Gather the Rising Current',
  icon: chargeIcon,
  type: 'none',
  effects: [
    { kind: 'barrier', amount: { value: 3, stat: 'power' } },
    { kind: 'buffSelf', buff: gatheredPulse, amount: { value: 1, stat: undefined } },
  ],
};

export const releasePulse: Technique = {
  name: 'Discharge the Gathered Current',
  icon: dischargeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.9, stat: 'power', scaling: gatheredPulse.name } },
    {
      kind: 'consumeSelf',
      buff: gatheredPulse,
      amount: { value: 1, stat: undefined, scaling: gatheredPulse.name },
    },
    { kind: 'buffSelf', buff: spentPulse, amount: { value: 1, stat: undefined } },
  ],
};

export const recoverPulse: Technique = {
  name: 'Close the Exposed Seam',
  icon: recoverIcon,
  type: 'none',
  effects: [
    { kind: 'consumeSelf', buff: spentPulse, amount: { value: 1, stat: undefined } },
    { kind: 'barrier', amount: { value: 1.5, stat: 'power' } },
  ],
};

export const risingJadeCurrent: EnemyEntity = {
  name: 'Rising Jade Current',
  image: currentImage,
  hitImage: { image: towerJadeCurrentHitImageAsset },
  offensiveImage: { image: towerJadeCurrentOffensiveImageAsset },
  imageScale: 1.25,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong+',
  statMultipliers: { power: 3 },
  stances: [
    {
      name: 'Gather',
      techniques: [
        gatherPulse,
        jadeStrike,
        gatherPulse,
        jadeStrike,
        gatherPulse,
        jadeStrike,
        jadeStrike,
      ],
    },
    {
      name: 'Discharge',
      techniques: [
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        releasePulse,
      ],
    },
    {
      name: 'Recover',
      techniques: [
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        recoverPulse,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Gather' },
    { kind: 'single', stance: 'Gather' },
    { kind: 'single', stance: 'Discharge' },
    { kind: 'single', stance: 'Recover' },
  ],
  rotationOverrides: [],
  drops: [],
  shardMult: 0,
};
