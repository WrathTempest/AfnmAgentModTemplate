import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawSpineForm.png';
import gravitationalMassIcon from '../../../../assets/monster/techniques/buff5.png';
import pressureStompIcon from '../../../../assets/monster/techniques/attack7.png';
import mawIcon1 from '../../../../assets/monster/techniques/attack14.png';
import mawIcon2 from '../../../../assets/monster/techniques/block10.png';
import mawIcon3 from '../../../../assets/monster/techniques/attack15.png';
import mawIcon4 from '../../../../assets/monster/techniques/attack16.png';
import mawIcon5 from '../../../../assets/monster/techniques/attack17.png';
import mawIcon6 from '../../../../assets/monster/techniques/attack18.png';
import mawIcon7 from '../../../../assets/monster/techniques/attack19.png';
import starRivenMawSpineFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawSpineForm-offensive.png';
import starRivenMawSpineFormHitImageAsset from '../../../../assets/monster/Star-RivenMawSpineForm-hit.png';

// Copied build: lifeFlourishing/pressureColossus.ts. Source stance order and effects are preserved.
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

const massCompression: Technique = {
  name: 'Mass Compression',
  icon: mawIcon1,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.8, stat: 'power' }, damageType: 'disruption' },
    { kind: 'buffSelf', buff: gravitationalMass, amount: { value: 2, stat: undefined } },
  ],
};

const pressureCore: Technique = {
  name: 'Pressure Core',
  icon: mawIcon2,
  type: 'none',
  effects: [
    { kind: 'barrier', amount: { value: 2.5, stat: 'power' } },
    { kind: 'buffSelf', buff: gravitationalMass, amount: { value: 1, stat: undefined } },
  ],
};

const coreStrike: Technique = {
  name: 'Core Strike',
  icon: mawIcon3,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.5, stat: 'power' } },
    { kind: 'buffSelf', buff: gravitationalMass, amount: { value: 1, stat: undefined } },
  ],
};

const voidDischarge: Technique = {
  name: 'Void Discharge',
  icon: mawIcon4,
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

const colossalSlam: Technique = {
  name: 'Colossal Slam',
  icon: mawIcon5,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.5, stat: 'power' } }],
};

const pressureStomp: Technique = {
  name: 'Pressure Stomp',
  icon: mawIcon6,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.5, stat: 'power' } },
    { kind: 'buffTarget', buff: stomped, amount: { value: 1, stat: undefined } },
  ],
};

const voidAnvil: Technique = {
  name: 'Void Anvil',
  icon: mawIcon7,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.0, stat: 'power' }, damageType: 'disruption' }],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, heavy jagged basalt spines along skull and back, blue-white fissures compressed between the plates, foreclaws driving downward as dark stone fragments break free, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Spine Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const meteorSpineBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Spine Form',
  image,
  hitImage: { image: starRivenMawSpineFormHitImageAsset, scale: 1 },
  offensiveImage: { image: starRivenMawSpineFormOffensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    { name: 'Mass Accumulation', techniques: [massCompression, pressureCore, massCompression] },
    { name: 'Void Discharge', techniques: [voidDischarge, colossalSlam, pressureStomp] },
    { name: 'Crushing Form', techniques: [voidDischarge, voidAnvil, massCompression] },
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
  hideFromCompendium: true,
  drops: [],
};

const meteorSpineMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Spine Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Mass Accumulation',
      techniques: [massCompression, pressureCore, massCompression, coreStrike],
    },
    { name: 'Void Discharge', techniques: [voidDischarge, colossalSlam, pressureStomp, voidAnvil] },
    {
      name: 'Crushing Form',
      techniques: [voidDischarge, voidAnvil, massCompression, colossalSlam],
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
  hideFromCompendium: true,
  drops: [],
};

const meteorSpineQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Spine Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Mass Accumulation',
      techniques: [massCompression, pressureCore, massCompression, coreStrike, massCompression],
    },
    {
      name: 'Void Discharge',
      techniques: [voidDischarge, colossalSlam, pressureStomp, voidAnvil, voidDischarge],
    },
    {
      name: 'Crushing Form',
      techniques: [voidDischarge, voidAnvil, massCompression, colossalSlam, voidDischarge],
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
  hideFromCompendium: true,
  drops: [],
};

const meteorSpineCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Spine Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Mass Accumulation',
      techniques: [
        massCompression,
        pressureCore,
        massCompression,
        coreStrike,
        massCompression,
        pressureCore,
      ],
    },
    {
      name: 'Void Discharge',
      techniques: [
        voidDischarge,
        colossalSlam,
        pressureStomp,
        voidAnvil,
        voidDischarge,
        colossalSlam,
      ],
    },
    {
      name: 'Crushing Form',
      techniques: [
        voidDischarge,
        voidAnvil,
        massCompression,
        colossalSlam,
        voidDischarge,
        pressureStomp,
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
  hideFromCompendium: true,
  drops: [],
};

const meteorSpinePillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Spine Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Mass Accumulation',
      techniques: [
        massCompression,
        pressureCore,
        massCompression,
        coreStrike,
        massCompression,
        pressureCore,
        coreStrike,
      ],
    },
    {
      name: 'Void Discharge',
      techniques: [
        voidDischarge,
        colossalSlam,
        pressureStomp,
        voidAnvil,
        voidDischarge,
        colossalSlam,
        pressureStomp,
      ],
    },
    {
      name: 'Crushing Form',
      techniques: [
        voidDischarge,
        voidAnvil,
        massCompression,
        colossalSlam,
        voidDischarge,
        pressureStomp,
        massCompression,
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
  hideFromCompendium: true,
  drops: [],
};

export const meteorSpineByRealm = {
  bodyForging: meteorSpineBodyForging,
  meridianOpening: meteorSpineMeridianOpening,
  qiCondensation: meteorSpineQiCondensation,
  coreFormation: meteorSpineCoreFormation,
  pillarCreation: meteorSpinePillarCreation,
};
