import { Technique } from '../../../../../types';
import { amplificationType, bloodCorruption } from '../../blood';
import icon from '../../../../../assets/techniques/blood/sanguineAmplification.png';

export const sanguineAmplification: Technique = {
  vfxPriority: 'featured',
  name: 'Sanguine Amplification',
  icon,
  type: 'blood',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  maxInstances: 1,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.9, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Sanguine Amplification',
        icon,
        type: 'blood',
        buffType: amplificationType,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip: 'Amplify all damage you deal by <num>15%</num>.',
        techniqueAmplifierEffects: [
          {
            amplifier: { value: 1.15, stat: undefined },
            appliesTo: ['damage'],
            includeUnscaledDamage: true,
          },
        ],
      },
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: { value: 10, stat: undefined },
    },
  ],
};
