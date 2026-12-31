import { lostTechniquesVfx } from '../../../vfx/techniques/lost-techniques';
import { Buff, EnemyEntity, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import imageAsset from '../../../../assets/monster/FlickeringFlame.png';
import hitImageAsset from '../../../../assets/monster/FlickeringFlame-hit.png';

import risingHeatIcon from '../../../../assets/techniques/buffs/BurningEssence.png';
import lickIcon from '../../../../assets/monster/techniques/attack1.png';
import sparkIcon from '../../../../assets/monster/techniques/attack8.png';
import igniteIcon from '../../../../assets/monster/techniques/attackBig.png';

// Archetype: Hourglass
// Concept: A small unstable flame that gains heat with every action. Once it
// reaches the ignition threshold it detonates for stack-scaled damage and
// resets. Predictable spike on a fixed beat: burst it or barrier the spike.

const risingHeat: Buff = {
  name: 'Rising Heat',
  icon: risingHeatIcon,
  canStack: true,
  stats: { power: { value: 0.02, stat: 'power', scaling: 'stacks' } },
  stacks: 1,
};

const flameLick: Technique = {
  name: 'Flame Lick',
  icon: lickIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.5, stat: 'power' } },
    { kind: 'buffSelf', buff: risingHeat, amount: { value: 1, stat: undefined } },
  ],
};

const spark: Technique = {
  name: 'Spark',
  icon: sparkIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const ignition: Technique = {
  vfx: [lostTechniquesVfx],
  name: 'Ignition',
  icon: igniteIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.8, stat: 'power', scaling: risingHeat.name } },
    {
      kind: 'consumeSelf',
      buff: risingHeat,
      amount: { value: 1, stat: undefined, scaling: risingHeat.name },
    },
  ],
};

// Visuals: Flickering Flame, a small unstable flame mote, body of curling orange tongues, pale yellow core, drifting embers, flame mote, fire wisp, lantern spark
export const flickeringFlame: EnemyEntity = {
  name: 'Flickering Flame',
  image: imageAsset,
  hitImage: { image: hitImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      name: 'kindling',
      techniques: [spark, flameLick, spark, flameLick, spark, flameLick, spark],
    },
    {
      name: 'ignite',
      techniques: [spark, spark, spark, spark, spark, spark, ignition],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'kindling' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(risingHeat.name)} >= 6`,
      stance: 'ignite',
      repeatable: true,
    },
  ],
  shardMult: 0,
  drops: [],
};
