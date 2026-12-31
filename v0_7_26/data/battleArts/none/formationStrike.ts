import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/monster/techniques/attack1.png';

/** Internal preview fallback for an unprepared player. */
export const formationStrike: BattleArt = {
  name: 'Formation Strike',
  icon,
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: { target: 'enemy', range: 'touch', count: 1, selection: 'closest' },
  castTime: 0.3,
  cooldown: 0,
  effects: [{ kind: 'damage', amount: { value: 0.35, stat: 'power' } }],
};
