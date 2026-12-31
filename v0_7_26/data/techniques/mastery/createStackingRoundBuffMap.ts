import { TechniqueMasteryRarityMap } from '../../../types/technique';
import { Buff } from '../../../types/buff';
import { Rarity } from '../../../types/rarity';

export const createStackingRoundBuffMap = (
  buff: Buff,
  rarity: Rarity,
  stacks: Record<Rarity, number>,
  effectKind: 'buffSelf' | 'buffTarget' = 'buffSelf',
): TechniqueMasteryRarityMap => {
  return {
    rarity: rarity,
    mundane: stacks.mundane
      ? {
          kind: 'effect',
          effects: [
            {
              kind: effectKind,
              buff: buff,
              amount: {
                value: stacks.mundane,
                stat: undefined,
              },
            },
          ],
        }
      : undefined,
    qitouched: stacks.qitouched
      ? {
          kind: 'effect',
          effects: [
            {
              kind: effectKind,
              buff: buff,
              amount: {
                value: stacks.qitouched,
                stat: undefined,
              },
            },
          ],
        }
      : undefined,
    empowered: stacks.empowered
      ? {
          kind: 'effect',
          effects: [
            {
              kind: effectKind,
              buff: buff,
              amount: {
                value: stacks.empowered,
                stat: undefined,
              },
            },
          ],
        }
      : undefined,
    resplendent: stacks.resplendent
      ? {
          kind: 'effect',
          effects: [
            {
              kind: effectKind,
              buff: buff,
              amount: {
                value: stacks.resplendent,
                stat: undefined,
              },
            },
          ],
        }
      : undefined,
    incandescent: stacks.incandescent
      ? {
          kind: 'effect',
          effects: [
            {
              kind: effectKind,
              buff: buff,
              amount: {
                value: stacks.incandescent,
                stat: undefined,
              },
            },
          ],
        }
      : undefined,
    transcendent: stacks.transcendent
      ? {
          kind: 'effect',
          effects: [
            {
              kind: effectKind,
              buff: buff,
              amount: {
                value: stacks.transcendent,
                stat: undefined,
              },
            },
          ],
        }
      : undefined,
  };
};
