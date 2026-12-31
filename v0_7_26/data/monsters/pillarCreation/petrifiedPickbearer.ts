import { Buff, EnemyEntity, Technique } from '../../../types';
import { marbledBone } from '../../items/material/bone';
import { marbledHide } from '../../items/material/hide';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/PetrifiedPickbearer.png';
import offensiveImage from '../../../assets/monster/PetrifiedPickbearer-offensive.png';
import hitImage from '../../../assets/monster/PetrifiedPickbearer-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import pickaxeSwingIcon from '../../../assets/monster/techniques/attack4.png';
import haulingStepIcon from '../../../assets/monster/techniques/block2.png';
import cavingStrikeIcon from '../../../assets/monster/techniques/attackBig3.png';
import { jadeSporeling } from '../../items/material/jadeSpore';

const cavingMomentum: Buff = {
  name: 'Caving Momentum',
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 1,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

const pickaxeSwing: Technique = {
  name: 'Pickaxe Swing',
  icon: pickaxeSwingIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: cavingMomentum,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const haulingStep: Technique = {
  name: 'Hauling Step',
  icon: haulingStepIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
  ],
};

const cavingStrike: Technique = {
  name: 'Caving Strike',
  icon: cavingStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: cavingMomentum.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: cavingMomentum,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cavingMomentum.name,
      },
    },
  ],
};

// Visuals: Petrified Pickbearer, a jade-encrusted miner's corpse, every limb sheathed in mineral plates, heavy ore-pick gripped in both hands, jade golem, mineral miner, crystal corpse
export const petrifiedPickbearer: EnemyEntity = {
  name: 'Petrified Pickbearer',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'mediumhard',
  battleLength: 'long',
  stances: [
    {
      name: 'mine',
      techniques: [
        pickaxeSwing,
        pickaxeSwing,
        haulingStep,
        pickaxeSwing,
        pickaxeSwing,
        haulingStep,
        pickaxeSwing,
      ],
    },
    {
      name: 'cave',
      techniques: [
        pickaxeSwing,
        pickaxeSwing,
        haulingStep,
        pickaxeSwing,
        pickaxeSwing,
        pickaxeSwing,
        cavingStrike,
      ],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'mine',
    },
    {
      kind: 'single',
      stance: 'cave',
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
      item: marbledBone,
      amount: 1,
      chance: 0.5,
    },
    {
      item: marbledHide,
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
