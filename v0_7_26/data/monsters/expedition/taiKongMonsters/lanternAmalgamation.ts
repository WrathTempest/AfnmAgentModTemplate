import { lostTechniquesVfx } from '../../../vfx/techniques/lost-techniques';
import { Buff, EnemyEntity, Technique } from '../../../../types';
import imageAsset from '../../../../assets/monster/LanternAmalgamation.png';

import flameWispIcon from '../../../../assets/techniques/buffs/MergedFlame.png';
import birthIcon from '../../../../assets/monster/techniques/buff9.png';
import callIcon from '../../../../assets/monster/techniques/buff7.png';
import lashIcon from '../../../../assets/monster/techniques/attack5.png';

// Archetype: Swarm / Summoner
// Concept: A mass of small flames fused into one body. Each round, every
// Flame Wisp it has spawned lashes the player for chip damage. The host
// itself hits softly: the swarm is the threat. Counterplay: kill the host
// fast (low HP pool) or stack barrier to soak the chip while you burst.

const flameWisp: Buff = {
  vfx: [lostTechniquesVfx],
  name: 'Flame Wisp',
  icon: flameWispIcon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damage',
      amount: { value: 0.08, stat: 'power' },
      hits: { value: 1, stat: undefined, scaling: 'stacks' },
    },
  ],
  stacks: 1,
  combatImage: { image: flameWispIcon, position: 'arc' },
};

const birthWisp: Technique = {
  name: 'Birth a Wisp',
  icon: birthIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: flameWisp, amount: { value: 1, stat: undefined } }],
};

const callTheSwarm: Technique = {
  name: 'Call the Swarm',
  icon: callIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: flameWisp, amount: { value: 2, stat: undefined } }],
};

const lash: Technique = {
  name: 'Wisp Lash',
  icon: lashIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.8, stat: 'power' } }],
};

// Visuals: Lantern Amalgamation, a rolling sphere of dozens of small fused candle flames, body wreathed in orbiting orange wisps, no clear face, dripping wax beneath, lantern swarm, flame swarm, candle hive
export const lanternAmalgamation: EnemyEntity = {
  name: 'Lantern Amalgamation',
  image: imageAsset,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'spawn',
      techniques: [birthWisp, lash, lash, birthWisp, lash, lash, birthWisp],
    },
    {
      name: 'swell',
      techniques: [callTheSwarm, lash, lash, callTheSwarm, lash, lash, lash],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'spawn' },
    { kind: 'single', stance: 'swell' },
  ],
  rotationOverrides: [],
  shardMult: 0,
  drops: [],
};
