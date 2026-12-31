import { lifeFragment } from '../../items/treasure/lifeFragment';
import { typhoonVfx } from '../../vfx/signatures/gapProfiles';
// Archetype: Stack Threshold + HP Phase Shift (boss form).
// Concept: An ancient typhoon-bird that hoards two resources. Orbiting
// Plumage gives passive power. A building Feather Storm chips per round.
// Each HP threshold flips to a stance that uses those resources differently:
// Gathering (build), Ascension (heal/regroup), Radiance (consume plumage),
// Typhoon Fury (consume storm and burst). Celestial Ruin marks the player
// for vulnerability so every late-stance hit lands harder.
// Counterplay: race plumage payoff (Final Radiance), barrier through the
// Typhoon Apocalypse storm-consume, blunt Ruin with damage reduction.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/ancientYumao.png';
import defensiveImage from '../../../assets/monster/ancientYumao-defensive.png';
import offensiveImage from '../../../assets/monster/ancientYumao-offensive.png';
import hitImage from '../../../assets/monster/ancientYumao-hit.png';

import plumageIcon from '../../../assets/monster/techniques/buff6.png';
import featherIcon from '../../../assets/monster/techniques/feather.png';
import featherStormIcon from '../../../assets/monster/techniques/buff8.png';
import celestialJudgmentIcon from '../../../assets/monster/techniques/buff5.png';
import galeIcon from '../../../assets/monster/techniques/attack3.png';
import divineShieldIcon from '../../../assets/monster/techniques/block2.png';
import breezeIcon from '../../../assets/monster/techniques/buff1.png';
import radiantIcon from '../../../assets/monster/techniques/attack5.png';
import finalRadianceIcon from '../../../assets/monster/techniques/attackBig.png';
import apocalypseIcon from '../../../assets/monster/techniques/attackBig3.png';
import primordialIcon from '../../../assets/monster/techniques/attackBig4.png';
import { vividFur } from '../../items/material/fur';
import { vividBone } from '../../items/material/bone';
import { ancientTyphoonCore } from '../../items/material/ancientTyphoonCore';
import { spiritCoreMap } from '../../items/material/spiritCore';

const ancientPlumage: Buff = {
  name: 'Ancient Plumage',
  icon: plumageIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 1.0, stat: 'power' },
    },
  },
  stacks: 1,
  combatImage: { image: featherIcon, position: 'scatter' },
};

const ancientShield: Buff = {
  name: 'Ancient Shield',
  icon: divineShieldIcon,
  canStack: true,
  maxStacks: 5,
  stats: {
    protection: { value: 10, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

const ancientFeatherStorm: Buff = {
  name: 'Ancient Feather Storm',
  icon: featherStormIcon,
  canStack: true,
  stats: {},
  onRoundEffects: [
    {
      kind: 'damage',
      amount: { value: 0.1, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const celestialRuin: Buff = {
  name: 'Celestial Ruin',
  icon: celestialJudgmentIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.05, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const ancientGale: Technique = {
  name: 'Ancient Gale',
  icon: galeIcon,
  type: 'celestial',
  effects: [
    { kind: 'damage', amount: { value: 1, stat: 'power' } },
    { kind: 'buffSelf', buff: ancientFeatherStorm, amount: { value: 1, stat: undefined } },
  ],
};

const plumageGather: Technique = {
  name: 'Plume Gathering',
  icon: plumageIcon,
  type: 'celestial',
  effects: [
    { kind: 'buffSelf', buff: ancientPlumage, amount: { value: 1, stat: undefined } },
    { kind: 'barrier', amount: { value: 1.5, stat: 'power' } },
  ],
};

const ancientFortification: Technique = {
  name: 'Ancient Fortification',
  icon: divineShieldIcon,
  type: 'celestial',
  effects: [
    { kind: 'barrier', amount: { value: 2.0, stat: 'power' } },
    { kind: 'buffSelf', buff: ancientShield, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: ancientPlumage, amount: { value: 1, stat: undefined } },
  ],
};

const windRenewal: Technique = {
  name: 'Wind Renewal',
  icon: breezeIcon,
  type: 'celestial',
  effects: [{ kind: 'heal', amount: { value: 3.0, stat: 'power' } }],
};

const ruinMark: Technique = {
  name: 'Celestial Ruin',
  icon: celestialJudgmentIcon,
  type: 'celestial',
  effects: [{ kind: 'buffTarget', buff: celestialRuin, amount: { value: 3, stat: undefined } }],
};

const radiantStrike: Technique = {
  name: 'Radiant Strike',
  icon: radiantIcon,
  type: 'celestial',
  effects: [{ kind: 'damage', amount: { value: 2.5, stat: 'power' } }],
};

const finalRadiance: Technique = {
  name: 'Final Radiance',
  icon: finalRadianceIcon,
  type: 'celestial',
  effects: [
    { kind: 'damage', amount: { value: 0.3, stat: 'power', scaling: ancientPlumage.name } },
    {
      kind: 'consumeSelf',
      buff: ancientPlumage,
      amount: { value: 1, stat: undefined, scaling: ancientPlumage.name },
    },
  ],
};

const typhoonApocalypse: Technique = {
  vfx: [typhoonVfx],
  name: 'Typhoon Apocalypse',
  icon: apocalypseIcon,
  type: 'celestial',
  effects: [
    { kind: 'damage', amount: { value: 0.3, stat: 'power', scaling: ancientFeatherStorm.name } },
    {
      kind: 'consumeSelf',
      buff: ancientFeatherStorm,
      amount: { value: 1, stat: undefined, scaling: ancientFeatherStorm.name },
    },
  ],
};

const primordialStrike: Technique = {
  name: 'Primordial Strike',
  icon: primordialIcon,
  type: 'celestial',
  effects: [{ kind: 'damage', amount: { value: 5.0, stat: 'power' } }],
};

export const ancientYumao: EnemyEntity = {
  name: 'Ancient Yumao',
  displayName: 'Ancestral Yumao',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.8,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong++++',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'Ancient Gathering',
      techniques: [
        ancientGale,
        plumageGather,
        ancientGale,
        plumageGather,
        ruinMark,
        ancientGale,
        plumageGather,
        ancientFortification,
      ],
    },
    {
      name: 'Ancient Ascension',
      techniques: [
        ancientFortification,
        windRenewal,
        plumageGather,
        ancientFortification,
        windRenewal,
        plumageGather,
        ancientFortification,
        ancientGale,
      ],
    },
    {
      name: 'Ancient Radiance',
      techniques: [
        ancientGale,
        ruinMark,
        radiantStrike,
        ancientGale,
        ruinMark,
        radiantStrike,
        ancientGale,
        finalRadiance,
      ],
    },
    {
      name: 'Typhoon Fury',
      techniques: [
        ruinMark,
        ancientGale,
        radiantStrike,
        primordialStrike,
        ancientGale,
        radiantStrike,
        primordialStrike,
        typhoonApocalypse,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Ancient Gathering' },
    { kind: 'single', stance: 'Ancient Ascension' },
    { kind: 'single', stance: 'Ancient Radiance' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(ancientFeatherStorm.name)} >= 12 || hp < maxhp*0.15`,
      stance: 'Typhoon Fury',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp*0.4',
      stance: 'Ancient Radiance',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp*0.65',
      stance: 'Ancient Ascension',
      repeatable: true,
    },
  ],
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividFur, amount: 4, chance: 1 },
    { item: vividBone, amount: 4, chance: 1 },
    { item: ancientTyphoonCore, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
