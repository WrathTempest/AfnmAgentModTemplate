import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { EnemyEntity } from '../../../types/entity';

import weakenedIcon from '../../../assets/monster/techniques/buff5.png';
import sandVeilIcon from '../../../assets/monster/techniques/block2.png';
import biteIcon from '../../../assets/monster/techniques/attack1.png';

import image from '../../../assets/monster/shashe.png';
import aggressiveImage from '../../../assets/monster/shashe-aggressive.png';
import hitImage from '../../../assets/monster/shashe-hit.png';

import { hardScale } from '../../items/material/scale';
import { thickHide } from '../../items/material/hide';
import { hardBone } from '../../items/material/bone';
import { coreFragment } from '../../items/treasure/coreFragment';
import { gallbladder } from '../../items/material/gallbladder';

const weakenedDefenseDebuff: Buff = {
  name: 'Weakened Defense',
  icon: weakenedIcon,
  canStack: false,
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
    },
  },
  stacks: 1,
};

const constrict: Technique = {
  name: 'Constrict',
  icon: weakenedIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: weakenedDefenseDebuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const sandVeilBuff: Buff = {
  name: 'Sand Veil',
  icon: sandVeilIcon,
  canStack: false,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
    },
  },
  stacks: 1,
};

const sandVeil: Technique = {
  name: 'Sand Veil',
  icon: sandVeilIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: sandVeilBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const bite: Technique = {
  name: 'Bite',
  icon: biteIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

export const shashe: EnemyEntity = {
  name: 'Shashe',
  image: image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'aggressive',
      techniques: [constrict, bite, bite, constrict, bite, bite],
    },
    {
      name: 'defensive',
      techniques: [sandVeil, sandVeil, bite, sandVeil, sandVeil, bite],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'aggressive',
    },
    {
      kind: 'single',
      stance: 'defensive',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: coreFragment,
      chance: 1,
      amount: 3,
    },
    {
      item: thickHide,
      chance: 0.8,
      amount: 2,
    },
    {
      item: hardScale,
      chance: 0.4,
      amount: 5,
    },
    {
      item: hardBone,
      chance: 0.4,
      amount: 3,
    },
    {
      item: gallbladder,
      chance: 0.1,
      amount: 1,
    },
  ],
};

// Visuals: Shashe Realmbreaker, a colossal desert serpent, dust-coated scales, broad crushing coils, long venomous fangs, giant snake, sand serpent, desert constrictor
export const shasheRealmbreaker: EnemyEntity = {
  name: 'Shashe',
  image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  spawnRoar: 'GrowlScreech',
  hideFromCompendium: true,
  stances: [
    {
      name: 'aggressive',
      techniques: [constrict, bite, bite, constrict, bite, bite, constrict, bite],
    },
    {
      name: 'defensive',
      techniques: [sandVeil, sandVeil, bite, sandVeil, sandVeil, bite, sandVeil, bite],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'aggressive' },
    { kind: 'single', stance: 'defensive' },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
