import { weaponVfx } from '../../../../vfx/techniques/weapon';
import { Technique } from '../../../../../types';
import iconAsset from '../../../../../assets/techniques/weapon/SoulbondedGuardian.png';

export const soulbondedGuardian: Technique = {
  name: 'Soulbonded Guardian',
  icon: iconAsset,
  type: 'weapon',
  realm: 'lifeFlourishing',
  dropletCost: 2,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        vfx: [weaponVfx],
        name: 'Soulbonded Guardian',
        icon: iconAsset,
        canStack: true,
        maxStacks: 6,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Reduce all incoming damage by <num>9%</num> per stack (Except <name>True</name>, <name>Corrupt</name>, and <name>Disruption</name> damage).',
        damageInterceptorEffects: [
          {
            damageTypes: ['normal'],
            damageModifier: {
              kind: 'reduce',
              percent: 9,
              percentScaling: {
                value: 1,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            phase: 'beforeGuardian',
          },
        ],
        combatImage: {
          position: 'guardian',
          image: iconAsset,
          scale: 0.5,
        },
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
