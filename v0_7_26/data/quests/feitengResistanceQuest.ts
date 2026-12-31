import { Quest } from '../../types/quest';
import { getFlatHealth } from '../../util/battleLengthToTTK';

export const feitengResistanceHp = 'feitengResistanceHp';
export const feitengResistanceTargetHp = Math.floor(
  getFlatHealth('meridianOpening', 'Late'),
);
export const feitengResistanceQuest: Quest = {
  name: 'Feiteng Resistance',
  description:
    'Yufu Chen has taught you how to build up a resistance to the boiling lakes dangers, completing it should allow you to venture within.',
  category: 'side',
  steps: [
    {
      kind: 'flagValue',
      flag: feitengResistanceHp,
      value: feitengResistanceTargetHp,
      hint: 'Consume a Boiling Breath Pill and dip into the Boiling Pool until you have taken a total of {target} damage (Current {value}).',
    },
  ],
  rewards: [],
};
