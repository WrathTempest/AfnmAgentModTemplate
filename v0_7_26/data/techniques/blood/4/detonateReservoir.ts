import { reservoirVfx } from '../../../vfx/signatures/reservoir';
import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { amplificationType, bloodCorruption, bloodReservoir } from '../blood';
import iconAsset from '../../../../assets/techniques/blood/RitualisticBlast.png';
import { flag } from '../../../../util/flag';

export const detonateReservoir: Technique = {
  vfx: [reservoirVfx],
  vfxPriority: 'featured',
  name: 'Detonate Reservoir',
  icon: iconAsset,
  type: 'blood',
  realm: 'coreFormation',
  requirements: [
    {
      buff: bloodCorruption,
      amount: 20,
    },
  ],
  tooltip: `Consume all stacks of <name>Blood Reservoir</name>, and deal {damage.amount} damage per stack consumed. This deals <num>+25%</num> per active <name>Amplification</name>.`,
  stanceRestriction: 'finisher',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.05,
        stat: 'power',
        eqn: `${flag(bloodReservoir.name)} * (1 + ${flag(amplificationType)} * 0.25)`,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      buff: bloodReservoir,
      amount: {
        value: 1,
        stat: undefined,
        scaling: bloodReservoir.name,
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
