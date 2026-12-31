import { RootState } from '../../..';
import { ConsumeBuffStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';

const consumeBuff = (state: RootState, buffName: string, amount: number): number => {
  state.gameEvent.eventBuffs = state.gameEvent.eventBuffs.map((e) => ({ ...e }));
  const buff = state.gameEvent.eventBuffs.find((e) => e.name === buffName);
  if (buff) {
    const toConsume = Math.min(buff.stacks, amount);
    buff.stacks -= toConsume;
    if (buff.stacks <= 0) {
      state.gameEvent.eventBuffs = state.gameEvent.eventBuffs.filter((e) => e.name !== buffName);
    }
    return toConsume;
  } else {
    state.player.player.monthBuffs = state.player.player.monthBuffs?.map((e) => ({ ...e })) || [];
    const buff = state.player.player.monthBuffs.find((e) => e.name === buffName);
    if (buff) {
      const toConsume = Math.min(buff.stacks, amount);
      buff.stacks -= toConsume;
      if (buff.stacks <= 0) {
        state.player.player.monthBuffs = state.player.player.monthBuffs.filter(
          (e) => e.name !== buffName,
        );
      }
      return toConsume;
    }
  }

  return 0;
};

export const handleConsumeBuff = (
  state: RootState,
  nextEvent: ConsumeBuffStep,
  flags: Record<string, number>,
): boolean => {
  const consumeAmount = evalExpWithCatch(nextEvent.amount, flags, 1);
  state.gameEvent.eventBuffs = [...state.gameEvent.eventBuffs];
  state.player.player = { ...state.player.player };
  const consumedStacks = consumeBuff(state, nextEvent.buff.name, consumeAmount);

  if (consumedStacks === 0) {
    return true;
  }

  state.gameEvent.textHistory.push({
    text: t('You lose <num>{consumedStacks}</num> <buf>{buffName}</buf>.', {
      consumedStacks,
      buffName: t(nextEvent.buff.name),
    }),
    sfx: 'Debuff',
    buff: nextEvent.buff,
  });

  return false;
};
