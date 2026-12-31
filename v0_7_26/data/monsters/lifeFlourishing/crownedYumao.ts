import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Guardian Shell + Build-Consume.
// Concept: The youngest of the Yumao bloodline, still wearing the crown of
// its bird-kin. Where the Tempest and Ancient lean on stormwinds or
// vulnerability, the Crowned leans on its Divine Shield. Stacking
// protection that makes every player technique chip rather than bite.
// Counterplay: bring disruption to bypass barrier, burst before Crowned
// Decree refreshes shields, or apply weakness debuffs through the shell.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/crownedYumao.png';
import defensiveImage from '../../../assets/monster/crownedYumao-defensive.png';
import offensiveImage from '../../../assets/monster/crownedYumao-offensive.png';
import hitImage from '../../../assets/monster/crownedYumao-hit.png';

import plumageIcon from '../../../assets/monster/techniques/buff6.png';
import featherIcon from '../../../assets/monster/techniques/feather.png';
import featherStormIcon from '../../../assets/monster/techniques/buff8.png';
import galeIcon from '../../../assets/monster/techniques/attack3.png';
import divineShieldIcon from '../../../assets/monster/techniques/block2.png';
import breezeIcon from '../../../assets/monster/techniques/buff1.png';
import radiantIcon from '../../../assets/monster/techniques/attack5.png';
import finalRadianceIcon from '../../../assets/monster/techniques/attackBig.png';
import decreeIcon from '../../../assets/monster/techniques/buff4.png';
import { ancientPlumeCore } from '../../items/material/ancientPlumeCore';
import { divinePlumeEssence } from '../../items/material/divinePlumeEssence';

const plumage: Buff = {
  name: 'Plumage',
  icon: plumageIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 0.6, stat: 'power' },
    },
  },
  stacks: 1,
  combatImage: { image: featherIcon, position: 'scatter' },
};

// THING for Crowned: ramping protection shell. Each Crowned Decree refreshes it.
const divineShield: Buff = {
  name: 'Divine Shield',
  icon: divineShieldIcon,
  canStack: true,
  maxStacks: 6,
  stats: {
    protection: { value: 12, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

const featherStorm: Buff = {
  name: 'Feather Storm',
  icon: featherStormIcon,
  canStack: true,
  stats: {},
  onRoundEffects: [
    {
      kind: 'damage',
      amount: { value: 0.08, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const gale: Technique = {
  name: 'Feather Gale',
  icon: galeIcon,
  type: 'celestial',
  effects: [
    { kind: 'damage', amount: { value: 1.0, stat: 'power' } },
    { kind: 'buffSelf', buff: featherStorm, amount: { value: 1, stat: undefined } },
  ],
};

const plumeGather: Technique = {
  name: 'Plume Gathering',
  icon: plumageIcon,
  type: 'celestial',
  effects: [
    { kind: 'buffSelf', buff: plumage, amount: { value: 1, stat: undefined } },
    { kind: 'barrier', amount: { value: 1.5, stat: 'power' } },
  ],
};

const fortification: Technique = {
  name: 'Downy Fortification',
  icon: divineShieldIcon,
  type: 'celestial',
  effects: [
    { kind: 'barrier', amount: { value: 2.0, stat: 'power' } },
    { kind: 'buffSelf', buff: divineShield, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: plumage, amount: { value: 1, stat: undefined } },
  ],
};

const windRenewal: Technique = {
  name: 'Windborne Renewal',
  icon: breezeIcon,
  type: 'celestial',
  effects: [{ kind: 'heal', amount: { value: 2.5, stat: 'power' } }],
};

const radiantStrike: Technique = {
  name: 'Radiant Strike',
  icon: radiantIcon,
  type: 'celestial',
  effects: [{ kind: 'damage', amount: { value: 2.0, stat: 'power' } }],
};

// Crowned's signature: refreshes Divine Shield stacks and adds heavy barrier.
const crownedDecree: Technique = {
  name: 'Crowned Decree',
  icon: decreeIcon,
  type: 'celestial',
  effects: [
    { kind: 'buffSelf', buff: divineShield, amount: { value: 3, stat: undefined } },
    { kind: 'barrier', amount: { value: 3.0, stat: 'power' } },
  ],
};

const finalRadiance: Technique = {
  name: 'Final Radiance',
  icon: finalRadianceIcon,
  type: 'celestial',
  effects: [
    { kind: 'damage', amount: { value: 0.3, stat: 'power', scaling: plumage.name } },
    {
      kind: 'consumeSelf',
      buff: plumage,
      amount: { value: 1, stat: undefined, scaling: plumage.name },
    },
  ],
};

export const crownedYumao: EnemyEntity = {
  name: 'Crowned Yumao',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'Crowned Gathering',
      techniques: [
        gale,
        plumeGather,
        fortification,
        gale,
        plumeGather,
        fortification,
        gale,
        crownedDecree,
      ],
    },
    {
      name: 'Crowned Ascension',
      techniques: [
        fortification,
        windRenewal,
        crownedDecree,
        plumeGather,
        windRenewal,
        fortification,
        plumeGather,
        gale,
      ],
    },
    {
      name: 'Crowned Radiance',
      techniques: [
        gale,
        radiantStrike,
        crownedDecree,
        gale,
        radiantStrike,
        crownedDecree,
        gale,
        finalRadiance,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Crowned Gathering' },
    { kind: 'single', stance: 'Crowned Ascension' },
    { kind: 'single', stance: 'Crowned Radiance' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp*0.3',
      stance: 'Crowned Radiance',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp*0.55',
      stance: 'Crowned Ascension',
      repeatable: true,
    },
  ],
  drops: [
    { item: ancientPlumeCore, amount: 1, chance: 1 },
    { item: divinePlumeEssence, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
