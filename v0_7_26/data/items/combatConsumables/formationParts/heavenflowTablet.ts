import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import { formationTooltip } from './formationTooltip';
import icon from '../../../../assets/item/combatConsumable/heavenFlowTablet.png';
import buffIcon from '../../../../assets/item/combatConsumable/heavenFlowBuff.png';

const heavenflow: Buff = {
  name: 'Heavenflow',
  icon: buffIcon,
  canStack: false,
  stats: undefined,
  tooltip: `All activations of your <name>Formation</name> will activate a second time.<br>Removed at the end of the round.`,
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'trigger',
          triggerKey: formationCoreFlag,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

const heavenflowCounter: Buff = {
  name: "Heaven's Guidance",
  icon,
  tooltip: `If you have <num>20</num> stacks at the start of a round, gain <name>${heavenflow.name}</name>, then reduce stacks to <num>1</num>.`,
  canStack: true,
  maxStacks: 20,
  stats: undefined,
  flag: `guidanceFlag`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 20,
        mode: 'equal',
      },
      buff: heavenflow,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 20,
      },
      buff: "Heaven's Guidance",
      amount: {
        value: 1,
        stat: undefined,
        scaling: `guidanceFlag`,
      },
    },
  ],
  stacks: 1,
};

const heavenflowBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Tablet',
  icon,
  canStack: false,
  buffTypeTooltip: formationTooltip,
  buffType: 'Formation',
  flag: formationPartFlag,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  tooltip: `At the end of each round, gain {round.buffSelf.amount} of {round.buffSelf.buff}.<br>Each activation of your <name>Formation</name> will add {triggered.buffSelf.amount} to {triggered.buffSelf.buff}.`,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'buffSelf',
      buff: heavenflowCounter,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'buffSelf',
          buff: heavenflowCounter,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const heavenflowTablet: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: heavenflowBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Heavenflow Tablet`,
  description: `This tablet is nearly equivalent to a gift from the heavens. The forgelord spent countless nights attempting to perfect the design, before settling on what it is now. This tablet is a large reason why the forgelord abandoned the dao of formations, believing it to be a waste of time. Perfecting the tablet was deemed impossible, for the energy stored versus the energy it could release was far too disproportionate for his liking.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};
