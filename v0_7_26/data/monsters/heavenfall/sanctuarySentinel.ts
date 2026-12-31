import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/heavenfall/sanctuary-sentinel.png';
import strikeIcon from '../../../assets/monster/techniques/attack2.png';
import wardIcon from '../../../assets/monster/techniques/block3.png';
import dischargeIcon from '../../../assets/monster/techniques/attackBig3.png';
import beamIcon from '../../../assets/monster/techniques/attack4.png';
import reassembleIcon from '../../../assets/monster/techniques/buff1.png';
import coreIcon from '../../../assets/monster/techniques/buffBig2.png';
import { lifeFragment } from '../../items/treasure/lifeFragment';
import { vividBone } from '../../items/material/bone';
import { vividScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import sanctuarySentinelHitImageAsset from '../../../assets/monster/heavenfall/sanctuary-sentinel-hit.png';
import sanctuarySentinelOffensiveImageAsset from '../../../assets/monster/heavenfall/sanctuary-sentinel-offensive.png';

const healthFractionPerWard = 0.04;

const orbitingWards: Buff = {
  name: 'Orbiting Wards',
  icon: wardIcon,
  canStack: true,
  maxStacks: 8,
  stacks: 1,
  stats: { dr: { value: 5, stat: undefined, scaling: 'stacks' } },
  initialState: { wardDamage: '0', brokenWards: '0' },
  tooltip: `Each time you lose a total of <num>${healthFractionPerWard * 100}%</num> of your max health, lose a stack.`,
  stateTooltip: 'Damage towards the next ward: <num>{wardDamage}</num>',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'setState',
          key: 'brokenWards',
          value: {
            value: 1,
            stat: undefined,
            eqn: `min(stacks, floor((wardDamage + damage) / (maxhp * ${healthFractionPerWard})))`,
          },
        },
        {
          kind: 'setState',
          key: 'wardDamage',
          value: {
            value: 1,
            stat: undefined,
            eqn: `max(0, wardDamage + damage - brokenWards * maxhp * ${healthFractionPerWard})`,
          },
        },
        { kind: 'add', amount: { value: -1, stat: undefined, eqn: 'brokenWards' } },
      ],
    },
  ],
};

const emptySockets: Buff = {
  name: 'Empty Sockets',
  icon: reassembleIcon,
  canStack: false,
  stacks: 1,
  stats: {
    vulnerability: { value: 40, stat: undefined },
    weakness: { value: 25, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
};

const fracturedCore: Buff = {
  name: 'Fractured Sanctuary Core',
  icon: coreIcon,
  canStack: false,
  stacks: 1,
  stats: {
    power: { value: 0.25, stat: 'power' },
    vulnerability: { value: 20, stat: undefined },
  },
};

const raiseWards: Technique = {
  name: 'Raise Eight Wards',
  icon: wardIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeSelf',
      buff: orbitingWards,
      amount: { value: 1, stat: undefined, scaling: orbitingWards.name },
    },
    { kind: 'buffSelf', buff: orbitingWards, amount: { value: 8, stat: undefined } },
  ],
};
const jadePalm: Technique = {
  name: 'Jade Palm',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.6, stat: 'power' } }],
};
const prismaticBeam: Technique = {
  name: 'Prismatic Beam',
  icon: beamIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.6, stat: 'power' }, damageType: 'disruption' }],
};
const wardDischarge: Technique = {
  name: 'Shatter the Wards',
  icon: dischargeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 3, stat: 'power' } },
    { kind: 'damage', amount: { value: 1.1, stat: 'power', scaling: orbitingWards.name } },
    {
      kind: 'consumeSelf',
      buff: orbitingWards,
      amount: { value: 1, stat: undefined, scaling: orbitingWards.name },
    },
  ],
};
const reassemble: Technique = {
  name: 'Reassemble the Discs',
  icon: reassembleIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeSelf',
      buff: orbitingWards,
      amount: { value: 1, stat: undefined, scaling: orbitingWards.name },
    },
    { kind: 'buffSelf', buff: emptySockets, amount: { value: 1, stat: undefined } },
  ],
};

const sanctuaryUnbound: EnemyEntity = {
  name: 'Sanctuary Sentinel, Unbound Core',
  image,
  offensiveImage: { image: sanctuarySentinelOffensiveImageAsset },
  hitImage: { image: sanctuarySentinelHitImageAsset, scale: 1.1, imageOffset: { x: 0, y: 0 } },
  imageScale: 1.3,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong+',
  spawnCondition: { hpMult: 1, buffs: [fracturedCore] },
  stances: [
    {
      name: 'Orbiting Discs',
      techniques: [
        raiseWards,
        jadePalm,
        prismaticBeam,
        jadePalm,
        jadePalm,
        prismaticBeam,
        jadePalm,
        jadePalm,
      ],
    },
    {
      name: 'Ward Barrage',
      techniques: [
        prismaticBeam,
        jadePalm,
        prismaticBeam,
        jadePalm,
        jadePalm,
        jadePalm,
        prismaticBeam,
        wardDischarge,
      ],
    },
    {
      name: 'Reassembly',
      techniques: [
        reassemble,
        jadePalm,
        jadePalm,
        prismaticBeam,
        jadePalm,
        jadePalm,
        jadePalm,
        jadePalm,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Orbiting Discs' },
    { kind: 'single', stance: 'Ward Barrage' },
    { kind: 'single', stance: 'Reassembly' },
  ],
  rotationOverrides: [],
  drops: [],
};

// Each ward requires cumulative health damage to break, independent of hit count.
// Surviving wards discharge at slot eight of round two. The second health bar
// exposes the core but raises power and adds more barrier-breaking beams.
// Visuals: Sanctuary Sentinel, many-armed jade construct, bronze joints, floating coloured discs, broad stone sword, jade guardian, disc guardian, ancient automaton
export const sanctuarySentinel: EnemyEntity = {
  name: 'Sanctuary Sentinel',
  image,
  imageScale: 1.3,
  offensiveImage: { image: sanctuarySentinelOffensiveImageAsset },
  hitImage: { image: sanctuarySentinelHitImageAsset },
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong+',
  phases: [sanctuaryUnbound],
  stances: [
    {
      name: 'Orbiting Discs',
      techniques: [
        raiseWards,
        jadePalm,
        jadePalm,
        prismaticBeam,
        jadePalm,
        jadePalm,
        jadePalm,
        jadePalm,
      ],
    },
    {
      name: 'Ward Barrage',
      techniques: [
        jadePalm,
        prismaticBeam,
        jadePalm,
        jadePalm,
        jadePalm,
        jadePalm,
        prismaticBeam,
        wardDischarge,
      ],
    },
    {
      name: 'Reassembly',
      techniques: [
        reassemble,
        jadePalm,
        jadePalm,
        jadePalm,
        jadePalm,
        jadePalm,
        jadePalm,
        jadePalm,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Orbiting Discs' },
    { kind: 'single', stance: 'Ward Barrage' },
    { kind: 'single', stance: 'Reassembly' },
  ],
  rotationOverrides: [],
  drops: [
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: vividScale, amount: 1, chance: 0.5 },
  ],
};
