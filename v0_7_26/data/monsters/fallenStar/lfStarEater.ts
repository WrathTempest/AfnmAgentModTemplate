import { lifeFragment } from '../../items/treasure/lifeFragment';
// LF variant of starEater. Same absorb/consume/unleash core (Stellar
// Energy buffer, Stellar Hunger from consume, Void Maw finisher),
// extended stances. New twist: Famine. When Stellar Hunger ticks up,
// applies a Famine debuff to the player that weakens them and tics chip
// damage each round. The Eater literally starves the player out.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import absorbedStarlightIcon from '../../../assets/monster/techniques/buff2.png';
import stellarHungerIcon from '../../../assets/monster/techniques/buff9.png';
import devourStarIcon from '../../../assets/monster/techniques/attack3.png';
import stellarAbsorptionIcon from '../../../assets/monster/techniques/buff1.png';
import cosmicStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import stellarEruptionIcon from '../../../assets/monster/techniques/attackBig3.png';
import voidMawIcon from '../../../assets/monster/techniques/attackBig4.png';
import stellarShieldIcon from '../../../assets/monster/techniques/block2.png';
import regenerateIcon from '../../../assets/monster/techniques/buff6.png';
import famineIcon from '../../../assets/monster/techniques/buff5.png';

import image from '../../../assets/monster/starEater.png';
import defensiveImage from '../../../assets/monster/starEater-defensive.png';
import offensiveImage from '../../../assets/monster/starEater-offensive.png';
import hitImage from '../../../assets/monster/starEater-hit.png';

const absorbedStarlight: Buff = {
  name: 'Absorbed Starlight',
  icon: absorbedStarlightIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 2, stat: 'power' },
    },
  },
  stacks: 1,
};

const stellarHunger: Buff = {
  name: 'Stellar Hunger',
  icon: stellarHungerIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 1.0, stat: 'power' },
    },
  },
  stacks: 1,
};

// LF twist: persistent player debuff. Weakens AND tics chip damage per round.
const famine: Buff = {
  name: 'Famine',
  icon: famineIcon,
  canStack: true,
  stats: {
    weakness: { value: 3, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'damageSelf', amount: { value: 0.15, stat: 'power', scaling: 'stacks' } }],
  stacks: 1,
};

const stellarAbsorption: Technique = {
  name: 'Stellar Absorption',
  icon: stellarAbsorptionIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: absorbedStarlight, amount: { value: 3, stat: undefined } }],
};

const cosmicStrike: Technique = {
  name: 'Cosmic Strike',
  icon: cosmicStrikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.2, stat: 'power' } }],
};

const devourStar: Technique = {
  name: 'Devour Star',
  icon: devourStarIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.9, stat: 'power' } },
    { kind: 'buffSelf', buff: absorbedStarlight, amount: { value: 1, stat: undefined } },
  ],
};

const stellarEruption: Technique = {
  name: 'Stellar Eruption',
  icon: stellarEruptionIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.3, stat: 'power', scaling: absorbedStarlight.name },
    },
    { kind: 'consumeSelf', buff: absorbedStarlight, amount: { value: 3, stat: undefined } },
    { kind: 'buffSelf', buff: stellarHunger, amount: { value: 1, stat: undefined } },
    { kind: 'buffTarget', buff: famine, amount: { value: 1, stat: undefined } },
  ],
};

const cosmicRegeneration: Technique = {
  name: 'Cosmic Regeneration',
  icon: regenerateIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: { value: 0.35, stat: 'power', scaling: absorbedStarlight.name },
    },
    { kind: 'consumeSelf', buff: absorbedStarlight, amount: { value: 3, stat: undefined } },
    { kind: 'buffSelf', buff: stellarHunger, amount: { value: 1, stat: undefined } },
    { kind: 'buffTarget', buff: famine, amount: { value: 1, stat: undefined } },
  ],
};

const stellarShield: Technique = {
  name: 'Stellar Shield',
  icon: stellarShieldIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.35, stat: 'power', scaling: absorbedStarlight.name },
    },
    { kind: 'consumeSelf', buff: absorbedStarlight, amount: { value: 3, stat: undefined } },
    { kind: 'buffSelf', buff: stellarHunger, amount: { value: 1, stat: undefined } },
    { kind: 'buffTarget', buff: famine, amount: { value: 1, stat: undefined } },
  ],
};

const voidMaw: Technique = {
  name: 'Void Maw',
  icon: voidMawIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.8, stat: 'power', scaling: stellarHunger.name },
    },
    { kind: 'consumeSelf', buff: stellarHunger, amount: { value: 2, stat: undefined } },
    { kind: 'buffTarget', buff: famine, amount: { value: 2, stat: undefined } },
  ],
};

const cosmicImplosion: Technique = {
  name: 'Cosmic Implosion',
  icon: voidMawIcon,
  type: 'none',
  effects: [
    { kind: 'damage', damageType: 'disruption', amount: { value: 1.4, stat: 'power' } },
    { kind: 'damage', amount: { value: 1.4, stat: 'power' } },
  ],
};

export const lfStarEater: EnemyEntity = {
  name: 'Star Eater',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'absorb',
      techniques: [
        stellarAbsorption,
        devourStar,
        cosmicStrike,
        stellarAbsorption,
        devourStar,
        cosmicStrike,
        devourStar,
        cosmicImplosion,
      ],
    },
    {
      name: 'consume',
      techniques: [
        stellarEruption,
        cosmicRegeneration,
        stellarShield,
        cosmicStrike,
        devourStar,
        stellarAbsorption,
        cosmicStrike,
        stellarEruption,
      ],
    },
    {
      name: 'unleash',
      techniques: [
        cosmicStrike,
        stellarEruption,
        cosmicStrike,
        cosmicImplosion,
        cosmicStrike,
        stellarEruption,
        cosmicStrike,
        voidMaw,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'absorb' },
    { kind: 'single', stance: 'absorb' },
    { kind: 'single', stance: 'consume' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(stellarHunger.name)} > 5`,
      stance: 'unleash',
      repeatable: true,
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
