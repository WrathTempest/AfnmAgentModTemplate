import { EnemyEntity, Stance } from '../../../types/entity';

import image from '../../../assets/monster/founderEcho.png';
import defensiveImage from '../../../assets/monster/founderEcho-defensive.png';
import aggressiveImage from '../../../assets/monster/founderEcho-aggressive.png';
import hitImage from '../../../assets/monster/founderEcho-hit.png';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { transcendFocus } from '../../techniques/fist/4/transcendFocus';
import { crashingMountain } from '../../techniques/fist/2/crashingMountain';
import { foundersMarkTrophy } from '../../items/trophies/foundersMarkTrophy';
import { turtleInfusion } from '../../techniques/fist/4/turtleInfusion';
import { visualiseVictory } from '../../techniques/fist/2/visualiseVictory';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { backstep } from '../../techniques/fist/2/backstep';
import { retreatingFlash } from '../../techniques/fist/4/retreatingFlash';
import { phoenixInfusion } from '../../techniques/fist/3/phoenixInfusion';
import { palmBlast } from '../../techniques/fist/1/palmBlast';
import { rendingClaw } from '../../techniques/fist/3/rendingClaw';
import { pinpointDetonation } from '../../techniques/fist/4/pinpointDetonation';

const stances: Stance[] = [
  {
    name: 'attack1',
    techniques: [
      turtleInfusion,
      flashingFootwork,
      backstep,
      transcendFocus,
      visualiseVictory,
      retreatingFlash,
    ],
  },
  {
    name: 'attack2',
    techniques: [
      phoenixInfusion,
      flashingFootwork,
      crashingMountain,
      palmBlast,
      palmBlast,
      rendingClaw,
    ],
  },
];

export const foundersEcho: EnemyEntity = {
  name: "Founder's Echo",
  image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'verylong',
  shardMult: 0,
  stances: [
    {
      name: 'setup',
      techniques: [
        turtleInfusion,
        craneStance,
        backstep,
        craneStance,
        craneStance,
        retreatingFlash,
      ],
    },
    ...stances,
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
      kind: 'single',
      condition: '1',
      stance: 'setup',
    },
  ],
  drops: [],
};

export const foundersEchoDroplet: EnemyEntity = {
  ...foundersEcho,
  qiDroplets: 9,
  stances: [
    {
      name: 'setup',
      techniques: [
        turtleInfusion,
        craneStance,
        pinpointDetonation,
        craneStance,
        craneStance,
        retreatingFlash,
      ],
    },
    ...stances,
  ],
  difficulty: 'hard',
  drops: [
    {
      item: foundersMarkTrophy,
      chance: 1,
      amount: 1,
    },
  ],
};
