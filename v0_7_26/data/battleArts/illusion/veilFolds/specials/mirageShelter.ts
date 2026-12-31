import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/illusion/mirageShelter.png';
import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { reflectedShelterVfx } from '../../../../vfx/actions/reflected-shelter';
import { guardianReflection } from '../../../summons/guardianReflection';
import { secondBodyVfx } from '../../../../vfx/actions/second-body';
import { veilFolds } from '../veilFolds';
import { flag } from '../../../../../util/flag';

export const mirageShelter: BattleArt = {
  name: 'Mirage Shelter',
  icon,
  school: 'illusion',
  type: 'special',
  role: 'protector',
  vfx: [
    { ...illusionVfx, attack: [reflectedShelterVfx], support: [secondBodyVfx] },
  ],
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: 'random',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: veilFolds.name,
      amount: { value: 1, stat: undefined },
      target: 'self',
    },
  ],
  condition: {
    kind: 'condition',
    condition: `owned.${flag(guardianReflection.name)} <= 0`,
  },
  effects: [
    {
      kind: 'summon',
      unit: guardianReflection,
      amount: { value: 2, stat: undefined },
      duration: { value: 6, stat: undefined },
      maxActive: 2,
      endsOnSourceDefeat: true,
    },
  ],
};
