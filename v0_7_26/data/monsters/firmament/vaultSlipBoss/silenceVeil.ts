import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawVeilForm.png';
import voidBarrierIcon from '../../../../assets/monster/techniques/block2.png';
import siphonEnergyIcon from '../../../../assets/monster/techniques/buff5.png';
import mawIcon1 from '../../../../assets/monster/techniques/attack28.png';
import mawIcon2 from '../../../../assets/monster/techniques/block13.png';
import mawIcon3 from '../../../../assets/monster/techniques/buff8.png';
import mawIcon4 from '../../../../assets/monster/techniques/attack29.png';
import mawIcon5 from '../../../../assets/monster/techniques/attack30.png';
import mawIcon6 from '../../../../assets/monster/techniques/attack31.png';
import mawIcon7 from '../../../../assets/monster/techniques/attack32.png';
import starRivenMawVeilFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawVeilForm-offensive.png';
import starRivenMawVeilFormHitImageAsset from '../../../../assets/monster/Star-RivenMawVeilForm-hit.png';

// Copied build: fallenStar/voidSiphon.ts. Source stance order and effects are preserved.
const voidBarrier: Buff = {
  name: 'Void Barrier',
  icon: voidBarrierIcon,
  canStack: true,
  stats: {
    barrierMitigation: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

// Applied to the player; damageSelf resolves against that buff's owner.
const energyDrain: Buff = {
  name: 'Energy Drain',
  icon: siphonEnergyIcon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: 'stacks',
      },
      damageType: 'disruption',
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const voidStrike: Technique = {
  name: 'Void Strike',
  icon: mawIcon1,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

const createVoidBarrier: Technique = {
  name: 'Create Void Barrier',
  icon: mawIcon2,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: voidBarrier,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const reinforceBarrier: Technique = {
  name: 'Reinforce Barrier',
  icon: mawIcon3,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: voidBarrier,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const voidDrain: Technique = {
  name: 'Void Drain',
  icon: mawIcon4,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: voidBarrier.name,
      },
    },
  ],
};

const siphonEnergy: Technique = {
  name: 'Siphon Energy',
  icon: mawIcon5,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: energyDrain,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
};

const voidPulse: Technique = {
  name: 'Void Pulse',
  icon: mawIcon6,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
      damageType: 'disruption',
    },
  ],
};

const voidConsumption: Technique = {
  name: 'Void Consumption',
  icon: mawIcon7,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: voidBarrier.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: voidBarrier,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
  ],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, thin translucent black membrane draped from spine to forelegs, visible mandibles beneath the veil, dim white chest star and a dark circular barrier close around the body, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Veil Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const silenceVeilBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Veil Form',
  image,
  hitImage: { image: starRivenMawVeilFormHitImageAsset, scale: 1 },
  offensiveImage: { image: starRivenMawVeilFormOffensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    { name: 'barrier', techniques: [createVoidBarrier, voidStrike, reinforceBarrier] },
    { name: 'siphon', techniques: [siphonEnergy, voidStrike, voidPulse] },
    { name: 'consume', techniques: [voidConsumption, siphonEnergy, voidPulse] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'barrier',
    },
    {
      kind: 'single',
      stance: 'siphon',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const silenceVeilMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Veil Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    { name: 'barrier', techniques: [createVoidBarrier, voidStrike, reinforceBarrier, voidDrain] },
    { name: 'siphon', techniques: [siphonEnergy, voidStrike, voidPulse, siphonEnergy] },
    { name: 'consume', techniques: [voidConsumption, siphonEnergy, voidPulse, voidConsumption] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'barrier',
    },
    {
      kind: 'single',
      stance: 'siphon',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const silenceVeilQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Veil Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'barrier',
      techniques: [createVoidBarrier, voidStrike, reinforceBarrier, voidDrain, voidStrike],
    },
    { name: 'siphon', techniques: [siphonEnergy, voidStrike, voidPulse, siphonEnergy, voidDrain] },
    {
      name: 'consume',
      techniques: [voidConsumption, siphonEnergy, voidPulse, voidConsumption, siphonEnergy],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'barrier',
    },
    {
      kind: 'single',
      stance: 'siphon',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const silenceVeilCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Veil Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'barrier',
      techniques: [
        createVoidBarrier,
        voidStrike,
        reinforceBarrier,
        voidDrain,
        voidStrike,
        createVoidBarrier,
      ],
    },
    {
      name: 'siphon',
      techniques: [siphonEnergy, voidStrike, voidPulse, siphonEnergy, voidDrain, siphonEnergy],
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
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'barrier',
    },
    {
      kind: 'single',
      stance: 'siphon',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const silenceVeilPillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Veil Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'barrier',
      techniques: [
        createVoidBarrier,
        voidStrike,
        reinforceBarrier,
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
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'barrier',
    },
    {
      kind: 'single',
      stance: 'siphon',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

export const silenceVeilByRealm = {
  bodyForging: silenceVeilBodyForging,
  meridianOpening: silenceVeilMeridianOpening,
  qiCondensation: silenceVeilQiCondensation,
  coreFormation: silenceVeilCoreFormation,
  pillarCreation: silenceVeilPillarCreation,
};
