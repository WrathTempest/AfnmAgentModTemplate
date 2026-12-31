import { Buff, EnemyEntity, Technique } from '../../../../types';

import liquidFormIcon from '../../../../assets/techniques/buffs/ashenCoating.png';
import maulIcon from '../../../../assets/monster/techniques/attack2.png';
import retreatIcon from '../../../../assets/monster/techniques/buff3.png';
import poolIcon from '../../../../assets/monster/techniques/buff8.png';
import imageAsset from '../../../../assets/monster/WaxDemon.png';
import hitImageAsset from '../../../../assets/monster/WaxDemon-hit.png';

// Archetype: Burrower (HP Phase Shift)
// Concept: Aggressive while it has form. Below 50% HP it sinks into a wax
// pool that grants high DR and self-heals. The player must out-pace the
// self-repair or push it back above the threshold before it tops up.

const liquidForm: Buff = {
  name: 'Liquid Form',
  icon: liquidFormIcon,
  canStack: false,
  stats: { dr: { value: 50, stat: undefined } },
  onRoundEffects: [{ kind: 'heal', amount: { value: 0.05, stat: 'maxhp' } }],
  stacks: 1,
};

const maul: Technique = {
  name: 'Wax-Knuckle Maul',
  icon: maulIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

const retreatToPool: Technique = {
  name: 'Retreat to Pool',
  icon: retreatIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: liquidForm, amount: { value: 1, stat: undefined } },
    { kind: 'barrier', amount: { value: 3, stat: 'power' } },
  ],
};

const poolingWax: Technique = {
  name: 'Pooling Wax',
  icon: poolIcon,
  type: 'none',
  effects: [
    { kind: 'heal', amount: { value: 2, stat: 'power' } },
    { kind: 'barrier', amount: { value: 0.6, stat: 'power' } },
  ],
};

// Visuals: Wax Demon, a hulking humanoid of melted black wax, glowing orange seams along chest and arms, jagged candle-stub horns, dripping fingertips, wax demon, candle demon, melted wax golem
export const waxDemon: EnemyEntity = {
  name: 'Wax Demon',
  image: imageAsset,
  hitImage: { image: hitImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'aggression',
      techniques: [maul, maul, maul, maul, maul, maul, maul],
    },
    {
      name: 'pool',
      techniques: [
        retreatToPool,
        poolingWax,
        poolingWax,
        poolingWax,
        poolingWax,
        poolingWax,
        poolingWax,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'aggression' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.5',
      stance: 'pool',
      repeatable: true,
    },
  ],
  shardMult: 0,
  drops: [],
};
