import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/omen/FloodSurge.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { frayingThreadVfx } from '../../../vfx/actions/fraying-thread';
import { malice } from './malice';
import { misfortune, direMisfortune } from './misfortune';

export const spreadingMisfortune: BattleArt = {
  name: 'Spreading Misfortune',
  icon,
  school: 'fate',
  type: 'special',
  role: 'controller',
  vfx: [{ ...fateVfx, attack: [frayingThreadVfx], support: fateVfx.support }],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: { resource: misfortune.name } },
    named: {
      others: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
        excludeSelected: true,
      },
    },
  },
  tooltip:
    "Copy the target's <name>Misfortune</name> and <name>Dire Misfortune</name> stacks onto all other enemies within <name>Close</name> range of it.",
  castTime: 0.5,
  cooldown: 0,
  costs: [{ resource: malice.name, amount: { value: 4, stat: undefined }, target: 'self' }],
  effects: [
    { kind: 'copyBuff', targetting: 'others', buff: misfortune },
    { kind: 'copyBuff', targetting: 'others', buff: direMisfortune },
  ],
};
