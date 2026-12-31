import { lifeFragment } from '../../items/treasure/lifeFragment';
import { progenitorStyle } from './progenitorStyle';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/yingMeihuaEcho.png';
import supportImage from '../../../assets/monster/yingMeihuaEcho-support.png';
import defensiveImage from '../../../assets/monster/yingMeihuaEcho-defensive.png';
import utilityImage from '../../../assets/monster/yingMeihuaEcho-utility.png';
import aggressiveImage from '../../../assets/monster/yingMeihuaEcho-aggressive.png';
import offensiveImage from '../../../assets/monster/yingMeihuaEcho-offensive.png';
import hitImage from '../../../assets/monster/yingMeihuaEcho-hit.png';
import { turtleInfusion } from '../../techniques/fist/4/turtleInfusion';
import { perfectDodge } from '../../techniques/fist/5/perfectDodge';
import { goldenTigerStrike } from '../../techniques/fist/5/goldenTigerStrike';
import { retreatingFlash } from '../../techniques/fist/4/retreatingFlash';
import { transcendFocus } from '../../techniques/fist/4/transcendFocus';
import { flickerFist } from '../../techniques/fist/5/flickerFist';
import { dragonInfusion } from '../../techniques/fist/3/dragonInfusion';
import { flow } from '../../techniques/fist/flow';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { visualiseSuccess } from '../../techniques/fist/1/visualiseSuccess';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { visualiseVictory } from '../../techniques/fist/2/visualiseVictory';
import { focusBlast } from '../../techniques/fist/2/focusBlast';
import { stabiliseInfusions } from '../../techniques/fist/6/stabiliseInfusions';
import { sealMeridian } from '../../techniques/fist/1/sealMeridian';
import { disruptDantian } from '../../techniques/fist/4/disruptDantian';
import { exposeMeridian } from '../../techniques/fist/5/exposeMeridian';
import { meridianWounding } from '../../techniques/fist/6/meridianWounding';
import { pinpointDetonation } from '../../techniques/fist/4/pinpointDetonation';
import { quickstep } from '../../techniques/fist/6/quickstep';
import { tigerInfusion } from '../../techniques/fist/6/tigerInfusion';
import { combatMeditation } from '../../techniques/fist/2/combatMeditation';
import { phoenixInfusion } from '../../techniques/fist/3/phoenixInfusion';
import { spinningKick } from '../../techniques/fist/3/spinningKick';
import { tornadoKick } from '../../techniques/fist/6/tornadoKick';
import { taowuStance } from '../../techniques/fist/spirit/6/taowuStance';
import { palmBlast } from '../../techniques/fist/1/palmBlast';

const _upgradedFlashing = techniqueFromKnown({
  name: flashingFootwork.name,
  mastery: [
    {
      name: 'tempHealth',
      tier: 'transcendent',
    },
    {
      name: 'defense',
      tier: 'transcendent',
    },
    {
      name: 'defense',
      tier: 'transcendent',
    },
    {
      name: 'maxStacks',
      tier: 'transcendent',
    },
  ],
});

export const yingMeihuaEcho: EnemyEntity = {
  name: 'Echo of Ying Meihua',
  image: image,
  supportImage: { image: supportImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+++',
  shardMult: 0,
  isCharacter: true,
  qiDroplets: 33,
  ...progenitorStyle('pillarCreation', {
    stances: [
      {
        name: 'First cycle',
        techniques: [
          'Turtle Infusion',
          'Crane Stance',
          'Backstep',
          'Combat Meditation',
          'Transcend Focus',
          'Flicker Fist',
          'Sacrificial Throw',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 0,
        },
      },
      {
        name: 'Second cycle',
        techniques: [
          'Turtle Infusion',
          'Backstep',
          'Flicker Fist',
          'Visualise Success',
          'Expose Meridian',
          'Visualise Reckoning',
          'Sacrificial Throw',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 1,
        },
      },
      {
        name: 'Third cycle',
        techniques: [
          'Turtle Infusion',
          'Backstep',
          'Flicker Fist',
          'Adamant Pulse',
          'Vital Harmony',
          'Golden Tiger Strike',
          'Sacrificial Throw',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 2,
        },
      },
      {
        name: 'Fourth cycle',
        techniques: [
          'Phoenix Infusion',
          'Backstep',
          'Martial Daze',
          'Flicker Fist',
          'Focus Blast',
          'Target Pressurepoint',
          'Rending Claw',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 3,
        },
      },
    ],
  }),
  clothing: { name: 'Ying Meihua Sash S (V)' },
  talismans: [{ name: 'Ying Meihua Insignia S (V)' }, { name: 'Winged Step Talisman S' }],
  statMultipliers: { hp: 1, power: 1 },
  drops: [],
  artefacts: [],
  pills: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      {
        name: 'Progenitor Resistance',
        icon: image,
        canStack: true,
        stats: {
          dr: {
            value: 100,
            stat: undefined,
          },
        },
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 3,
      },
    ],
  },
};

export const yingMeihuaEchoVI: EnemyEntity = {
  name: 'Echo of Ying Meihua',
  image: image,
  supportImage: { image: supportImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+',
  shardMult: 0,
  isCharacter: true,
  qiDroplets: 33,
  stances: [
    {
      name: 'setup1',
      techniques: [
        dragonInfusion,
        stabiliseInfusions,
        sealMeridian,
        disruptDantian,
        exposeMeridian,
        meridianWounding,
        _upgradedFlashing,
        visualiseSuccess,
      ],
    },
    {
      name: 'setup2',
      techniques: [
        turtleInfusion,
        stabiliseInfusions,
        pinpointDetonation,
        visualiseSuccess,
        visualiseSuccess,
        visualiseSuccess,
        quickstep,
        meridianWounding,
      ],
    },
    {
      name: 'setup3',
      techniques: [
        tigerInfusion,
        stabiliseInfusions,
        combatMeditation,
        visualiseSuccess,
        visualiseSuccess,
        visualiseSuccess,
        quickstep,
        meridianWounding,
      ],
    },
    {
      name: 'setup4',
      techniques: [
        phoenixInfusion,
        stabiliseInfusions,
        quickstep,
        flickerFist,
        perfectDodge,
        flickerFist,
        flashingFootwork,
        retreatingFlash,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        stabiliseInfusions,
        quickstep,
        _upgradedFlashing,
        visualiseVictory,
        meridianWounding,
        transcendFocus,
        spinningKick,
        spinningKick,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        tornadoKick,
        flickerFist,
        taowuStance,
        focusBlast,
        palmBlast,
        palmBlast,
        goldenTigerStrike,
        stabiliseInfusions,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
  ],
  rotationOverrides: [
    {
      condition: '1',
      kind: 'single',
      stance: 'setup1',
    },
    {
      condition: '1',
      kind: 'single',
      stance: 'setup2',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
  artefacts: [],
  pills: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      {
        name: 'Progenitor Resistance',
        icon: image,
        canStack: true,
        stats: {
          dr: {
            value: 100,
            stat: undefined,
          },
        },
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 3,
      },
      {
        ...flow,
        stacks: 18,
      },
    ],
  },
};
