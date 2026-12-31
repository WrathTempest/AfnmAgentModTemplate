import { Technique } from '../../../../../types';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/lifeforceIgnition.png';

export const lifeForceIgnition: Technique = {
  name: 'Life Force Ignition',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'qiCondensation',
  tooltip: `Deal {damage.amount} damage.<br>This scales with the enemy's <name>remaining</name> health, dealing maximum damage when their health is <name>full</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4,
        stat: 'power',
        eqn: `(target.hp/target.maxhp)`,
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
