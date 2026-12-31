import { lifeFragment } from '../../items/treasure/lifeFragment';
﻿import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import voidShackleIcon from '../../../assets/monster/techniques/buff8.png';
import shacklingGraspIcon from '../../../assets/monster/techniques/attack1.png';
import abyssalPressureIcon from '../../../assets/monster/techniques/attack7.png';
import crushingJudgmentIcon from '../../../assets/monster/techniques/attackBig4.png';
import abyssalBurstIcon from '../../../assets/monster/techniques/attackBig.png';

import image from '../../../assets/monster/abyssalSentinel.png';
import defensiveImage from '../../../assets/monster/abyssalSentinel-defensive.png';
import offensiveImage from '../../../assets/monster/abyssalSentinel-aggressive.png';
import hitImage from '../../../assets/monster/abyssalSentinel-hit.png';

import { abyssalHide, abyssalBone } from '../../items/treasure/abyssalDrops';

// The Abyssal Sentinel has existed in the chasm's void long enough that it no longer simply
// attacks â€” it shackles. Every strike wraps the target in invisible void bindings that compound
// over time, weakening both their offense and their defenses. Then, at the moment of maximum
// vulnerability, it detonates the accumulated shackles with Crushing Judgment.
//
// Archetype: Lockpicker (Debuff-Scaled Payoff)
// Core mechanic: Void Shackle stacks (weakness +4% / vulnerability +4% per stack) accumulate
//   over two Void Binding stances. Crushing Judgment deals 0.7x power per stack on the target
//   and consumes 5 stacks per cast. With 10+ stacks entering Judgment: 7.0x on the first cast.
// Counterplay: Cleanse Void Shackle stacks before Abyssal Judgment begins.
//   With 0 stacks, Crushing Judgment deals 0 damage. Cleansing is the hard counter.
//   If cleansing is unavailable, burst it down before it completes two Binding stances.
// Phase shift: Below 40% HP, enters Void Torrent â€” more burst damage, less binding.

const voidShackle: Buff = {
  name: 'Void Shackle',
  icon: voidShackleIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
    vulnerability: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

// Moderate damage + 1 Void Shackle. The sentinel's basic chain.
const shacklingGrasp: Technique = {
  name: 'Shackling Grasp',
  icon: shacklingGraspIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.0, stat: 'power' } },
    { kind: 'buffTarget', buff: voidShackle, amount: { value: 1, stat: undefined } },
  ],
};

// Disruption damage + 1 Void Shackle. Bypasses barriers and adds to the chain.
const abyssalPressure: Technique = {
  name: 'Abyssal Pressure',
  icon: abyssalPressureIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.5, stat: 'power' }, damageType: 'disruption' },
    { kind: 'buffTarget', buff: voidShackle, amount: { value: 1, stat: undefined } },
  ],
};

// The payoff: deals 0.7x power per Void Shackle stack on the target, then consumes 5 stacks.
// With 10 target stacks: 7.0x power on this technique alone.
// Between judgments in the stance, shacklingGrasp and voidChain rebuild ~3 stacks,
// so the second and third casts still hit meaningfully.
const crushingJudgment: Technique = {
  name: 'Crushing Judgment',
  icon: crushingJudgmentIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.3, stat: 'power', scaling: `target.${voidShackle.name}` },
    },
    {
      kind: 'consumeTarget',
      buff: voidShackle,
      amount: { value: 5, stat: undefined },
    },
  ],
};

// Raw damage. No binding. Used in the judgment and torrent stances to fill gaps.
const abyssalBurst: Technique = {
  name: 'Abyssal Burst',
  icon: abyssalBurstIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.0, stat: 'power' } }],
};

export const abyssalSentinel: EnemyEntity = {
  name: 'Abyssal Sentinel',
  image,
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.0,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      // The binding phase. Applies ~8 Void Shackle stacks per cycle.
      // At 8+ stacks the target has significant offense and defense penalties.
      // This stance runs twice before Judgment fires, accumulating ~16 stacks if uncleansed.
      name: 'Void Binding',
      techniques: [
        shacklingGrasp,
        shacklingGrasp,
        shacklingGrasp,
        abyssalPressure,
        shacklingGrasp,
        shacklingGrasp,
        shacklingGrasp,
        shacklingGrasp,
      ],
    },
    {
      // Detonation phase. Crushing Judgment fires three times.
      // Between casts, shacklingGrasp and voidChain rebuild stacks so subsequent casts
      // still carry real damage even after the first 5-stack consume.
      name: 'Abyssal Judgment',
      techniques: [
        crushingJudgment,
        shacklingGrasp,
        shacklingGrasp,
        abyssalBurst,
        crushingJudgment,
        shacklingGrasp,
        shacklingGrasp,
        crushingJudgment,
      ],
    },
    {
      // Below 40% HP, the sentinel drops the methodical shackling and attacks openly.
      // Less shackle buildup, more direct damage, less predictable.
      name: 'Void Torrent',
      techniques: [
        abyssalBurst,
        shacklingGrasp,
        crushingJudgment,
        abyssalPressure,
        abyssalBurst,
        shacklingGrasp,
        crushingJudgment,
        abyssalBurst,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Void Binding' },
    { kind: 'single', stance: 'Void Binding' },
    { kind: 'single', stance: 'Abyssal Judgment' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.4',
      stance: 'Void Torrent',
      repeatable: true,
    },
  ],
  drops: [
    { item: abyssalHide, chance: 0.6, amount: 2 },
    { item: abyssalBone, chance: 0.6, amount: 2 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
