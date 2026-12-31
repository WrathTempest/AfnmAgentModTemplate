import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/shaoshang.png';
import aggressiveImage from '../../../assets/monster/shaoshang-aggressive.png';
import hitImage from '../../../assets/monster/shaoshang-hit.png';
import { Buff } from '../../../types/buff';

import furyIcon from '../../../assets/monster/techniques/buff8.png';
import boilingIcon from '../../../assets/monster/techniques/buff2.png';
import biteIcon from '../../../assets/monster/techniques/attack1.png';

import { Technique } from '../../../types/technique';
import { shaoshangRoe } from '../../items/treasure/shaoshangRoe';
import { smallScale } from '../../items/material/scale';
import { smallBone } from '../../items/material/bone';
import { shardsII } from '../../items/technique/shard';

import bubblesOverlay from '../../../assets/monster/techniques/bubbles.png';
import fireOverlay from '../../../assets/monster/techniques/fire.png';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { burningBlood } from '../../items/material/burningBlood';

const furnaceFury: Buff = {
  name: 'Furnace Fury',
  icon: furyIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.25,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
  combatImage: {
    position: 'overlay',
    image: fireOverlay,
    baseOpacity: 0.1,
    stacksOpacity: 0.05,
    scroll: {
      direction: 'up',
      duration: 3000,
    },
  },
};

const boiling: Buff = {
  name: 'Boiling',
  icon: boilingIcon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'overlay',
    image: bubblesOverlay,
    baseOpacity: 0.3,
    stacksOpacity: 0.05,
    scroll: {
      direction: 'up',
      duration: 1000,
      stacksSpeedUp: 75,
    },
    baseScale: 0.3,
  },
};

const bite: Technique = {
  name: 'Bite',
  icon: biteIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const stokeFurnace: Technique = {
  name: 'Stoke Furnace',
  icon: furyIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: furnaceFury,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const crankHeat: Technique = {
  name: 'Crank Heat',
  icon: boilingIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: boiling,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const shaoshang: EnemyEntity = {
  name: 'Shaoshang',
  image: image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  spawnRoar: 'GrowlSlow',
  stances: [
    {
      name: 'boil',
      techniques: [stokeFurnace, crankHeat, crankHeat, bite],
    },
    {
      name: 'attack',
      techniques: [bite, bite, bite, bite],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'boil',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: shaoshangRoe,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.meridianOpening,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.7,
      amount: 5,
    },
    {
      item: burningBlood,
      chance: 1,
      amount: 1,
    },
    {
      item: smallBone,
      chance: 0.5,
      amount: 4,
    },
    ...shardsII.map((e) => ({
      item: e,
      chance: 0.4,
      amount: 1,
    })),
  ],
};
