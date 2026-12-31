import { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/blood/lastBloodLance.png';
import { lastBloodLanceVfx } from '../../../../vfx/signatures/blood-lance';

export const lastBloodLance: Technique = {
  vfx: [lastBloodLanceVfx],
  name: 'Last Blood Lance',
  icon,
  type: 'blood',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  tooltip:
    'Lose <num>9%</num> health as <name>True Damage</name>, then deal damage equal to <num>twice</num> your missing health.',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.09,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'damage',
      amount: { value: 2, stat: undefined, eqn: 'max(0, maxhp - hp)' },
    },
  ],
};
