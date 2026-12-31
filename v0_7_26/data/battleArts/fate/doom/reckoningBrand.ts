import { flag } from '../../../../util/flag';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/reckoningBrand.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { frayingThreadVfx } from '../../../vfx/actions/fraying-thread';
import { foreboding } from './foreboding';
import { reckoningBrandStatus } from '../buffs/reckoningBrand';

export const reckoningBrand: BattleArt = {
  name: 'Reckoning Brand',
  icon,
  school: 'fate',
  type: 'special',
  role: 'striker',
  vfx: [{ ...fateVfx, attack: [frayingThreadVfx], support: fateVfx.support }],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    condition: {
      kind: 'condition',
      condition: `target.sourceStatuses.${flag(reckoningBrandStatus.name)} <= 0`,
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [{ resource: foreboding.name, amount: { value: 3, stat: undefined }, target: 'self' }],
  effects: [
    { kind: 'createBuff', buff: reckoningBrandStatus, amount: { value: 1, stat: undefined } },
  ],
};
