import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/xingKuilei.png';
import defensiveImage from '../../../assets/monster/xingKuilei-defensive.png';
import offensiveImage from '../../../assets/monster/xingKuilei-offensive.png';
import hitImage from '../../../assets/monster/xingKuilei-hit.png';
import { livingMeteor } from '../../items/material/livingMeteor';
import { shiningMeteor } from '../../items/treasure/shiningMeteor';

import strikeIcon from '../../../assets/monster/techniques/attack7.png';
import scatterIcon from '../../../assets/monster/techniques/block1.png';
import explosionIcon from '../../../assets/monster/techniques/attack5.png';
import absorbIcon from '../../../assets/monster/techniques/buff5.png';
import starFallIcon from '../../../assets/monster/techniques/attackBig4.png';
import starShardIcon from '../../../assets/monster/techniques/starShard.png';
import { flag } from '../../../util/flag';
import { firmamentShard } from '../../items/trophies/firmamentShard';

const starShard: Buff = {
  name: 'Star Shard',
  icon: starShardIcon,
  canStack: true,
  stats: undefined,
  effectHint: "Used by the Xing Kuilei's attacks",
  stacks: 1,
  combatImage: {
    image: starShardIcon,
    position: 'scatter',
  },
};

const strike: Technique = {
  name: 'Strike',
  icon: strikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: starShard,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const scatterShard: Technique = {
  name: 'Scatter Shard',
  icon: scatterIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.05,
        stat: 'maxhp',
      },
    },
    {
      kind: 'buffSelf',
      buff: starShard,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

const shardExplosion: Technique = {
  name: 'Shard Explosion',
  icon: explosionIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: starShard,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
};

const absorbStarlight: Technique = {
  name: 'Absorb Starlight',
  icon: absorbIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.02,
        stat: 'maxhp',
      },
    },
  ],
};

const starFall: Technique = {
  name: 'Star Fall',
  icon: starFallIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: starShard.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: starShard,
      amount: {
        value: 1,
        stat: undefined,
        scaling: starShard.name,
      },
    },
  ],
};

export const xingKuilei: EnemyEntity = {
  name: 'Xing Kuilei',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.5,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack1',
      techniques: [strike, strike, scatterShard, scatterShard],
    },
    {
      name: 'attack2',
      techniques: [scatterShard, shardExplosion, strike, strike],
    },
    {
      name: 'attack3',
      techniques: [strike, strike, strike, strike],
    },
    {
      name: 'attack4',
      techniques: [scatterShard, strike, strike, strike],
    },
    {
      name: 'unleash',
      techniques: [absorbStarlight, absorbStarlight, absorbStarlight, starFall],
    },
  ],
  puppetStances: {
    qiCondensation: [
      { name: 'attack1', techniques: [strike, strike, scatterShard, strike, scatterShard] },
      { name: 'attack2', techniques: [scatterShard, shardExplosion, strike, strike, strike] },
      { name: 'attack3', techniques: [strike, strike, strike, strike, strike] },
      { name: 'attack4', techniques: [scatterShard, strike, strike, scatterShard, strike] },
      {
        name: 'unleash',
        techniques: [absorbStarlight, absorbStarlight, absorbStarlight, absorbStarlight, starFall],
      },
    ],
    coreFormation: [
      {
        name: 'attack1',
        techniques: [strike, strike, scatterShard, strike, scatterShard, scatterShard],
      },
      {
        name: 'attack2',
        techniques: [scatterShard, shardExplosion, strike, strike, scatterShard, strike],
      },
      { name: 'attack3', techniques: [strike, strike, strike, strike, strike, strike] },
      { name: 'attack4', techniques: [scatterShard, strike, strike, scatterShard, strike, strike] },
      {
        name: 'unleash',
        techniques: [
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          starFall,
        ],
      },
    ],
    pillarCreation: [
      {
        name: 'attack1',
        techniques: [strike, strike, scatterShard, strike, scatterShard, strike, scatterShard],
      },
      {
        name: 'attack2',
        techniques: [
          scatterShard,
          shardExplosion,
          strike,
          strike,
          scatterShard,
          shardExplosion,
          strike,
        ],
      },
      { name: 'attack3', techniques: [strike, strike, strike, strike, strike, strike, strike] },
      {
        name: 'attack4',
        techniques: [scatterShard, strike, strike, scatterShard, strike, scatterShard, strike],
      },
      {
        name: 'unleash',
        techniques: [
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          starFall,
        ],
      },
    ],
    lifeFlourishing: [
      {
        name: 'attack1',
        techniques: [
          strike,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          scatterShard,
        ],
      },
      {
        name: 'attack2',
        techniques: [
          scatterShard,
          shardExplosion,
          strike,
          strike,
          scatterShard,
          shardExplosion,
          strike,
          strike,
        ],
      },
      {
        name: 'attack3',
        techniques: [strike, strike, strike, strike, strike, strike, strike, strike],
      },
      {
        name: 'attack4',
        techniques: [
          scatterShard,
          strike,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          strike,
        ],
      },
      {
        name: 'unleash',
        techniques: [
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          starFall,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'attack1',
        techniques: [
          strike,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
        ],
      },
      {
        name: 'attack2',
        techniques: [
          scatterShard,
          shardExplosion,
          strike,
          strike,
          scatterShard,
          shardExplosion,
          strike,
          scatterShard,
          strike,
        ],
      },
      {
        name: 'attack3',
        techniques: [strike, strike, strike, strike, strike, strike, strike, strike, strike],
      },
      {
        name: 'attack4',
        techniques: [
          scatterShard,
          strike,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
        ],
      },
      {
        name: 'unleash',
        techniques: [
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          starFall,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'attack1',
        techniques: [
          strike,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          scatterShard,
        ],
      },
      {
        name: 'attack2',
        techniques: [
          scatterShard,
          shardExplosion,
          strike,
          strike,
          scatterShard,
          shardExplosion,
          strike,
          scatterShard,
          shardExplosion,
          strike,
        ],
      },
      {
        name: 'attack3',
        techniques: [
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
        ],
      },
      {
        name: 'attack4',
        techniques: [
          scatterShard,
          strike,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          strike,
        ],
      },
      {
        name: 'unleash',
        techniques: [
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          starFall,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'attack1',
        techniques: [
          strike,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
        ],
      },
      {
        name: 'attack2',
        techniques: [
          scatterShard,
          shardExplosion,
          strike,
          strike,
          scatterShard,
          shardExplosion,
          strike,
          scatterShard,
          shardExplosion,
          strike,
          strike,
        ],
      },
      {
        name: 'attack3',
        techniques: [
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
          strike,
        ],
      },
      {
        name: 'attack4',
        techniques: [
          scatterShard,
          strike,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
          scatterShard,
          strike,
        ],
      },
      {
        name: 'unleash',
        techniques: [
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          absorbStarlight,
          starFall,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'random',
      stances: ['attack1', 'attack2', 'attack3', 'attack4'],
    },
    {
      kind: 'random',
      stances: ['attack1', 'attack2', 'attack3', 'attack4'],
    },
    {
      kind: 'single',
      stance: 'unleash',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: firmamentShard,
      condition: `equipped_${flag('Vow of Celestial')} == 1`,
      chance: 1,
      amount: 1,
    },
    {
      item: livingMeteor,
      amount: 1,
      chance: 1,
    },
    {
      item: livingMeteor,
      amount: 1,
      chance: 0.5,
    },
    {
      item: livingMeteor,
      amount: 1,
      chance: 0.25,
    },
    {
      item: shiningMeteor,
      amount: 1,
      chance: 1,
    },
    {
      item: shiningMeteor,
      amount: 1,
      chance: 0.5,
    },
    {
      item: shiningMeteor,
      amount: 1,
      chance: 0.25,
    },
  ],
};
