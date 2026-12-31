import { lifeFragment } from '../../items/treasure/lifeFragment';
// LF variant of voidSiphon. Same Build-Consume + Lockpicker core (Void
// Barrier with barrierMitigation scaling, Energy Drain debuff causes
// player chip on technique use), extended stances. New twist: Recursive
// Siphon. Each time Energy Drain bites the player on the round end, the
// Siphon gains a Void Barrier stack. The longer the player drags the
// fight, the harder the Siphon's barrier becomes to chew.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import voidBarrierIcon from '../../../assets/monster/techniques/block2.png';
import voidDrainIcon from '../../../assets/monster/techniques/attack7.png';
import siphonEnergyIcon from '../../../assets/monster/techniques/buff5.png';
import voidStrikeIcon from '../../../assets/monster/techniques/attack3.png';
import voidPulseIcon from '../../../assets/monster/techniques/attackBig.png';
import barrierReinforceIcon from '../../../assets/monster/techniques/buff1.png';
import recursiveIcon from '../../../assets/monster/techniques/buff7.png';

import image from '../../../assets/monster/voidSiphon.png';
import defensiveImage from '../../../assets/monster/voidSiphon-defensive.png';
import offensiveImage from '../../../assets/monster/voidSiphon-offensive.png';
import hitImage from '../../../assets/monster/voidSiphon-hit.png';

const voidBarrier: Buff = {
  name: 'Void Barrier',
  icon: voidBarrierIcon,
  canStack: true,
  stats: {
    barrierMitigation: { value: 1, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

// LF twist: each round adds a stack of Void Barrier to the Siphon if active.
const recursiveSiphon: Buff = {
  name: 'Recursive Siphon',
  icon: recursiveIcon,
  canStack: false,
  stats: {},
  onRoundEffects: [{ kind: 'buffSelf', buff: voidBarrier, amount: { value: 1, stat: undefined } }],
  stacks: 1,
};

const energyDrain: Buff = {
  name: 'Energy Drain',
  icon: siphonEnergyIcon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.4, stat: 'power', scaling: 'stacks' },
      damageType: 'disruption',
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const voidStrike: Technique = {
  name: 'Void Strike',
  icon: voidStrikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.4, stat: 'power' } }],
};

const createVoidBarrier: Technique = {
  name: 'Create Void Barrier',
  icon: voidBarrierIcon,
  type: 'none',
  effects: [
    { kind: 'barrier', amount: { value: 1.2, stat: 'power' } },
    { kind: 'buffSelf', buff: voidBarrier, amount: { value: 1, stat: undefined } },
  ],
};

const reinforceBarrier: Technique = {
  name: 'Reinforce Barrier',
  icon: barrierReinforceIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: voidBarrier, amount: { value: 2, stat: undefined } }],
};

const voidDrain: Technique = {
  name: 'Void Drain',
  icon: voidDrainIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.45, stat: 'power', scaling: voidBarrier.name } }],
};

const siphonEnergy: Technique = {
  name: 'Siphon Energy',
  icon: siphonEnergyIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.8, stat: 'power' } },
    { kind: 'buffTarget', buff: energyDrain, amount: { value: 1, stat: undefined } },
    { kind: 'heal', amount: { value: 0.3, stat: 'power' } },
  ],
};

const voidPulse: Technique = {
  name: 'Void Pulse',
  icon: voidPulseIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.9, stat: 'power' } },
    { kind: 'damage', amount: { value: 1.6, stat: 'power' }, damageType: 'disruption' },
  ],
};

// LF-only: arms Recursive Siphon for the rest of the fight.
const enterRecursion: Technique = {
  name: 'Enter Recursion',
  icon: recursiveIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: recursiveSiphon, amount: { value: 1, stat: undefined } },
    { kind: 'barrier', amount: { value: 1.5, stat: 'power' } },
  ],
};

const voidConsumption: Technique = {
  name: 'Void Consumption',
  icon: voidDrainIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.55, stat: 'power', scaling: voidBarrier.name } },
    { kind: 'consumeSelf', buff: voidBarrier, amount: { value: 3, stat: undefined } },
    { kind: 'heal', amount: { value: 0.4, stat: 'power' } },
  ],
};

export const lfVoidSiphon: EnemyEntity = {
  name: 'Void Siphon',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.4,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'barrier',
      techniques: [
        createVoidBarrier,
        voidStrike,
        reinforceBarrier,
        enterRecursion,
        voidDrain,
        voidStrike,
        createVoidBarrier,
        reinforceBarrier,
      ],
    },
    {
      name: 'siphon',
      techniques: [
        siphonEnergy,
        voidStrike,
        voidPulse,
        siphonEnergy,
        voidDrain,
        siphonEnergy,
        voidStrike,
        voidPulse,
      ],
    },
    {
      name: 'consume',
      techniques: [
        voidConsumption,
        siphonEnergy,
        voidPulse,
        voidConsumption,
        siphonEnergy,
        voidDrain,
        voidStrike,
        voidConsumption,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'barrier' },
    { kind: 'single', stance: 'siphon' },
    { kind: 'single', stance: 'consume' },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
