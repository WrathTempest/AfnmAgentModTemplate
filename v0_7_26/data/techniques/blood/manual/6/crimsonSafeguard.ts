import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/blood/crimsonSafeguard.png';

export const crimsonSafeguardBuff: Buff = {
  name: 'Crimson Safeguard',
  icon,
  type: 'blood',
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip:
    'Each time you take damage to your health, lose a stack to limit it to <num>25%</num> of your max health. Does not affect <name>True Damage</name> or self-inflicted damage.',
  damageInterceptorEffects: [
    {
      phase: 'postReduction',
      trigger: { kind: 'condition', condition: 'damage > 0' },
      damageModifier: {
        kind: 'expression',
        expression: 'min(damage, maxhp * 0.25)',
      },
      effects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
    },
  ],
};

export const crimsonSafeguard: Technique = {
  name: 'Crimson Safeguard',
  icon,
  type: 'blood',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  maxInstances: 1,
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.66,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: crimsonSafeguardBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
