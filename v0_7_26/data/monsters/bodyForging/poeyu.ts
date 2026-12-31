import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/poeyu.png';
import offensiveImage from '../../../assets/monster/poeyu-offensive.png';
import hitImage from '../../../assets/monster/poeyu-hit.png';
import { Technique } from '../../../types/technique';

import pounceImage from '../../../assets/monster/techniques/attack3.png';
import tearImage from '../../../assets/monster/techniques/attackBig3.png';
import tenseImage from '../../../assets/monster/techniques/block2.png';
import { Buff } from '../../../types/buff';
import { smallClaw } from '../../items/material/claw';
import { smallScale } from '../../items/material/scale';
import { poeyuTailShell } from '../../items/treasure/poeyuTailShell';

const tense: Technique = {
  name: 'Tense',
  icon: tenseImage,
  type: 'none',
  tooltip: 'Prepare to pounce.',
  effects: [],
};

const bitten: Buff = {
  name: 'Bitten',
  icon: pounceImage,
  canStack: true,
  stats: {
    vulnerability: {
      value: 30,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const pounce: Technique = {
  name: 'Pounce',
  icon: pounceImage,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: bitten,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const tearOff: Technique = {
  name: 'Tear Off',
  icon: tearImage,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
  ],
};

export const poeyu: EnemyEntity = {
  name: 'Poeyu',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlFrog',
  stances: [
    {
      name: 'attack',
      techniques: [tense, pounce, tearOff],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: poeyuTailShell,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.6,
      amount: 1,
    },
    {
      item: smallClaw,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const poeyuRealmbreaker: EnemyEntity = {
  name: 'Poeyu',
  image: image,
  imageScale: 1.2,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlFrog',
  stances: [
    {
      name: 'attack',
      techniques: [tense, pounce, tearOff, tearOff, tearOff],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};
