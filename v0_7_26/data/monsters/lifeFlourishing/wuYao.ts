import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividClaw } from '../../items/material/claw';
import { vividFur } from '../../items/material/fur';

import wuYaoImage from '../../../assets/monster/wuYao.png';
import offensiveIcon from '../../../assets/monster/wuYao-offensive.png';
import hitIcon from '../../../assets/monster/wuYao-hit.png';

import bondIcon from '../../../assets/techniques/buffs/WanderingFlame.png';
import biteIcon from '../../../assets/monster/techniques/attack2.png';
import flickerIcon from '../../../assets/monster/techniques/attack5.png';

// Archetype: Parasite (Hidden Pressure)
// Concept: A fox spirit binds itself to the player at the first heartbeat
// of combat. The Spirit Bond is dropped on the player at spawn and never
// lifts: every round the player bleeds qi back to the Wu Yao as healing.
// The fox itself only flickers around with cunning bites, so the timer is
// the bond. Counterplay: end it quickly, or out-sustain the leech.

const spiritBond: Buff = {
  name: 'Spirit Bond',
  icon: bondIcon,
  canStack: false,
  stats: { vulnerability: { value: 12, stat: undefined } },
  onRoundEffects: [{ kind: 'damageSelf', amount: { value: 0.5, stat: 'power' } }],
  stacks: 1,
};

const foxTether: Buff = {
  name: 'Fox Tether',
  icon: bondIcon,
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [
    { kind: 'buffTarget', buff: spiritBond, amount: { value: 1, stat: undefined } },
  ],
  onRoundEffects: [{ kind: 'heal', amount: { value: 0.5, stat: 'power' } }],
  stacks: 1,
};

const cunningBite: Technique = {
  name: 'Cunning Bite',
  icon: biteIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const flicker: Technique = {
  name: 'Spirit Flicker',
  icon: flickerIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.6, stat: 'power' } }],
};

export const wuYao: EnemyEntity = {
  name: 'Wu Yao',
  image: wuYaoImage, // this guy a FOX
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'haunt',
      techniques: [
        cunningBite,
        flicker,
        cunningBite,
        flicker,
        cunningBite,
        flicker,
        cunningBite,
        flicker,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'haunt' }],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...foxTether }],
  },
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
