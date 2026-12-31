import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/monster/techniques/buffBig2.png';
import { bloodVfx } from '../../vfx/techniques/blood';
import { bloodTemperingVfx } from '../../vfx/actions/blood-tempering';

// Killing or separating the attendants removes Suyin's source of recovery.
export const householdTithe: BattleArt = {
  name: 'Household Tithe',
  icon,
  type: 'utility',
  school: 'blood',
  role: 'protector',
  vfx: [{ ...bloodVfx, support: [bloodTemperingVfx] }],
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: { highest: 'healthPercent' },
    condition: { kind: 'condition', condition: 'target.hp > target.maxhp * 0.35' },
  },
  condition: { kind: 'condition', condition: 'hp < maxhp * 0.7' },
  castTime: 1,
  cooldown: 8,
  effects: [
    {
      kind: 'damage',
      damageType: 'true',
      amount: { value: 0.2, stat: undefined, eqn: 'target.maxhp' },
      onSuccess: [{ kind: 'heal', targetting: 'self', amount: { value: 0.8, stat: 'power' } }],
    },
  ],
};
