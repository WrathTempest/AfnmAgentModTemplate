import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../../types/entity';
import { Technique } from '../../../../types/technique';
import { Buff } from '../../../../types/buff';
import { flag } from '../../../../util/flag';

import image from '../../../../assets/monster/yinyingFury.png';
import offensiveImage from '../../../../assets/monster/yinyingFury-offensive.png';
import hitImage from '../../../../assets/monster/yinyingFury-hit.png';

import furyIcon from '../../../../assets/monster/techniques/buff5.png';
import attackIcon from '../../../../assets/monster/techniques/attack1.png';
import attackbigIcon from '../../../../assets/monster/techniques/attackBig3.png';
import drainIcon from '../../../../assets/monster/techniques/attack3.png';

// LF-tier mob for the Ru Gong shard delve, the aggressive counterpart to the Famished
// Spewer. Where the spewer corrodes and drains slowly, the Ravening Fury whips itself
// into a Shadow Frenzy: a fast self-spending power climb it unloads in a heavy Void
// Burst once it has built enough. Kill it before the burst, or soak it. Distinct rhythm
// from the spewer so a mob room reads differently.
const shadowFrenzy: Buff = {
  name: 'Shadow Frenzy',
  icon: furyIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.06,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const shadowLash: Technique = {
  name: 'Shadow Lash',
  icon: attackIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.1, stat: 'power' } },
    { kind: 'buffSelf', buff: shadowFrenzy, amount: { value: 1, stat: undefined } },
  ],
};

const feedFrenzy: Technique = {
  name: 'Feed the Frenzy',
  icon: drainIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: shadowFrenzy, amount: { value: 2, stat: undefined } },
    { kind: 'damageSelf', amount: { value: 0.15, stat: 'power' } },
  ],
};

const frenziedStrike: Technique = {
  name: 'Frenzied Strike',
  icon: attackIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.5, stat: 'power', scaling: shadowFrenzy.name },
    },
  ],
};

const voidBurst: Technique = {
  name: 'Void Burst',
  icon: attackbigIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.7, stat: 'power', scaling: shadowFrenzy.name },
    },
    { kind: 'consumeSelf', buff: shadowFrenzy, amount: { value: 6, stat: undefined } },
    { kind: 'damageSelf', amount: { value: 0.3, stat: 'power' } },
  ],
};

// Visuals: Ravening Fury, a lean lunging four-limbed shadow predator, body of churning black smoke edged in grey corruption, whip-thin shadow lashes, sunken pale burning eyes, shadow fury, gloom stalker, umbral rage beast
export const raveningFury: EnemyEntity = {
  name: 'Ravening Fury',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.6,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'long',
  spawnRoar: 'GrowlLoud',
  stances: [
    {
      name: 'rouse',
      techniques: [
        shadowLash,
        feedFrenzy,
        shadowLash,
        frenziedStrike,
        feedFrenzy,
        shadowLash,
        frenziedStrike,
        shadowLash,
      ],
    },
    {
      name: 'spill',
      techniques: [
        frenziedStrike,
        shadowLash,
        frenziedStrike,
        voidBurst,
        shadowLash,
        frenziedStrike,
        shadowLash,
        voidBurst,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'rouse' },
    { kind: 'single', stance: 'spill' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(shadowFrenzy.name)} >= 10`,
      stance: 'spill',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
