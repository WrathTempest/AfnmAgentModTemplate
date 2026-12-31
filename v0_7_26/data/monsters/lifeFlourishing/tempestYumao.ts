import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Hourglass + Build-Consume (storm chip pressure).
// Concept: A storm-aspect Yumao. Where Crowned leans on its Divine Shield
// and Ancient leans on Ruin vulnerability, the Tempest leans on its
// Feather Storm. A chip-damage buff that ticks the player every round
// and culminates in a Typhoon Apocalypse storm-consume payoff.
// Counterplay: race the chip ramp, barrier through the per-round tick,
// or burst before Storm Surge stacks the chip past sustainable.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/tempestYumao.png';
import defensiveImage from '../../../assets/monster/tempestYumao-defensive.png';
import offensiveImage from '../../../assets/monster/tempestYumao-offensive.png';
import hitImage from '../../../assets/monster/tempestYumao-hit.png';

import plumageIcon from '../../../assets/monster/techniques/buff6.png';
import featherIcon from '../../../assets/monster/techniques/feather.png';
import featherStormIcon from '../../../assets/monster/techniques/buff8.png';
import galeIcon from '../../../assets/monster/techniques/attack3.png';
import divineShieldIcon from '../../../assets/monster/techniques/block2.png';
import breezeIcon from '../../../assets/monster/techniques/buff1.png';
import radiantIcon from '../../../assets/monster/techniques/attack5.png';
import finalRadianceIcon from '../../../assets/monster/techniques/attackBig.png';
import apocalypseIcon from '../../../assets/monster/techniques/attackBig3.png';
import surgeIcon from '../../../assets/monster/techniques/buff10.png';
import { vividFur } from '../../items/material/fur';
import { vividBone } from '../../items/material/bone';
import { tempestPlumeCore } from '../../items/material/tempestPlumeCore';
import { spiritCoreMap } from '../../items/material/spiritCore';

const plumage: Buff = {
  name: 'Plumage',
  icon: plumageIcon,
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
  combatImage: { image: featherIcon, position: 'scatter' },
};

const divineShield: Buff = {
  name: 'Divine Shield',
  icon: divineShieldIcon,
  canStack: true,
  maxStacks: 5,
  stats: {
    protection: { value: 10, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

// THING for Tempest: heavier per-round chip than the rest of the family.
const featherStorm: Buff = {
  name: 'Feather Storm',
  icon: featherStormIcon,
  canStack: true,
  stats: {},
  onRoundEffects: [
    {
      kind: 'damage',
      amount: { value: 0.5, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const gale: Technique = {
  name: 'Storm Gale',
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
  name: 'Tempest Fortification',
  icon: divineShieldIcon,
  type: 'celestial',
  effects: [
    { kind: 'barrier', amount: { value: 2.0, stat: 'power' } },
    { kind: 'buffSelf', buff: divineShield, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: plumage, amount: { value: 1, stat: undefined } },
  ],
};

const windRenewal: Technique = {
  name: 'Wind Renewal',
  icon: breezeIcon,
  type: 'celestial',
  effects: [{ kind: 'heal', amount: { value: 3.0, stat: 'power' } }],
};

const radiantStrike: Technique = {
  name: 'Storm Slash',
  icon: radiantIcon,
  type: 'celestial',
  effects: [{ kind: 'damage', amount: { value: 2.3, stat: 'power' } }],
};

// Tempest's signature: heavy storm-stack injection.
const stormSurge: Technique = {
  name: 'Storm Surge',
  icon: surgeIcon,
  type: 'celestial',
  effects: [
    { kind: 'buffSelf', buff: featherStorm, amount: { value: 3, stat: undefined } },
    { kind: 'barrier', amount: { value: 1.0, stat: 'power' } },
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

// Tempest's signature payoff: scaling storm consume.
const typhoonApocalypse: Technique = {
  name: 'Typhoon Apocalypse',
  icon: apocalypseIcon,
  type: 'celestial',
  effects: [
    { kind: 'damage', amount: { value: 0.3, stat: 'power', scaling: featherStorm.name } },
    {
      kind: 'consumeSelf',
      buff: featherStorm,
      amount: { value: 1, stat: undefined, scaling: featherStorm.name },
    },
  ],
};

export const tempestYumao: EnemyEntity = {
  name: 'Tempest Yumao',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.7,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'Tempest Gathering',
      techniques: [
        gale,
        plumeGather,
        gale,
        stormSurge,
        plumeGather,
        gale,
        stormSurge,
        fortification,
      ],
    },
    {
      name: 'Tempest Ascension',
      techniques: [
        fortification,
        windRenewal,
        plumeGather,
        fortification,
        windRenewal,
        plumeGather,
        fortification,
        gale,
      ],
    },
    {
      name: 'Tempest Radiance',
      techniques: [
        gale,
        radiantStrike,
        stormSurge,
        gale,
        radiantStrike,
        stormSurge,
        gale,
        finalRadiance,
      ],
    },
    {
      name: 'Tempest Apocalypse',
      techniques: [
        gale,
        stormSurge,
        radiantStrike,
        gale,
        stormSurge,
        radiantStrike,
        gale,
        typhoonApocalypse,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Tempest Gathering' },
    { kind: 'single', stance: 'Tempest Ascension' },
    { kind: 'single', stance: 'Tempest Radiance' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(featherStorm.name)} >= 12 || hp < maxhp*0.2`,
      stance: 'Tempest Apocalypse',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp*0.5',
      stance: 'Tempest Radiance',
      repeatable: true,
    },
  ],
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividFur, amount: 3, chance: 1 },
    { item: vividBone, amount: 3, chance: 1 },
    { item: tempestPlumeCore, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
