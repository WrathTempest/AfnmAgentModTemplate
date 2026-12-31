import { Buff, Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import icon from '../../../../assets/techniques/blossom/gardensReckoning.png';

export const gardensReckoningBuff: Buff = {
  name: "Garden's Reckoning",
  icon,
  type: 'blossom',
  canStack: true,
  allowMultipleInstances: true,
  stats: undefined,
  stacks: 1,
  initialState: { active: '0' },
  tooltip:
    'During the next round, after each technique take {afterTechnique.damageSelf.amount} damage per stack. Removed at the end of that round.',
  onRoundStartEffects: [
    { kind: 'setState', key: 'active', value: { value: 1, stat: undefined } },
  ],
  afterTechniqueEffects: [
    {
      kind: 'damageSelf',
      condition: { kind: 'condition', condition: 'active == 1' },
      amount: { value: 0.2, stat: 'power', scaling: 'stacks', upgradeKey: 'power' },
    },
  ],
  onRoundEffects: [
    { kind: 'negate', condition: { kind: 'condition', condition: 'active == 1' } },
  ],
};

export const gardensReckoning: Technique = {
  name: "Garden's Reckoning",
  icon,
  type: 'blossom',
  realm: 'lifeFlourishing',
  stanceRestriction: 'finisher',
  tooltip:
    'Deal {damage.amount} damage and inflict {buffTarget.amount} of {buffTarget.buff} for each fully grown <name>Plant</name> you have.',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.5, stat: 'power', eqn: 'instances_Plant', upgradeKey: 'power' },
    },
    {
      kind: 'buffTarget',
      buff: gardensReckoningBuff,
      amount: { value: 1, stat: undefined, eqn: 'instances_Plant' },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
