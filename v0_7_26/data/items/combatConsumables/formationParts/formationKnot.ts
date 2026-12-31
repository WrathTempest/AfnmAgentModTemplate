import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationKnot.png';
import { formationTooltip } from './formationTooltip';

const knotBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Knot`,
  icon,
  canStack: true,
  tooltip: `Deals {round.damage.amount} damage and grants {round.barrier.amount} barrier once at the end of each round. Each activation of your <name>Formation</name> deals an additional {triggered.damage.amount} damage and grants {triggered.barrier.amount} barrier immediately.<br>There is no limit to the number of <name>Formation: Knot</name> you can have at once.`,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  flag: formationPartFlag,
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
        isItem: true,
        scaling: 'stacks',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
        isItem: true,
        scaling: 'stacks',
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.4,
            stat: 'artefactpower',
            isItem: true,
            scaling: 'stacks',
          },
        },
        {
          kind: 'barrier',
          amount: {
            value: 0.4,
            stat: 'artefactpower',
            isItem: true,
            scaling: 'stacks',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const formationKnot: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: knotBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add a {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Knot`,
  description: `A small knot of woven vine and wire, light enough to carry by the handful. This knot needs no space of its own within a formation, so any number may be bound in at once, each loosing a small thorn and a small shield-leaf upon activation. When used alone its effect is limited, but combined within a formation, a hundred together can do the work of one great part.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
