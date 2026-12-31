import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import wardPressIcon from '../../../assets/monster/techniques/attack3.png';
import firmamentGuardIcon from '../../../assets/monster/techniques/block1.png';
import suppressiveBlowIcon from '../../../assets/monster/techniques/attackBig3.png';
import crystallineBarrierIcon from '../../../assets/monster/techniques/block2.png';
import firmamentMendIcon from '../../../assets/monster/techniques/buff3.png';

import image from '../../../assets/monster/FirmamentSentinel.png';
import hitImage from '../../../assets/monster/FirmamentSentinel-hit.png';

const suppression: Buff = {
  name: 'Suppression',
  icon: wardPressIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 0.75,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 40, stat: undefined },
    },
  },
  stacks: 1,
};

const wardPress: Technique = {
  name: 'Ward Press',
  icon: wardPressIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.75, stat: 'power' },
    },
    {
      kind: 'buffTarget',
      buff: suppression,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const firmamentGuard: Technique = {
  name: 'Firmament Guard',
  icon: firmamentGuardIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.1, stat: 'power' },
    },
  ],
};

const suppressiveBlow: Technique = {
  name: 'Suppressive Blow',
  icon: suppressiveBlowIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 3.0, stat: 'power' },
    },
  ],
};

const crystallineBarrier: Technique = {
  name: 'Crystalline Barrier',
  icon: crystallineBarrierIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.1, stat: 'power' },
    },
  ],
};

const firmamentMend: Technique = {
  name: 'Firmament Mend',
  icon: firmamentMendIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: { value: 0.05, stat: 'power' },
    },
  ],
};

// Visuals: Firmament Sentinel, a bulky crystalline guardian construct, faceted void-black plating, blank visor face, broad geometric shoulders, ward sentinel, null guardian, firmament warden
export const firmamentSentinel: EnemyEntity = {
  name: 'Firmament Sentinel',
  image,
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard+',
  battleLength: 'long',
  stances: [
    {
      name: 'Suppressive Advance',
      techniques: [
        wardPress,
        firmamentGuard,
        wardPress,
        firmamentGuard,
        wardPress,
        firmamentGuard,
        wardPress,
        suppressiveBlow,
      ],
    },
    {
      name: 'Seal Form',
      techniques: [
        crystallineBarrier,
        firmamentMend,
        crystallineBarrier,
        firmamentMend,
        crystallineBarrier,
        firmamentMend,
        crystallineBarrier,
        firmamentMend,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Suppressive Advance' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.4',
      stance: 'Seal Form',
      repeatable: true,
    },
  ],
  drops: [],
};
