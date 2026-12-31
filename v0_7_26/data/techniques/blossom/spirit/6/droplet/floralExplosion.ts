import { Technique, TechniqueEffect } from '../../../../../../types';
import { flag } from '../../../../../../util/flag';
import { blossoms } from '../../../blossom';
import iconAsset from '../../../../../../assets/techniques/blossom/FloralExplosion.png';

export const floralExplosion: Technique = {
  name: 'Floral Explosion',
  icon: iconAsset,
  type: 'blossom',
  realm: 'lifeFlourishing',
  dropletCost: 1,
  tooltip: 'Add <num>+30%</num> stacks to every <name>Blossom</name> type you currently have.',
  effects: Object.keys(blossoms).map(
    (e): TechniqueEffect => ({
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(e)} > 0`,
      },
      buff: blossoms[e],
      amount: {
        value: 0.3,
        stat: undefined,
        scaling: e,
      },
    }),
  ),
};
