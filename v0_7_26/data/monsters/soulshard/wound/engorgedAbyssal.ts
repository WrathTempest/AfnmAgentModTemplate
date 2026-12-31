import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../../types/entity';
import { Technique } from '../../../../types/technique';
import { Buff } from '../../../../types/buff';

import shadowSpitIcon from '../../../../assets/monster/techniques/attack1.png';
import oozeIcon from '../../../../assets/monster/techniques/attack2.png';
import darkPulseIcon from '../../../../assets/monster/techniques/attack3.png';
import engulfIcon from '../../../../assets/monster/techniques/attack4.png';
import essenceIcon from '../../../../assets/monster/techniques/buff9.png';
import eruptionIcon from '../../../../assets/monster/techniques/attackBig3.png';

import image from '../../../../assets/monster/shadowAbyssal.png';
import defensiveImage from '../../../../assets/monster/shadowAbyssal-defensive.png';
import offensiveImage from '../../../../assets/monster/shadowAbyssal-offensive.png';
import hitImage from '../../../../assets/monster/shadowAbyssal-hit.png';

// LF-tier elite for the Ru Gong shard delve. A deeper shadow abyssal that hoards the
// corruption it draws, banking Shadow Essence into its own power and spending the
// corruption it lays on you for a heavy eruption. Cut the essence climb short or brace
// the eruption window.
const abyssalCorruption: Buff = {
  name: 'Abyssal Corruption',
  icon: shadowSpitIcon,
  canStack: true,
  stats: {
    weakness: { value: 3, stat: undefined, scaling: 'stacks', max: { value: 45, stat: undefined } },
    vulnerability: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 80, stat: undefined },
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.12, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const shadowEssence: Buff = {
  name: 'Shadow Essence',
  icon: essenceIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.04,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 0.8, stat: 'power' },
    },
  },
  stacks: 1,
};

const abyssalSpit: Technique = {
  name: 'Abyssal Spit',
  icon: shadowSpitIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.3, stat: 'power' } },
    { kind: 'buffTarget', buff: abyssalCorruption, amount: { value: 1, stat: undefined } },
  ],
};

const abyssalOoze: Technique = {
  name: 'Abyssal Ooze',
  icon: oozeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.8, stat: 'power' } },
    { kind: 'buffTarget', buff: abyssalCorruption, amount: { value: 3, stat: undefined } },
  ],
};

const shadowAbsorption: Technique = {
  name: 'Shadow Absorption',
  icon: darkPulseIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.7, stat: 'power' } },
    {
      kind: 'buffSelf',
      buff: shadowEssence,
      amount: { value: 0.3, stat: undefined, scaling: 'target.' + abyssalCorruption.name },
    },
    { kind: 'consumeTarget', buff: abyssalCorruption, amount: { value: 3, stat: undefined } },
  ],
};

const abyssalConsumption: Technique = {
  name: 'Abyssal Consumption',
  icon: engulfIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.3, stat: 'power', scaling: shadowEssence.name },
    },
    {
      kind: 'heal',
      amount: { value: 0.3, stat: 'power', scaling: 'target.' + abyssalCorruption.name },
    },
  ],
};

const shadowEruption: Technique = {
  name: 'Shadow Eruption',
  icon: eruptionIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.5, stat: 'power', scaling: 'target.' + abyssalCorruption.name },
    },
    { kind: 'consumeTarget', buff: abyssalCorruption, amount: { value: 6, stat: undefined } },
  ],
};

// Visuals: Engorged Abyssal, a hulking deep shadow abyssal, swollen body of dense black corruption, a cavernous shadow-pouring chest, heavy clawed forelimbs, glutted distended belly, shadow abyssal, gloom brute, umbral devourer
export const engorgedAbyssal: EnemyEntity = {
  name: 'Engorged Abyssal',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.0,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'corrupt',
      techniques: [
        abyssalSpit,
        abyssalOoze,
        abyssalSpit,
        abyssalOoze,
        abyssalSpit,
        shadowAbsorption,
        abyssalOoze,
        abyssalSpit,
      ],
    },
    {
      name: 'hoard',
      techniques: [
        shadowAbsorption,
        abyssalConsumption,
        shadowAbsorption,
        abyssalOoze,
        shadowAbsorption,
        abyssalConsumption,
        shadowAbsorption,
        abyssalOoze,
      ],
    },
    {
      name: 'erupt',
      techniques: [
        abyssalConsumption,
        shadowEruption,
        abyssalSpit,
        abyssalConsumption,
        shadowEruption,
        abyssalSpit,
        abyssalConsumption,
        shadowEruption,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'corrupt' },
    { kind: 'single', stance: 'hoard' },
    { kind: 'single', stance: 'erupt' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'erupt',
      repeatable: true,
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
