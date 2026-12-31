import { EnemyEntity, Technique } from '../../../types';

import image from '../../../assets/npc/creator.png';
import offensiveImage from '../../../assets/npc/creator-offensive.png';
import hitImage from '../../../assets/npc/creator-hit.png';

import { moonrise } from '../../techniques/celestial/1/moonrise';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { harmonicAttunement } from '../../techniques/celestial/5/harmonicAttunement';
import { moonlight, sunlight } from '../../techniques/celestial/celestial';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { metalShard } from '../../techniques/weapon/weapon';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { suppressingGale } from '../../techniques/cloud/2/suppressingGale';
import { unveilTheSkies } from '../../techniques/dual/4/mysticalRegion/unveilTheSkies';
import { clouds } from '../../techniques/cloud/cloud';
import { visualiseSuccess } from '../../techniques/fist/1/visualiseSuccess';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { concentrateForce } from '../../techniques/fist/5/concentrateForce';
import { baihuStance } from '../../techniques/fist/5/baihuStance';
import { flow } from '../../techniques/fist/flow';
import { symbioticGrowth } from '../../techniques/blossom/3/symbioticGrowth';
import { fatalFlora } from '../../techniques/blossom/blossom';
import { internalFocus } from '../../techniques/blood/4/internalFocus';
import { crimsonPerfection } from '../../techniques/blood/3/crimsonPerfection';
import { bloodReinforcement } from '../../techniques/blood/blood';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { sixfoldResonanceStance } from '../../techniques/origin/sixfoldResonanceStance';
import { nightimeFury } from '../../techniques/celestial/3/nightimeFury';
import { shieldingSunlight } from '../../techniques/celestial/5/shieldingSunlight';
import { soothingMoonlight } from '../../techniques/celestial/5/soothingMoonlight';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { celestialForge } from '../../techniques/dual/5/mysticalRegion/celestialForge';
import { radiantRose } from '../../techniques/blossom/2/radiantRose';
import { viciousBloom } from '../../techniques/blossom/5/viciousBloom';
import { galeShroud } from '../../techniques/cloud/2/galeShroud';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { profaneStability } from '../../techniques/blood/5/profaneStability';
import { arterialEjection } from '../../techniques/blood/1/arterialEjection';
import { megavolt } from '../../techniques/cloud/3/megavolt';
import { forgeBloodBlade } from '../../techniques/dual/5/mysticalRegion/forgeBloodBlade';

const celestialFinisher: Technique = {
  name: 'It began in the heavens',
  icon: harmonicAttunement.icon,
  type: 'celestial',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'It began in the heavens',
        icon: harmonicAttunement.icon,
        canStack: false,
        stats: undefined,
        tooltip: 'After each technique the heavens rotate.',
        beforeTechniqueEffects: [
          {
            kind: 'consumeSelf',
            buff: sunlight,
            amount: {
              value: 1,
              stat: undefined,
              scaling: sunlight.name,
            },
          },
          {
            kind: 'consumeSelf',
            buff: moonlight,
            amount: {
              value: 1,
              stat: undefined,
              scaling: moonlight.name,
            },
          },
          {
            kind: 'buffSelf',
            buff: sunlight,
            amount: {
              value: 1,
              stat: undefined,
              scaling: moonlight.name,
            },
          },
          {
            kind: 'buffSelf',
            buff: moonlight,
            amount: {
              value: 1,
              stat: undefined,
              scaling: sunlight.name,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const weaponFinisher: Technique = {
  name: 'Then the world was forged',
  icon: igniteFurnace.icon,
  type: 'weapon',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Then the world was forged',
        icon: igniteFurnace.icon,
        canStack: false,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: {
              value: 9,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const cloudFinisher: Technique = {
  name: 'Power gathered',
  icon: unveilTheSkies.icon,
  type: 'cloud',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Power gathered',
        icon: unveilTheSkies.icon,
        canStack: false,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: clouds,
            amount: {
              value: 2,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const fistFinisher: Technique = {
  name: 'And infused the beasts with strength',
  icon: baihuStance.icon,
  type: 'fist',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'And infused the beasts with strength',
        icon: baihuStance.icon,
        canStack: false,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const blossomFinisher: Technique = {
  name: 'Life flourished against adversity',
  icon: symbioticGrowth.icon,
  type: 'blossom',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Life flourished against adversity',
        icon: symbioticGrowth.icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: fatalFlora,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const bloodFinisher: Technique = {
  name: 'And their blood sang to ascend',
  icon: crimsonPerfection.icon,
  type: 'blood',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'And their blood sang to ascend',
        icon: crimsonPerfection.icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReinforcement,
            amount: {
              value: 6,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const creatorEchoV: EnemyEntity = {
  name: '?????????',
  image,
  imageScale: 1,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  supportImage: { image: offensiveImage, scale: 1 },
  defensiveImage: { image: offensiveImage, scale: 1 },
  utilityImage: { image: offensiveImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong++++',
  isCharacter: true,
  stances: [
    {
      name: 'celestial',
      techniques: [
        sixfoldResonanceStance,
        moonrise,
        nightimeFury,
        shieldingSunlight,
        moonrise,
        soothingMoonlight,
        celestialFinisher,
      ],
    },
    {
      name: 'weapon',
      techniques: [
        sixfoldResonanceStance,
        hammerFoe,
        forgeFleetingShield,
        hammerFoe,
        hammerAnvil,
        forgeDancingSword,
        weaponFinisher,
      ],
    },
    {
      name: 'cloud',
      techniques: [
        sixfoldResonanceStance,
        gatherClouds,
        galeShroud,
        gatherClouds,
        suppressingGale,
        suppressingGale,
        cloudFinisher,
      ],
    },
    {
      name: 'fist',
      techniques: [
        sixfoldResonanceStance,
        craneStance,
        flashingFootwork,
        visualiseSuccess,
        visualiseSuccess,
        concentrateForce,
        fistFinisher,
      ],
    },
    {
      name: 'blossom',
      techniques: [
        sixfoldResonanceStance,
        ironRose,
        radiantRose,
        ironRose,
        radiantRose,
        ironRose,
        blossomFinisher,
      ],
    },
    {
      name: 'blood',
      techniques: [
        sixfoldResonanceStance,
        clottedBarrier,
        arterialEjection,
        profaneStability,
        arterialEjection,
        internalFocus,
        bloodFinisher,
      ],
    },
    {
      name: 'origin',
      techniques: [
        sixfoldResonanceStance,
        celestialForge,
        heavenlyEnhancement,
        viciousBloom,
        visualiseSuccess,
        forgeBloodBlade,
        megavolt,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'origin',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'celestial',
      condition: '1',
    },
    {
      kind: 'single',
      stance: 'weapon',
      condition: '1',
    },
    {
      kind: 'single',
      stance: 'cloud',
      condition: '1',
    },
    {
      kind: 'single',
      stance: 'fist',
      condition: '1',
    },
    {
      kind: 'single',
      stance: 'blossom',
      condition: '1',
    },
    {
      kind: 'single',
      stance: 'blood',
      condition: '1',
    },
  ],
  drops: [],
  statMultipliers: {
    hp: 2,
  },
};
