import { lifeFragment } from '../../items/treasure/lifeFragment';
﻿import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import gravitationalMassIcon from '../../../assets/monster/techniques/buff5.png';
import massCompressionIcon from '../../../assets/monster/techniques/block2.png';
import pressureCoreIcon from '../../../assets/monster/techniques/block3.png';
import coreStrikeIcon from '../../../assets/monster/techniques/attack2.png';
import voidDischargeIcon from '../../../assets/monster/techniques/attackBig2.png';
import colossalSlamIcon from '../../../assets/monster/techniques/attackBig3.png';
import pressureStompIcon from '../../../assets/monster/techniques/attack7.png';
import voidAnvilIcon from '../../../assets/monster/techniques/attackBig4.png';

import image from '../../../assets/monster/pressureColossus.png';
import defensiveImage from '../../../assets/monster/pressureColossus-defensive.png';
import offensiveImage from '../../../assets/monster/pressureColossus-offensive.png';
import hitImage from '../../../assets/monster/pressureColossus-hit.png';

import { abyssalBone, abyssalScale } from '../../items/treasure/abyssalDrops';

// The Pressure Colossus is a golem-type beast that has accumulated so much compressed void qi
// that it functions as a living battery. Its Mass Accumulation stance builds Gravitational Mass stacks
// that increase its protection and damage reduction. Its Void Discharge stance spends those stacks
// for devastating scaling attacks that hit harder the longer it was allowed to build.
//
// Archetype: Build and Consume
// Core mechanic: Gravitational Mass stacks (protection +5/DR +2% per stack) accumulate during the
//   defensive stance. Void Discharge consumes 3 stacks per use, dealing 0.6x power per stack consumed.
//   With 10 stacks entering Discharge: first volley = 6.0x, second = 4.2x, third = 2.4x.
// Counterplay: Disruption techniques ignore its substantial Gravitational Mass DR bonus.
//   Bursty players can punch through the defense phase. Tanky players need to survive the discharge cycle.
// Phase shift: Below 40% HP it enters Crushing Form, which mixes building and discharging chaotically.

const gravitationalMass: Buff = {
  name: 'Gravitational Mass',
  icon: gravitationalMassIcon,
  canStack: true,
  stats: {
    protection: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
    dr: {
      value: 0.02,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const stomped: Buff = {
  name: 'Stomped',
  icon: pressureStompIcon,
  canStack: false,
  stats: {
    vulnerability: {
      value: 25,
      stat: undefined,
    },
  },
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
};

// Disruption damage + 2 Gravitational Mass stacks. Punches through the player's barriers
// while the colossus tanks up.
const massCompression: Technique = {
  name: 'Mass Compression',
  icon: massCompressionIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.8, stat: 'power' }, damageType: 'disruption' },
    { kind: 'buffSelf', buff: gravitationalMass, amount: { value: 2, stat: undefined } },
  ],
};

// A heavy barrier plus 1 stack. The colossus braces.
const pressureCore: Technique = {
  name: 'Pressure Core',
  icon: pressureCoreIcon,
  type: 'none',
  effects: [
    { kind: 'barrier', amount: { value: 2.5, stat: 'power' } },
    { kind: 'buffSelf', buff: gravitationalMass, amount: { value: 1, stat: undefined } },
  ],
};

// Direct damage plus 1 stack. Keeps pressure on while building.
const coreStrike: Technique = {
  name: 'Core Strike',
  icon: coreStrikeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.5, stat: 'power' } },
    { kind: 'buffSelf', buff: gravitationalMass, amount: { value: 1, stat: undefined } },
  ],
};

// Scaling damage that consumes exactly 3 Gravitational Mass stacks.
// The colossus bleeds its stored compression into the player in controlled bursts.
const voidDischarge: Technique = {
  name: 'Void Discharge',
  icon: voidDischargeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.6, stat: 'power', scaling: gravitationalMass.name },
    },
    {
      kind: 'consumeSelf',
      buff: gravitationalMass,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// Pure overwhelming force. No mechanics, just mass.
const colossalSlam: Technique = {
  name: 'Colossal Slam',
  icon: colossalSlamIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.5, stat: 'power' } }],
};

// Moderate damage plus Stomped debuff: +25% vulnerability for one round.
// The colossus drives the player into the ground before the discharge hits.
const pressureStomp: Technique = {
  name: 'Pressure Stomp',
  icon: pressureStompIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.5, stat: 'power' } },
    { kind: 'buffTarget', buff: stomped, amount: { value: 1, stat: undefined } },
  ],
};

// Disruption damage. Bypasses barriers entirely. Rewards barrier-heavy players
// who think defensive play will carry them through the discharge phase.
const voidAnvil: Technique = {
  name: 'Void Anvil',
  icon: voidAnvilIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.0, stat: 'power' }, damageType: 'disruption' }],
};

export const pressureColossus: EnemyEntity = {
  name: 'Pressure Colossus',
  image,
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      // Builds Gravitational Mass stacks each cycle. The colossus becomes a fortress.
      name: 'Mass Accumulation',
      techniques: [
        massCompression,
        pressureCore,
        massCompression,
        coreStrike,
        massCompression,
        pressureCore,
        coreStrike,
        massCompression,
      ],
    },
    {
      // Discharge cycle: 3 voidDischarge casts drain the colossus's stored mass in sequence.
      // Entering with 10 stacks: 6.0x + 4.2x + 2.4x = 12.6x power from discharges alone.
      // Pressure Stomp debuffs the player before the final discharge.
      name: 'Void Discharge',
      techniques: [
        voidDischarge,
        colossalSlam,
        pressureStomp,
        voidAnvil,
        voidDischarge,
        colossalSlam,
        pressureStomp,
        voidDischarge,
      ],
    },
    {
      // Below 40% HP: the colossus stops cycling cleanly and begins firing erratically,
      // mixing fast stack generation with immediate discharge to maximize sustained damage.
      name: 'Crushing Form',
      techniques: [
        voidDischarge,
        voidAnvil,
        massCompression,
        colossalSlam,
        voidDischarge,
        pressureStomp,
        massCompression,
        voidDischarge,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Mass Accumulation' },
    { kind: 'single', stance: 'Void Discharge' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.4',
      stance: 'Crushing Form',
      repeatable: true,
    },
  ],
  drops: [
    { item: abyssalBone, chance: 0.6, amount: 2 },
    { item: abyssalScale, chance: 0.4, amount: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
