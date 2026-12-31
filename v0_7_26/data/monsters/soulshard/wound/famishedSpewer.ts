import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../../types/entity';
import { Technique } from '../../../../types/technique';
import { Buff } from '../../../../types/buff';

import shadowSpitIcon from '../../../../assets/monster/techniques/attack1.png';
import darkPulseIcon from '../../../../assets/monster/techniques/attack3.png';
import engulfIcon from '../../../../assets/monster/techniques/attack4.png';

import image from '../../../../assets/monster/shadowSpewer.png';
import defensiveImage from '../../../../assets/monster/shadowSpewer-defensive.png';
import aggressiveImage from '../../../../assets/monster/shadowSpewer-aggressive.png';
import hitImage from '../../../../assets/monster/shadowSpewer-hit.png';

// LF-tier mob for the Ru Gong shard delve. A deeper-corrupted shadow spewer thrown off
// the soul shard: the more it has corroded you, the harder its engulf drains and the
// more shadow it feeds back into itself.
const shadowCorrosion: Buff = {
  name: 'Shadow Corrosion',
  icon: shadowSpitIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 60, stat: undefined },
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.08, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const shadowSpit: Technique = {
  name: 'Shadow Spit',
  icon: shadowSpitIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.5, stat: 'power' } },
    { kind: 'buffTarget', buff: shadowCorrosion, amount: { value: 1, stat: undefined } },
  ],
};

const voidDraw: Technique = {
  name: 'Void Draw',
  icon: darkPulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.2, stat: 'power', scaling: 'target.' + shadowCorrosion.name },
    },
  ],
};

const gorgingEngulf: Technique = {
  name: 'Gorging Engulf',
  icon: engulfIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.5, stat: 'power' } },
    { kind: 'buffTarget', buff: shadowCorrosion, amount: { value: 1, stat: undefined } },
    {
      kind: 'heal',
      amount: { value: 0.12, stat: 'power', scaling: 'target.' + shadowCorrosion.name },
    },
  ],
};

// Visuals: Famished Spewer, a bloated low-slung shadow spewer, hide of wet inky black shot through with greyed corruption, a gaping dripping maw, sunken hollow sockets leaking dark, shadow spewer, gloom spewer, umbral ooze beast
export const famishedSpewer: EnemyEntity = {
  name: 'Famished Spewer',
  image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.7,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'corrupt',
      techniques: [
        shadowSpit,
        shadowSpit,
        shadowSpit,
        voidDraw,
        gorgingEngulf,
        voidDraw,
        shadowSpit,
        shadowSpit,
      ],
    },
    {
      name: 'draw',
      techniques: [
        voidDraw,
        gorgingEngulf,
        voidDraw,
        shadowSpit,
        voidDraw,
        gorgingEngulf,
        voidDraw,
        shadowSpit,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'corrupt' },
    { kind: 'single', stance: 'draw' },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
