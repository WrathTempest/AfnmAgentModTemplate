import { Buff, Technique } from '../../../../../types';
import { create30PercentUpgradeMap } from '../../../mastery/createUpgradeMap';
import { metalFragment, metalShard, puppetFlag, puppetPolarizationAbsorbEqn } from '../../weapon';
import forgeScrapCollectorIconAsset from '../../../../../assets/techniques/weapon/ForgeScrapCollector.png';
import forgeScrapCollectorAttackImageAsset from '../../../../../assets/techniques/weapon/ForgeScrapCollector-attack.png';

const scrapCollectorAutomaton: Buff = {
  name: 'Scrap Collector Automaton',
  icon: forgeScrapCollectorIconAsset,
  canStack: false,
  stats: undefined,
  type: 'weapon',
  buffType: puppetFlag,
  additionalTooltip: 'This is a <name>Puppet</name>.',
  guardianIntercept: {
    percent: {
      value: 10,
      stat: undefined,
      additiveEqn: puppetPolarizationAbsorbEqn,
      upgradeKey: 'intercept',
    },
    maxHp: { value: 1.12, stat: 'power' },
  },
  interceptBuffEffects: [
    {
      buff: metalShard,
      effects: [
        {
          kind: 'buffSelf',
          buff: metalFragment,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
  combatImage: {
    image: forgeScrapCollectorIconAsset,
    attackImage: { image: forgeScrapCollectorAttackImageAsset },
    position: 'guardian',
  },
};

export const scrapCollecter: Technique = {
  name: 'Forge Scrap Collector',
  icon: forgeScrapCollectorIconAsset,
  type: 'weapon',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  maxInstances: 1,
  costs: [
    {
      buff: metalShard,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: scrapCollectorAutomaton,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    intercept: create30PercentUpgradeMap(
      'intercept',
      'resplendent',
      'Increase damage intercepted by <num>{change}%</num>',
    ),
  },
};
