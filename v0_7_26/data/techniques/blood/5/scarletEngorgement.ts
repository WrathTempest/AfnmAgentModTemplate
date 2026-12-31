import { Technique } from '../../../../types';
import iconAsset from '../../../../assets/techniques/blood/ScarletEngorgement.png';
import { bloodCorruption } from '../blood';

export const scarletEngorgement: Technique = {
  name: 'Scarlet Engorgement',
  icon: iconAsset,
  type: 'blood',
  realm: 'pillarCreation',
  costs: [
    {
      buff: bloodCorruption,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.09,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Scarlet Engorgement',
        icon: iconAsset,
        canStack: true,
        statsTooltip: `
        Max Health: <num>+9%</num> per stack up to a maximum of <num>+360%</num>.
        <br/>
        Power: <num>+1%</num> for each <num>1%</num> your maximum health exceeds your maximum health at combat start.`,
        stats: {
          maxhp: {
            value: 0.09,
            stat: 'maxhp',
            scaling: 'stacks',
            max: {
              value: 3.6,
              stat: 'maxhp',
            },
          },
          power: {
            value: 1,
            stat: 'power',
            eqn: 'max(0, maxhp - combatStartMaxhp) / max(1, combatStartMaxhp)',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
