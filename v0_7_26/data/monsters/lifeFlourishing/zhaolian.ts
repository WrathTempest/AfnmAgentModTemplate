import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividClaw } from '../../items/material/claw';
import { vividScale } from '../../items/material/scale';

import zhaolianImage from '../../../assets/monster/zhaolian.png';
import offensiveIcon from '../../../assets/monster/zhaolian-offensive.png';
import hitIcon from '../../../assets/monster/zhaolian-hit.png';

import scaleIcon from '../../../assets/techniques/buffs/AshMantle.png';
import tightenIcon from '../../../assets/monster/techniques/block3.png';
import tailSweepIcon from '../../../assets/monster/techniques/attack2.png';
import ramIcon from '../../../assets/monster/techniques/attackBig.png';

// Archetype: Reactive Plate
// Concept: A pangolin sheathed in overlapping scales. Each plate absorbs
// a chunk of one incoming hit before it sloughs off. Many-small-hits builds
// strip the scales fast; heavy-single-hit builds waste them. Stance one
// rebuilds the armour, stance two presses the attack. The plate count is
// the player's pacing problem.

const scaleArmor: Buff = {
  name: 'Scale Armor',
  icon: scaleIcon,
  canStack: true,
  stats: undefined,
  damageInterceptorEffects: [
    {
      damageModifier: { kind: 'reduce', percent: 35 },
      effects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
    },
  ],
  stacks: 1,
};

const tightenScales: Technique = {
  name: 'Tighten Scales',
  icon: tightenIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: scaleArmor, amount: { value: 1, stat: undefined } }],
};

const tailSweep: Technique = {
  name: 'Tail Sweep',
  icon: tailSweepIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.2, stat: 'power' } }],
};

const armorRam: Technique = {
  name: 'Armor Ram',
  icon: ramIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.8, stat: 'power' } }],
};

export const zhaolian: EnemyEntity = {
  name: 'Zhaolian',
  image: zhaolianImage, // this guy a PANGOLIN
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      name: 'plate',
      techniques: [
        tightenScales,
        tailSweep,
        tailSweep,
        tightenScales,
        tailSweep,
        tailSweep,
        tightenScales,
        tailSweep,
      ],
    },
    {
      name: 'assault',
      techniques: [
        tailSweep,
        tailSweep,
        armorRam,
        tailSweep,
        tailSweep,
        armorRam,
        tailSweep,
        armorRam,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'plate' },
    { kind: 'single', stance: 'assault' },
  ],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividScale, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
