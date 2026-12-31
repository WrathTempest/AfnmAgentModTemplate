import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawEchoForm.png';
import { flag } from '../../../../util/flag';
import fiberIcon from '../../../../assets/monster/techniques/buff6.png';
import pulseIcon from '../../../../assets/monster/techniques/attack5.png';
import mawIcon1 from '../../../../assets/monster/techniques/attack10.png';
import mawIcon2 from '../../../../assets/monster/techniques/attack2.png';
import mawIcon3 from '../../../../assets/monster/techniques/buff2.png';
import mawIcon4 from '../../../../assets/monster/techniques/block6.png';
import mawIcon5 from '../../../../assets/monster/techniques/attack3.png';
import mawIcon6 from '../../../../assets/monster/techniques/block7.png';
import starRivenMawEchoFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawEchoForm-offensive.png';
import starRivenMawEchoFormHitImageAsset from '../../../../assets/monster/Star-RivenMawEchoForm-hit.png';

// Copied build: soulshard/heartFiberConstruct.ts. Source stance order and effects are preserved.
const heartFiberBuff: Buff = {
  name: 'Heart Fiber Resonance',
  icon: fiberIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.02,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const fiberShock: Buff = {
  name: 'Fiber Shock',
  icon: pulseIcon,
  canStack: false,
  stats: {
    vulnerability: {
      value: 15,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const fiberExtraction: Technique = {
  name: 'Fiber Extraction',
  icon: mawIcon1,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: heartFiberBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const pulseStrike: Technique = {
  name: 'Pulse Strike',
  icon: mawIcon2,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: heartFiberBuff.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: heartFiberBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: fiberShock,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const fiberWeave: Technique = {
  name: 'Fiber Weave',
  icon: mawIcon3,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: heartFiberBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const fiberMend: Technique = {
  name: 'Fiber Mend',
  icon: mawIcon4,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: heartFiberBuff.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: heartFiberBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const threadStorm: Technique = {
  name: 'Thread Storm',
  icon: mawIcon5,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: heartFiberBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const vitalStitch: Technique = {
  name: 'Vital Stitch',
  icon: mawIcon6,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      buff: heartFiberBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, black ribs curved around the white chest star like a cradle, pale-blue threads stitching cracked ribs together, three faint afterimages of the same ribcage nested behind it, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Echo Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const echoCradleBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Echo Form',
  image,
  hitImage: { image: starRivenMawEchoFormHitImageAsset, scale: 1 },
  offensiveImage: { image: starRivenMawEchoFormOffensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    { name: 'weave', techniques: [fiberExtraction, fiberWeave, fiberExtraction] },
    { name: 'pulse', techniques: [pulseStrike, threadStorm, fiberExtraction] },
    { name: 'sustain', techniques: [fiberMend, threadStorm, fiberExtraction] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'weave' },
    { kind: 'single', stance: 'pulse' },
    { kind: 'single', stance: 'weave' },
  ],
  rotationOverrides: [
    { kind: 'single', condition: 'hp < maxhp * 0.4', stance: 'sustain', repeatable: true },
    { kind: 'single', condition: `${flag(heartFiberBuff.name)} >= 6`, stance: 'pulse' },
  ],
  hideFromCompendium: true,
  drops: [],
};

const echoCradleMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Echo Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    { name: 'weave', techniques: [fiberExtraction, fiberWeave, fiberExtraction, threadStorm] },
    { name: 'pulse', techniques: [pulseStrike, threadStorm, fiberExtraction, pulseStrike] },
    { name: 'sustain', techniques: [fiberMend, threadStorm, fiberExtraction, vitalStitch] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'weave' },
    { kind: 'single', stance: 'pulse' },
    { kind: 'single', stance: 'weave' },
  ],
  rotationOverrides: [
    { kind: 'single', condition: 'hp < maxhp * 0.4', stance: 'sustain', repeatable: true },
    { kind: 'single', condition: `${flag(heartFiberBuff.name)} >= 6`, stance: 'pulse' },
  ],
  hideFromCompendium: true,
  drops: [],
};

const echoCradleQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Echo Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'weave',
      techniques: [fiberExtraction, fiberWeave, fiberExtraction, threadStorm, fiberExtraction],
    },
    {
      name: 'pulse',
      techniques: [pulseStrike, threadStorm, fiberExtraction, pulseStrike, threadStorm],
    },
    {
      name: 'sustain',
      techniques: [fiberMend, threadStorm, fiberExtraction, vitalStitch, fiberWeave],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'weave' },
    { kind: 'single', stance: 'pulse' },
    { kind: 'single', stance: 'weave' },
  ],
  rotationOverrides: [
    { kind: 'single', condition: 'hp < maxhp * 0.4', stance: 'sustain', repeatable: true },
    { kind: 'single', condition: `${flag(heartFiberBuff.name)} >= 6`, stance: 'pulse' },
  ],
  hideFromCompendium: true,
  drops: [],
};

const echoCradleCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Echo Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'weave',
      techniques: [
        fiberExtraction,
        fiberWeave,
        fiberExtraction,
        threadStorm,
        fiberExtraction,
        threadStorm,
      ],
    },
    {
      name: 'pulse',
      techniques: [pulseStrike, threadStorm, fiberExtraction, pulseStrike, threadStorm, fiberWeave],
    },
    {
      name: 'sustain',
      techniques: [fiberMend, threadStorm, fiberExtraction, vitalStitch, fiberWeave, threadStorm],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'weave' },
    { kind: 'single', stance: 'pulse' },
    { kind: 'single', stance: 'weave' },
  ],
  rotationOverrides: [
    { kind: 'single', condition: 'hp < maxhp * 0.4', stance: 'sustain', repeatable: true },
    { kind: 'single', condition: `${flag(heartFiberBuff.name)} >= 6`, stance: 'pulse' },
  ],
  hideFromCompendium: true,
  drops: [],
};

const echoCradlePillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Echo Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'weave',
      techniques: [
        fiberExtraction,
        fiberWeave,
        fiberExtraction,
        threadStorm,
        fiberExtraction,
        threadStorm,
        fiberWeave,
      ],
    },
    {
      name: 'pulse',
      techniques: [
        pulseStrike,
        threadStorm,
        fiberExtraction,
        pulseStrike,
        threadStorm,
        fiberWeave,
        fiberExtraction,
      ],
    },
    {
      name: 'sustain',
      techniques: [
        fiberMend,
        threadStorm,
        fiberExtraction,
        vitalStitch,
        fiberWeave,
        threadStorm,
        fiberExtraction,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'weave' },
    { kind: 'single', stance: 'pulse' },
    { kind: 'single', stance: 'weave' },
  ],
  rotationOverrides: [
    { kind: 'single', condition: 'hp < maxhp * 0.4', stance: 'sustain', repeatable: true },
    { kind: 'single', condition: `${flag(heartFiberBuff.name)} >= 6`, stance: 'pulse' },
  ],
  hideFromCompendium: true,
  drops: [],
};

export const echoCradleByRealm = {
  bodyForging: echoCradleBodyForging,
  meridianOpening: echoCradleMeridianOpening,
  qiCondensation: echoCradleQiCondensation,
  coreFormation: echoCradleCoreFormation,
  pillarCreation: echoCradlePillarCreation,
};
