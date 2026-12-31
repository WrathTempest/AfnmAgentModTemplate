import type { Buff, EnemyEntity, Technique } from '../../../types';
import guardIcon from '../../../assets/monster/techniques/block3.png';
import strikeIcon from '../../../assets/monster/techniques/attack4.png';
import smashIcon from '../../../assets/monster/techniques/attackBig2.png';
import image from '../../../assets/monster/towerJadeGuardian.png';
import towerJadeGuardianOffensiveImageAsset from '../../../assets/monster/towerJadeGuardian-offensive.png';
import towerJadeGuardianHitImageAsset from '../../../assets/monster/towerJadeGuardian-hit.png';

export const jadeGuard: Buff = {
  name: 'Splintered Jade Guard',
  icon: guardIcon,
  canStack: false,
  stacks: 1,
  stats: { dr: { value: 30, stat: undefined } },
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [{ kind: 'damage', amount: { value: 0.18, stat: 'power' } }],
    },
  ],
  onRoundEffects: [{ kind: 'negate' }],
};

export const raiseJadeGuard: Technique = {
  name: 'Raise Splintered Guard',
  icon: guardIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: jadeGuard, amount: { value: 1, stat: undefined } }],
};

export const jadeStrike: Technique = {
  name: 'Jade Impact',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.85, stat: 'power' } }],
};

export const jadeSmash: Technique = {
  name: 'Crushing Jade Arm',
  icon: smashIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3, stat: 'power' } }],
};

export const lowerJadeGuardian: EnemyEntity = {
  name: 'Lower Jade Guardian',
  image,
  hitImage: { image: towerJadeGuardianHitImageAsset, scale: 1.1, imageOffset: { x: -4, y: 12 } },
  offensiveImage: { image: towerJadeGuardianOffensiveImageAsset },
  imageScale: 1.3,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'verylong',
  statMultipliers: { power: 2.7 },
  stances: [
    {
      name: 'Guard',
      techniques: [
        raiseJadeGuard,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeSmash,
      ],
    },
    {
      name: 'Assault',
      techniques: [
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeStrike,
        jadeSmash,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Guard' },
    { kind: 'single', stance: 'Assault' },
  ],
  rotationOverrides: [],
  drops: [],
  shardMult: 0,
};
