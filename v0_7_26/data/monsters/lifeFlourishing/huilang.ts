import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividClaw } from '../../items/material/claw';
import { vividFur } from '../../items/material/fur';

import huilangImage from '../../../assets/monster/huilang.png';
import offensiveIcon from '../../../assets/monster/huilang-offensive.png';
import hitIcon from '../../../assets/monster/huilang-hit.png';

import undergroundIcon from '../../../assets/techniques/buffs/ashenCoating.png';
import diveIcon from '../../../assets/monster/techniques/buff8.png';
import strikeIcon from '../../../assets/monster/techniques/attack4.png';
import surfaceIcon from '../../../assets/monster/techniques/attackBig.png';

// Archetype: Burrower (HP Phase Shift)
// Concept: A mole that drops underground whenever the surface gets dangerous.
// Above 60% HP the Huilang fights at the surface, taking and dealing
// straight damage. Below 60% it dives: Underground grants high damage
// reduction and a per-round heal as it tunnels around. The surface stance
// resumes only if pushed back above the threshold. Counterplay: out-damage
// the regen, or push it past the threshold mid-burst.

const underground: Buff = {
  name: 'Underground',
  icon: undergroundIcon,
  canStack: false,
  stats: { dr: { value: 60, stat: undefined } },
  onRoundEffects: [{ kind: 'heal', amount: { value: 1, stat: 'power' } }],
  stacks: 1,
};

const diveDown: Technique = {
  name: 'Dive Down',
  icon: diveIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: underground, amount: { value: 1, stat: undefined } }],
};

const clawStrike: Technique = {
  name: 'Claw Strike',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const surfaceSurge: Technique = {
  name: 'Surface Surge',
  icon: surfaceIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

export const huilang: EnemyEntity = {
  name: 'Huilang',
  image: huilangImage, // this guy a MOLE
  offensiveImage: { image: offensiveIcon, scale: 1 },
  hitImage: { image: hitIcon, scale: 1 },
  imageScale: 0.6,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      name: 'surface',
      techniques: [
        clawStrike,
        clawStrike,
        surfaceSurge,
        clawStrike,
        clawStrike,
        surfaceSurge,
        clawStrike,
        surfaceSurge,
      ],
    },
    {
      name: 'burrow',
      techniques: [
        diveDown,
        clawStrike,
        clawStrike,
        clawStrike,
        clawStrike,
        clawStrike,
        clawStrike,
        clawStrike,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'surface' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.6',
      stance: 'burrow',
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
