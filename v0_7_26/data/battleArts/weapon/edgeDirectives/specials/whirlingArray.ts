import type { BattleArt } from '../../../../../types/battleArt';
import { flyingSword } from '../../../summons/flyingSword';
import { weaponVfx } from '../../../../vfx/techniques/weapon';
import { swordSweepVfx } from '../../../../vfx/actions/sword-sweep';
import { temperedEdgeArrayVfx } from '../../../../vfx/actions/tempered-edge-array';
import { edgeDirectives } from '../edgeDirectives';
import icon from '../../../../../assets/battleArts/weapon/temperingEdict.png';

export const whirlingArray: BattleArt = {
  name: 'Whirling Array',
  icon,
  vfx: [{ ...weaponVfx, attack: [swordSweepVfx], support: [temperedEdgeArrayVfx] }],
  type: 'special',
  school: 'weapon',
  role: 'summoner',
  targetting: {
    target: 'owned',
    range: 'far',
    count: 3,
    selection: 'furthest',
    creation: flyingSword,
    familyLabel: 'Flying Swords',
    named: {
      enemies: {
        target: 'enemy',
        type: 'circle',
        center: 'source',
        range: 'close',
        origin: 'selectedSummon',
      },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [{ resource: edgeDirectives.name, amount: { value: 4, stat: undefined }, target: 'self' }],
  effects: [
    {
      kind: 'damage',
      targetting: 'enemies',
      amount: { value: 0.4, stat: 'power' },
    },
  ],
};
