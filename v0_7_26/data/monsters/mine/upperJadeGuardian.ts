import type { Buff, EnemyEntity, Technique } from '../../../types';
import guardIcon from '../../../assets/monster/techniques/block3.png';
import strikeIcon from '../../../assets/monster/techniques/attack4.png';
import smashIcon from '../../../assets/monster/techniques/attackBig2.png';
import image from '../../../assets/monster/towerJadeGuardian.png';
import rampIcon from '../../../assets/monster/techniques/buffBig.png';
import exposedImage from '../../../assets/monster/towerJadeGuardianExposed.png';
import towerJadeGuardianOffensiveImageAsset from '../../../assets/monster/towerJadeGuardian-offensive.png';
import towerJadeGuardianHitImageAsset from '../../../assets/monster/towerJadeGuardian-hit.png';

const jadeGuard: Buff = {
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

const raiseJadeGuard: Technique = {
  name: 'Raise Splintered Guard',
  icon: guardIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: jadeGuard, amount: { value: 1, stat: undefined } }],
};

const jadeStrike: Technique = {
  name: 'Jade Impact',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.85, stat: 'power' } }],
};

const jadeSmash: Technique = {
  name: 'Crushing Jade Arm',
  icon: smashIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3, stat: 'power' } }],
};

export const exposedCore: Buff = {
  name: 'Unbound Pulse',
  icon: rampIcon,
  canStack: true,
  stacks: 1,
  stats: {
    power: { value: 0.08, stat: 'power', scaling: 'stacks', max: { value: 1.2, stat: 'power' } },
  },
};

const shedJade: Technique = {
  name: 'Shed the Broken Shell',
  icon: rampIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.65, stat: 'power' } },
    { kind: 'buffSelf', buff: exposedCore, amount: { value: 1, stat: undefined } },
  ],
};

export const upperJadeGuardian: EnemyEntity = {
  name: 'Upper Jade Guardian',
  image,
  hitImage: { image: towerJadeGuardianHitImageAsset },
  offensiveImage: {
    image: towerJadeGuardianOffensiveImageAsset,
    scale: 1.0562,
    imageOffset: { x: -4, y: 0 },
  },
  imageScale: 1.6,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'long',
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
  phases: [
    {
      realm: 'pillarCreation',
      realmProgress: 'Late',
      rotationOverrides: [],
      drops: [],
      shardMult: 0,
      name: 'Exposed Jade Guardian',
      image: exposedImage,
      imageScale: 1.6,
      difficulty: 'veryhard+',
      battleLength: 'long',
      statMultipliers: { power: 1.2 },
      stances: [
        {
          name: 'Unbound',
          techniques: [
            shedJade,
            jadeStrike,
            jadeStrike,
            shedJade,
            jadeStrike,
            jadeStrike,
            jadeSmash,
          ],
        },
      ],
      stanceRotation: [{ kind: 'single', stance: 'Unbound' }],
    },
  ],
};
