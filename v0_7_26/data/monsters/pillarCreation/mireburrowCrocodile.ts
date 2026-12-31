import { Buff, EnemyEntity, Technique } from '../../../types';
import { marbledClaw } from '../../items/material/claw';
import { marbledHide } from '../../items/material/hide';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/MireburrowCrocodile.png';
import offensiveImage from '../../../assets/monster/MireburrowCrocodile-offensive.png';
import hitImage from '../../../assets/monster/MireburrowCrocodile-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import coilTightIcon from '../../../assets/monster/techniques/buff1.png';
import tailSlapIcon from '../../../assets/monster/techniques/attack1.png';
import snapBiteIcon from '../../../assets/monster/techniques/attackBig.png';
import deathRollIcon from '../../../assets/monster/techniques/attackBig2.png';
import { jadeSporeling } from '../../items/material/jadeSpore';

const coiledForm: Buff = {
  name: 'Coiled Form',
  icon: icon,
  canStack: false,
  stats: {
    dr: {
      value: 80,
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

const coilTight: Technique = {
  name: 'Coil Tight',
  icon: coilTightIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: coiledForm,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const tailSlap: Technique = {
  name: 'Tail Slap',
  icon: tailSlapIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
};

const snapBite: Technique = {
  name: 'Snap Bite',
  icon: snapBiteIcon,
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

const deathRoll: Technique = {
  name: 'Death Roll',
  icon: deathRollIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Mireburrow Crocodile, a long-bodied river reptile, hide a mottled grey-green, jade ridged back, blazing yellow eyes, jade crocodile, crocodile demon, crystal crocodile
export const mireburrowCrocodile: EnemyEntity = {
  name: 'Mireburrow Crocodile',
  image: image,
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: image },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'coil',
      techniques: [coilTight, tailSlap, tailSlap, tailSlap, tailSlap, tailSlap, tailSlap],
    },
    {
      name: 'strike',
      techniques: [snapBite, snapBite, snapBite, deathRoll, snapBite, snapBite, snapBite],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'coil',
    },
    {
      kind: 'single',
      stance: 'strike',
    },
  ],
  rotationOverrides: [],
  spawnRoar: 'GrowlLoud',
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: spiritCoreMap.pillarCreation,
      amount: 1,
      chance: 1,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.5,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.5,
    },
    {
      item: jadeSporeling,
      amount: 1,
      chance: 1,
    },
  ],
};
