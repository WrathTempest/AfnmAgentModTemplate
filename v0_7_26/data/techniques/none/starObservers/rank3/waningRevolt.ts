import { Technique } from '../../../../../types';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/waningRevolt.png';

export const waningRevolt: Technique = {
  name: 'Waning Revolt',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'coreFormation',
  stanceRestriction: 'finisher',
  tooltip: `Deal {damage.amount} damage.<br>This scales with your <name>remaining</name> health, dealing maximum damage when your health is <name>empty</name>.<br><num>15%</num> chance to lose {damageSelf.amount} health as <name>True Damage</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.65,
        stat: 'power',
        eqn: `1 + (hp/maxhp)`,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'damageSelf',
      condition: {
        kind: 'chance',
        percentage: 15,
      },
      amount: {
        value: 0.4,
        stat: 'power',
        upgradeKey: 'power',
      },
      damageType: 'true',
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
