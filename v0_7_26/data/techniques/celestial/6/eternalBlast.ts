import { Technique } from '../../../../types/technique';
import { eclipseVfx } from '../../../vfx/techniques/eclipse';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { eternalMoonlight, eternalSunlight } from '../celestial';
import iconAsset from '../../../../assets/techniques/celestial/EternalBlast.png';

export const eternalBlast: Technique = {
  vfx: [eclipseVfx],
  name: 'Eternal Blast',
  icon: iconAsset,
  type: 'celestial',
  realm: 'lifeFlourishing',
  tooltip:
    'Deal {amount} damage per <name>Eternal Sunlight</name> and <name>Eternal Moonlight</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: eternalSunlight.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: eternalMoonlight.name,
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
