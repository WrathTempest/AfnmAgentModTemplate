import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import attackIcon from '../../../assets/monster/techniques/attack1.png';
import attackBigIcon from '../../../assets/monster/techniques/attackBig.png';
import buff2Icon from '../../../assets/monster/techniques/buff2.png';
import buff3Icon from '../../../assets/monster/techniques/buff3.png';
import debuffIcon from '../../../assets/monster/techniques/buff5.png';
import blockIcon from '../../../assets/monster/techniques/block1.png';
import { deadlyFocus } from '../../techniques/fist/deadlyFocus';
import { transcendentFocus } from '../../techniques/fist/transcendentFocus';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/goldfistDestroyer.png';
import defensiveImage from '../../../assets/monster/goldfistDestroyer-defensive.png';
import offensiveImage from '../../../assets/monster/goldfistDestroyer-offensive.png';
import hitImage from '../../../assets/monster/goldfistDestroyer-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { thickHide } from '../../items/material/hide';
import { aureateCore } from '../../items/material/aureateCore';
import { spiritCoreMap } from '../../items/material/spiritCore';

const goldenJab: Technique = {
  name: 'Golden Jab',
  icon: attackIcon,
  type: 'fist',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.5, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: deadlyFocus,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const metallicGuard: Technique = {
  name: 'Metallic Guard',
  icon: blockIcon,
  type: 'fist',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 1, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: deadlyFocus,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const focusedMeditation: Technique = {
  name: 'Focused Meditation',
  icon: buff2Icon,
  type: 'fist',
  effects: [
    {
      kind: 'buffSelf',
      buff: deadlyFocus,
      amount: { value: 4, stat: undefined },
    },
  ],
};

const explosivePunch: Technique = {
  name: 'Explosive Punch',
  icon: attackBigIcon,
  type: 'fist',
  effects: [
    {
      kind: 'damage',
      amount: { value: 3, stat: 'power' },
    },
  ],
};

const shatteringStrike: Technique = {
  name: 'Shattering Strike',
  icon: debuffIcon,
  type: 'fist',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Shattered Defense',
        icon: debuffIcon,
        stats: { vulnerability: { value: 50, stat: undefined } },
        onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
        canStack: false,
        stacks: 1,
      },
      amount: { value: 3, stat: undefined },
    },
  ],
};

const goldTransmutation: Technique = {
  name: 'Gold Transmutation',
  icon: buff3Icon,
  type: 'fist',
  effects: [
    {
      kind: 'mergeSelf',
      source: deadlyFocus,
      sourceStacks: { value: 3, stat: undefined },
      target: transcendentFocus,
      targetStacks: { value: 1, stat: undefined },
    },
  ],
};

const annihilatingFist: Technique = {
  name: 'Annihilating Fist',
  icon: attackBigIcon,
  type: 'fist',
  effects: [
    {
      kind: 'damage',
      amount: { value: 3, stat: 'power' },
    },
    {
      kind: 'consumeSelf',
      buff: transcendentFocus,
      amount: { value: 1, stat: undefined },
    },
  ],
};

export const goldfistDestroyer: EnemyEntity = {
  name: 'Goldfist Destroyer',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  statMultipliers: { hp: 1.5, power: 1.6 },
  stances: [
    {
      name: 'Iron Fist',
      techniques: [
        goldenJab,
        metallicGuard,
        focusedMeditation,
        goldenJab,
        metallicGuard,
        focusedMeditation,
      ],
    },
    {
      name: 'Explosive Barrage',
      techniques: [
        explosivePunch,
        shatteringStrike,
        explosivePunch,
        explosivePunch,
        shatteringStrike,
        explosivePunch,
      ],
    },
    {
      name: "Destroyer's Focus",
      techniques: [
        goldTransmutation,
        annihilatingFist,
        goldenJab,
        metallicGuard,
        explosivePunch,
        shatteringStrike,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Iron Fist' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(deadlyFocus.name)} >= 9`,
      stance: "Destroyer's Focus",
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.3',
      stance: 'Explosive Barrage',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: aureateCore,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: coreFragment,
      chance: 1,
      amount: 6,
    },
    {
      item: thickHide,
      chance: 1,
      amount: 5,
    },
  ],
};
