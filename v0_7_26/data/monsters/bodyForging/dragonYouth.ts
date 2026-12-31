import { EnemyEntity, Technique } from '../../../types';
import { smallClaw } from '../../items/material/claw';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { reverseScale } from '../../items/material/tenderReverseScale';
import rendIcon from '../../../assets/monster/techniques/attack5.png';
import windIcon from '../../../assets/monster/techniques/attack21.png';
import blockIcon from '../../../assets/monster/techniques/block10.png';
import lightningIcon from '../../../assets/monster/techniques/attack8.png';
import huiJinImg from '../../../assets/monster/huiJin.png';
import huiJinHitImageAsset from '../../../assets/monster/huiJin-hit.png';
import huiJinAggressiveImageAsset from '../../../assets/monster/huiJin-aggressive.png';

const clawRend: Technique = {
  name: 'Rend',
  icon: rendIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.8,
        stat: 'power',
      },
    },
  ],
};

const stormWinds: Technique = {
  name: 'Storm Winds',
  icon: windIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.45,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
        eqn: `1 + (hp/maxhp)`,
      },
    },
  ],
};

const infusedScales: Technique = {
  name: 'Infused Scales',
  icon: blockIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2.2,
        stat: 'power',
      },
    },
  ],
};

const lightningBreath: Technique = {
  name: 'Lightning Breath',
  icon: lightningIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
      },
      hits: {
        value: 7,
        stat: undefined,
      },
    },
  ],
};

export const dragonYouth: EnemyEntity = {
  name: `Hui Jin`,
  image: huiJinImg,
  aggressiveImage: { image: huiJinAggressiveImageAsset },
  hitImage: { image: huiJinHitImageAsset },
  imageScale: 0.8,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'basic',
      techniques: [infusedScales, clawRend, clawRend],
    },
    {
      name: 'mixup',
      techniques: [stormWinds, infusedScales, clawRend],
    },
    {
      name: 'last',
      techniques: [lightningBreath, clawRend, lightningBreath],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'basic',
    },
    {
      kind: 'random',
      stances: ['mixup'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'last',
      condition: `(hp/maxhp) < 0.5`,
    },
  ],
  drops: [
    {
      item: reverseScale,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.bodyForging,
      chance: 1,
      amount: 1,
    },
    {
      item: smallClaw,
      chance: 1,
      amount: 3,
    },
  ],
};
