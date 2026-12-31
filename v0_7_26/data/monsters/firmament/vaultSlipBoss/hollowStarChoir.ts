import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawChoirForm.png';
import { flag } from '../../../../util/flag';
import harmonicDiscordIcon from '../../../../assets/monster/techniques/buff9.png';
import celestialResonanceIcon from '../../../../assets/monster/techniques/buff2.png';
import counterharmonyIcon from '../../../../assets/monster/techniques/buff5.png';
import cosmicCacophonyIcon from '../../../../assets/monster/techniques/attackBig4.png';
import mawIcon1 from '../../../../assets/monster/techniques/attackBig2.png';
import mawIcon2 from '../../../../assets/monster/techniques/attackBig3.png';
import mawIcon3 from '../../../../assets/monster/techniques/block9.png';
import mawIcon4 from '../../../../assets/monster/techniques/buff3.png';
import mawIcon5 from '../../../../assets/monster/techniques/attackBig4.png';
import mawIcon6 from '../../../../assets/monster/techniques/attack11.png';
import mawIcon7 from '../../../../assets/monster/techniques/attack12.png';
import mawIcon8 from '../../../../assets/monster/techniques/attack13.png';
import starRivenMawChoirFormHitImageAsset from '../../../../assets/monster/Star-RivenMawChoirForm-hit.png';
import starRivenMawChoirFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawChoirForm-offensive.png';

// Copied build: fallenStar/celestialDiscordance.ts. Source stance order and effects are preserved.
const harmonicDiscord: Buff = {
  name: 'Harmonic Discord',
  icon: harmonicDiscordIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 60,
        stat: undefined,
      },
    },
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
};

const cosmicDiscord: Buff = {
  name: 'Cosmic Discord',
  icon: cosmicCacophonyIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 60,
        stat: undefined,
      },
    },
  },
  stacks: 1,
};

const celestialResonance: Buff = {
  name: 'Celestial Resonance',
  icon: celestialResonanceIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 1,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

const counterharmony: Buff = {
  name: 'Counter-harmony',
  icon: counterharmonyIcon,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const astralShard: Technique = {
  name: 'Astral Shard',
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

const dissonantWave: Technique = {
  name: 'Dissonant Wave',
  icon: mawIcon2,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: harmonicDiscord,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const celestialBarrier: Technique = {
  name: 'Celestial Barrier',
  icon: mawIcon3,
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
      buff: celestialResonance,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const harmonicShift: Technique = {
  name: 'Harmonic Shift',
  icon: mawIcon4,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: counterharmony,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const astralEcho: Technique = {
  name: 'Astral Echo',
  icon: mawIcon5,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const cosmicCacophony: Technique = {
  name: 'Cosmic Cacophony',
  icon: mawIcon6,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: celestialResonance.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: celestialResonance,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: harmonicDiscord,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const discordantPulse: Technique = {
  name: 'Discordant Pulse',
  icon: mawIcon7,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
      damageType: 'disruption',
    },
  ],
};

const celestialDisharmony: Technique = {
  name: 'Celestial Disharmony',
  icon: mawIcon8,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: harmonicDiscord,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: cosmicDiscord,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, three black rib arches raised like tuning forks around the chest star, six open mandibles projecting concentric cold-white sound rings, paired forked spines behind the skull, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Choir Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const hollowStarChoirBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Choir Form',
  image,
  offensiveImage: { image: starRivenMawChoirFormOffensiveImageAsset, scale: 1 },
  hitImage: { image: starRivenMawChoirFormHitImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    { name: 'dissonancePhase', techniques: [dissonantWave, astralShard, harmonicShift] },
    { name: 'harmonyPhase', techniques: [celestialBarrier, astralShard, astralEcho] },
    { name: 'cacophonyPhase', techniques: [discordantPulse, discordantPulse, celestialDisharmony] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'dissonancePhase',
    },
    {
      kind: 'single',
      stance: 'harmonyPhase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(celestialResonance.name)} >= 6 && ${flag(counterharmony.name)} >= 2`,
      stance: 'cacophonyPhase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const hollowStarChoirMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Choir Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'dissonancePhase',
      techniques: [dissonantWave, astralShard, harmonicShift, dissonantWave],
    },
    {
      name: 'harmonyPhase',
      techniques: [celestialBarrier, astralShard, astralEcho, celestialBarrier],
    },
    {
      name: 'cacophonyPhase',
      techniques: [discordantPulse, discordantPulse, celestialDisharmony, astralShard],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'dissonancePhase',
    },
    {
      kind: 'single',
      stance: 'harmonyPhase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(celestialResonance.name)} >= 6 && ${flag(counterharmony.name)} >= 2`,
      stance: 'cacophonyPhase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const hollowStarChoirQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Choir Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'dissonancePhase',
      techniques: [dissonantWave, astralShard, harmonicShift, dissonantWave, astralShard],
    },
    {
      name: 'harmonyPhase',
      techniques: [celestialBarrier, astralShard, astralEcho, celestialBarrier, harmonicShift],
    },
    {
      name: 'cacophonyPhase',
      techniques: [
        discordantPulse,
        discordantPulse,
        celestialDisharmony,
        astralShard,
        discordantPulse,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'dissonancePhase',
    },
    {
      kind: 'single',
      stance: 'harmonyPhase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(celestialResonance.name)} >= 6 && ${flag(counterharmony.name)} >= 2`,
      stance: 'cacophonyPhase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const hollowStarChoirCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Choir Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'dissonancePhase',
      techniques: [
        dissonantWave,
        astralShard,
        harmonicShift,
        dissonantWave,
        astralShard,
        celestialBarrier,
      ],
    },
    {
      name: 'harmonyPhase',
      techniques: [
        celestialBarrier,
        astralShard,
        astralEcho,
        celestialBarrier,
        harmonicShift,
        astralShard,
      ],
    },
    {
      name: 'cacophonyPhase',
      techniques: [
        discordantPulse,
        discordantPulse,
        celestialDisharmony,
        astralShard,
        discordantPulse,
        astralEcho,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'dissonancePhase',
    },
    {
      kind: 'single',
      stance: 'harmonyPhase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(celestialResonance.name)} >= 6 && ${flag(counterharmony.name)} >= 2`,
      stance: 'cacophonyPhase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const hollowStarChoirPillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Choir Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'dissonancePhase',
      techniques: [
        dissonantWave,
        astralShard,
        harmonicShift,
        dissonantWave,
        astralShard,
        celestialBarrier,
        astralEcho,
      ],
    },
    {
      name: 'harmonyPhase',
      techniques: [
        celestialBarrier,
        astralShard,
        astralEcho,
        celestialBarrier,
        harmonicShift,
        astralShard,
        astralEcho,
      ],
    },
    {
      name: 'cacophonyPhase',
      techniques: [
        discordantPulse,
        discordantPulse,
        celestialDisharmony,
        astralShard,
        discordantPulse,
        astralEcho,
        cosmicCacophony,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'dissonancePhase',
    },
    {
      kind: 'single',
      stance: 'harmonyPhase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(celestialResonance.name)} >= 6 && ${flag(counterharmony.name)} >= 2`,
      stance: 'cacophonyPhase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

export const hollowStarChoirByRealm = {
  bodyForging: hollowStarChoirBodyForging,
  meridianOpening: hollowStarChoirMeridianOpening,
  qiCondensation: hollowStarChoirQiCondensation,
  coreFormation: hollowStarChoirCoreFormation,
  pillarCreation: hollowStarChoirPillarCreation,
};
