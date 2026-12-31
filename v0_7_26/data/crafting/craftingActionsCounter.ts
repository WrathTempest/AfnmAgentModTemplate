import { CraftingBuff } from '../../types/craftingBuff';
import { tr } from '../../util/translation';

import waitIcon from '../../assets/techniques/crafting/wait.png';
import { turbidQiBuff } from './turbidQiBuff';

/**
 * Crafting Actions counter: a passive readout that counts down toward the
 * <name>Turbid Qi</name> soft cap. Starts at <num>100</num> stacks and loses
 * one per action in processTurn, so the icon number shows how many actions
 * remain before <name>Turbid Qi</name> begins to accumulate. The createBuff
 * effect below never executes, since its only job is to register the
 * <name>Turbid Qi</name> buff as an auxiliary tooltip so the player can see
 * exactly what the penalty does without leaving the crafting screen.
 */
export const craftingActionsCounter: CraftingBuff = {
  name: 'Brilliant Qi',
  icon: waitIcon,
  canStack: true,
  stats: undefined,
  effects: [
    {
      kind: 'createBuff',
      buff: turbidQiBuff,
      stacks: { value: 0, stat: undefined },
      condition: { kind: 'condition', condition: '0' },
    },
  ],
  onFusion: [],
  onRefine: [],
  stacks: 100,
  displayLocation: 'none',
  tooltip: tr(
    'On each action lose a stack. When at <num>0</num> stacks, gain <name>Turbid Qi</name> every <num>3</num> actions instead.',
  ),
};
