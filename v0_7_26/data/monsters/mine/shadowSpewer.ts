import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import shadowSpitIcon from '../../../assets/monster/techniques/attack1.png';
import oozeIcon from '../../../assets/monster/techniques/attack2.png';
import darkPulseIcon from '../../../assets/monster/techniques/attack3.png';
import engulfIcon from '../../../assets/monster/techniques/attack4.png';
import { yinyingGlobule } from '../../items/material/yinyingGlobule';
import { shadowMote } from '../../items/material/shadowMote';

import image from '../../../assets/monster/shadowSpewer.png';
import defensiveImage from '../../../assets/monster/shadowSpewer-defensive.png';
import aggressiveImage from '../../../assets/monster/shadowSpewer-aggressive.png';
import hitImage from '../../../assets/monster/shadowSpewer-hit.png';

const shadowCorruption: Buff = {
  name: 'Shadow Corruption',
  icon: shadowSpitIcon,
  canStack: true,
  stats: {},
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.05,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const shadowSpit: Technique = {
  name: 'Shadow Spit',
  icon: shadowSpitIcon,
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
      buff: shadowCorruption,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const shadowOoze: Technique = {
  name: 'Shadow Ooze',
  icon: oozeIcon,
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
      kind: 'buffTarget',
      buff: shadowCorruption,
      amount: { value: 2, stat: undefined },
    },
  ],
};

const darkPulse: Technique = {
  name: 'Dark Pulse',
  icon: darkPulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: 'target.' + shadowCorruption.name,
      },
    },
  ],
};

const engulf: Technique = {
  name: 'Engulf',
  icon: engulfIcon,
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
      buff: shadowCorruption,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: 'target.' + shadowCorruption.name,
      },
    },
  ],
};

export const shadowSpewer: EnemyEntity = {
  name: 'Shadow Spewer',
  image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.6,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'corrupt',
      techniques: [shadowSpit, shadowOoze, shadowSpit, darkPulse, engulf, darkPulse],
    },
    {
      name: 'amplify',
      techniques: [darkPulse, engulf, darkPulse, shadowOoze, darkPulse, engulf],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'corrupt',
    },
    {
      kind: 'single',
      stance: 'amplify',
    },
  ],
  drops: [
    {
      item: yinyingGlobule,
      chance: 1,
      amount: 5,
    },
    {
      item: shadowMote,
      chance: 1,
      amount: 3,
    },
  ],
  rotationOverrides: [],
};
