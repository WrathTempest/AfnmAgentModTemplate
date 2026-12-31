import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/yumao.png';
import defensiveImage from '../../../assets/monster/yumao-defensive.png';
import offensiveImage from '../../../assets/monster/yumao-offensive.png';
import hitImage from '../../../assets/monster/yumao-hit.png';
import plumageIcon from '../../../assets/monster/techniques/buff6.png';
import featherIcon from '../../../assets/monster/techniques/feather.png';
import divineShieldIcon from '../../../assets/monster/techniques/block2.png';
import featherStormIcon from '../../../assets/monster/techniques/buff8.png';
import celestialJudgmentIcon from '../../../assets/monster/techniques/buff5.png';
import galeIcon from '../../../assets/monster/techniques/attack3.png';
import windSlashIcon from '../../../assets/monster/techniques/attack2.png';
import barriageIcon from '../../../assets/monster/techniques/attack7.png';
import cycloneIcon from '../../../assets/monster/techniques/attackBig3.png';
import moltingIcon from '../../../assets/monster/techniques/buff7.png';
import airborneIcon from '../../../assets/monster/techniques/block3.png';
import breezeIcon from '../../../assets/monster/techniques/buff1.png';
import reinforcementIcon from '../../../assets/monster/techniques/buff3.png';
import updraftIcon from '../../../assets/monster/techniques/buff10.png';
import renewalIcon from '../../../assets/monster/techniques/block1.png';
import sanctuaryIcon from '../../../assets/monster/techniques/buff4.png';
import dominanceIcon from '../../../assets/monster/techniques/buff9.png';
import radiantIcon from '../../../assets/monster/techniques/attack5.png';
import novaIcon from '../../../assets/monster/techniques/attack10.png';
import lightIcon from '../../../assets/monster/techniques/attack8.png';
import wrathIcon from '../../../assets/monster/techniques/attackBig2.png';
import heavenlyIcon from '../../../assets/monster/techniques/attackBig4.png';
import finalRadianceIcon from '../../../assets/monster/techniques/attackBig.png';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { divinePlumeEssence } from '../../items/material/divinePlumeEssence';

// Buffs
const plumage: Buff = {
  name: 'Divine Plumage',
  icon: plumageIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.6,
        stat: 'power',
      },
    },
  },
  stacks: 1,
  combatImage: {
    position: 'scatter',
    image: featherIcon,
  },
};

const divineShield: Buff = {
  name: 'Divine Shield',
  icon: divineShieldIcon,
  canStack: false,
  stats: {
    protection: {
      value: 20,
      stat: undefined,
    },
  },
  stacks: 1,
};

const featherStorm: Buff = {
  name: 'Feather Storm',
  icon: featherStormIcon,
  canStack: true,
  stats: {},
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.15,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const celestialJudgment: Buff = {
  name: 'Celestial Judgment',
  icon: celestialJudgmentIcon,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

// Phase 1: Techniques - Plumage Gathering
const featherGale: Technique = {
  name: 'Feather Gale',
  icon: galeIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: featherStorm,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const plumeGathering: Technique = {
  name: 'Plume Gathering',
  icon: plumageIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'buffSelf',
      buff: plumage,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const windSlash: Technique = {
  name: 'Wind Slash',
  icon: windSlashIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const featherBarrage: Technique = {
  name: 'Feather Barrage',
  icon: barriageIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
      hits: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

const cyclonePush: Technique = {
  name: 'Cyclone Push',
  icon: cycloneIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: featherStorm,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const downyFortification: Technique = {
  name: 'Downy Fortification',
  icon: divineShieldIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: divineShield,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const moltingStrike: Technique = {
  name: 'Molting Strike',
  icon: moltingIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: plumage.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: plumage,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Phase 2: Techniques - Ascension
const airborneBarrier: Technique = {
  name: 'Airborne Barrier',
  icon: airborneIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 3.0,
        stat: 'power',
      },
    },
  ],
};

const rejuvenatingBreeze: Technique = {
  name: 'Rejuvenating Breeze',
  icon: breezeIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 2.0,
        stat: 'power',
      },
    },
  ],
};

const featherReinforcement: Technique = {
  name: 'Feather Reinforcement',
  icon: reinforcementIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'buffSelf',
      buff: plumage,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: divineShield,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const updraft: Technique = {
  name: 'Updraft',
  icon: updraftIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2.0,
        stat: 'power',
      },
    },
  ],
};

const windborneRenewal: Technique = {
  name: 'Windborne Renewal',
  icon: renewalIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.0,
        stat: 'power',
        scaling: plumage.name,
      },
    },
  ],
};

const floatingSanctuary: Technique = {
  name: 'Floating Sanctuary',
  icon: sanctuaryIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: divineShield,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const aerialDominance: Technique = {
  name: 'Aerial Dominance',
  icon: dominanceIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'buffSelf',
      buff: plumage,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

// Phase 3: Techniques - Celestial Radiance
const applyJudgment: Technique = {
  name: 'Celestial Judgment',
  icon: celestialJudgmentIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'buffTarget',
      buff: celestialJudgment,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const radiantPlumeStrike: Technique = {
  name: 'Radiant Plume Strike',
  icon: radiantIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: plumage.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: plumage,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const featherNova: Technique = {
  name: 'Feather Nova',
  icon: novaIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
      hits: {
        value: 7,
        stat: undefined,
      },
    },
  ],
};

const divineLight: Technique = {
  name: 'Divine Light',
  icon: lightIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const angelicWrath: Technique = {
  name: 'Angelic Wrath',
  icon: wrathIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: celestialJudgment,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const heavenlyFeatherStorm: Technique = {
  name: 'Heavenly Feather Storm',
  icon: heavenlyIcon,
  type: 'celestial',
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
      buff: featherStorm,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const finalRadiance: Technique = {
  name: 'Final Radiance',
  icon: finalRadianceIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.75,
        stat: 'power',
        scaling: plumage.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: plumage,
      amount: {
        value: 1,
        stat: undefined,
        scaling: plumage.name,
      },
    },
  ],
};

export const yumao: EnemyEntity = {
  name: 'Yumao',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong+',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'plumagegathering',
      techniques: [
        featherGale,
        plumeGathering,
        windSlash,
        featherBarrage,
        cyclonePush,
        downyFortification,
        moltingStrike,
      ],
    },
    {
      name: 'ascension',
      techniques: [
        airborneBarrier,
        rejuvenatingBreeze,
        featherReinforcement,
        updraft,
        windborneRenewal,
        floatingSanctuary,
        aerialDominance,
      ],
    },
    {
      name: 'celestialradiance',
      techniques: [
        applyJudgment,
        radiantPlumeStrike,
        featherNova,
        divineLight,
        angelicWrath,
        heavenlyFeatherStorm,
        finalRadiance,
      ],
    },
  ],
  puppetStances: {
    lifeFlourishing: [
      {
        name: 'plumagegathering',
        techniques: [
          featherGale,
          plumeGathering,
          windSlash,
          featherBarrage,
          cyclonePush,
          downyFortification,
          windSlash,
          moltingStrike,
        ],
      },
      {
        name: 'ascension',
        techniques: [
          airborneBarrier,
          rejuvenatingBreeze,
          featherReinforcement,
          updraft,
          windborneRenewal,
          floatingSanctuary,
          featherReinforcement,
          aerialDominance,
        ],
      },
      {
        name: 'celestialradiance',
        techniques: [
          applyJudgment,
          radiantPlumeStrike,
          featherNova,
          divineLight,
          angelicWrath,
          heavenlyFeatherStorm,
          featherNova,
          finalRadiance,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'plumagegathering',
        techniques: [
          featherGale,
          plumeGathering,
          windSlash,
          featherBarrage,
          cyclonePush,
          downyFortification,
          windSlash,
          featherBarrage,
          moltingStrike,
        ],
      },
      {
        name: 'ascension',
        techniques: [
          airborneBarrier,
          rejuvenatingBreeze,
          featherReinforcement,
          updraft,
          windborneRenewal,
          floatingSanctuary,
          featherReinforcement,
          rejuvenatingBreeze,
          aerialDominance,
        ],
      },
      {
        name: 'celestialradiance',
        techniques: [
          applyJudgment,
          radiantPlumeStrike,
          featherNova,
          divineLight,
          angelicWrath,
          heavenlyFeatherStorm,
          featherNova,
          divineLight,
          finalRadiance,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'plumagegathering',
        techniques: [
          featherGale,
          plumeGathering,
          windSlash,
          featherBarrage,
          cyclonePush,
          downyFortification,
          windSlash,
          featherBarrage,
          cyclonePush,
          moltingStrike,
        ],
      },
      {
        name: 'ascension',
        techniques: [
          airborneBarrier,
          rejuvenatingBreeze,
          featherReinforcement,
          updraft,
          windborneRenewal,
          floatingSanctuary,
          featherReinforcement,
          rejuvenatingBreeze,
          airborneBarrier,
          aerialDominance,
        ],
      },
      {
        name: 'celestialradiance',
        techniques: [
          applyJudgment,
          radiantPlumeStrike,
          featherNova,
          divineLight,
          angelicWrath,
          heavenlyFeatherStorm,
          featherNova,
          divineLight,
          angelicWrath,
          finalRadiance,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'plumagegathering',
        techniques: [
          featherGale,
          plumeGathering,
          windSlash,
          featherBarrage,
          cyclonePush,
          downyFortification,
          windSlash,
          featherBarrage,
          cyclonePush,
          moltingStrike,
          moltingStrike,
        ],
      },
      {
        name: 'ascension',
        techniques: [
          airborneBarrier,
          rejuvenatingBreeze,
          featherReinforcement,
          updraft,
          windborneRenewal,
          floatingSanctuary,
          featherReinforcement,
          rejuvenatingBreeze,
          airborneBarrier,
          windborneRenewal,
          aerialDominance,
        ],
      },
      {
        name: 'celestialradiance',
        techniques: [
          applyJudgment,
          radiantPlumeStrike,
          featherNova,
          divineLight,
          angelicWrath,
          heavenlyFeatherStorm,
          featherNova,
          divineLight,
          angelicWrath,
          heavenlyFeatherStorm,
          finalRadiance,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'plumagegathering',
    },
    {
      kind: 'single',
      stance: 'ascension',
    },
    {
      kind: 'single',
      stance: 'celestialradiance',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp*0.25',
      stance: 'celestialradiance',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp*0.5',
      stance: 'ascension',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      amount: 2,
      chance: 1,
    },
    {
      item: divinePlumeEssence,
      amount: 1,
      chance: 1,
    },
    {
      item: pillarFragment,
      chance: 1,
      amount: 3,
    },
  ],
};

export const yumaoEmperor: EnemyEntity = {
  ...yumao,
  name: yumao.name + ' Emperor',
  imageScale: 1.8,
  statMultipliers: {
    power: 2,
    hp: 2,
  },
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      chance: 1,
      amount: 2,
    },
    {
      item: divinePlumeEssence,
      chance: 1,
      amount: 2,
    },
    {
      item: pillarFragment,
      chance: 1,
      amount: 5,
    },
  ],
};
