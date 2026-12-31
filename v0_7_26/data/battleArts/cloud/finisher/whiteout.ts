import { stormMantle } from '../sharedBuffs/stormMantle';
import { frostVfx } from '../../../vfx/techniques/frost';
import { whiteoutVfx } from '../../../vfx/actions/whiteout';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/cloud/whiteout.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
import { flag } from '../../../../util/flag';
import { frostbite } from '../sharedBuffs/frostbite';
export const whiteout: BattleArt = {
  name: 'Whiteout',
  icon,
  vfx: [
    {
      ...frostVfx,
      attack: [{ ...whiteoutVfx, name: 'Whiteout Shatter', count: 9, size: 100 }],
      support: [],
    },
  ],
  type: 'finisher',
  school: 'cloud',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: { resource: frostbite.name } },
    named: { nearbyEnemies: { target: 'enemy', type: 'circle', center: 'target', range: 'close' } },
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: stormMantle,
      amount: { value: 3, stat: undefined },
    },
    {
      kind: 'createBuff',
      targetting: 'nearbyEnemies',
      buff: frostbite,
      amount: { value: 8, stat: undefined },
    },
    {
      kind: 'stun',
      targetting: 'nearbyEnemies',
      duration: { value: 1.2, stat: undefined, additiveEqn: `0.1 * ${flag(stormMantle.name)}` },
    },
    {
      kind: 'detonateBuff',
      targetting: 'nearbyEnemies',
      buff: frostbite.name,
      delay: 1.2,
      baseDamage: { value: 2, stat: 'power' },
      amount: { value: 0.18, stat: 'power' },
    },
  ],
};
