import { RootState } from '../../..';
import { getRoleEffectiveness } from '../../../../screens/expedition/getRoleEffectiveness';
import { Buff } from '../../../../types/buff';
import { CreateBuffStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';

const createBuff = (buffList: Buff[], buff: Buff, amount: number): Buff[] => {
  const existing = buffList.find((e) => e.name === buff.name);

  if (existing) {
    if (!existing.canStack) {
      return buffList;
    }

    const newBuff = { ...existing, stacks: existing.stacks + amount };
    buffList = buffList.map((e) => (e === existing ? newBuff : e));
  } else {
    const newbuff = { ...buff };
    newbuff.stacks = amount;

    buffList.push(newbuff);
  }

  return buffList;
};

export const handleCreateBuff = (
  state: RootState,
  nextEvent: CreateBuffStep,
  flags: Record<string, number>,
) => {
  let createAmount = evalExpWithCatch(nextEvent.amount, flags, 1);

  if (state.expedition?.team?.length) {
    const expeditionTeam = state.expedition.team;
    const instability = state.expedition.instability / 100;
    let aid = 0;
    let stabilizerAid = 0;

    for (const member of expeditionTeam) {
      const role = member.role;
      if (role.role === 'qiflow') {
        aid += getRoleEffectiveness(role);
      }
      if (role.role === 'stabilizer') {
        stabilizerAid += getRoleEffectiveness(role);
      }
    }

    const instabilityFactor = 1 - Math.min(stabilizerAid, 100) / 100;
    const effectiveInstability = instability * instabilityFactor;

    if (nextEvent.debuff) {
      createAmount *= (aid > 0 ? 1 - aid / 100 : 1) + effectiveInstability;
    } else {
      createAmount *= (aid > 0 ? 1 + aid / 100 : 1) - effectiveInstability;
    }

    createAmount = Math.max(1, Math.floor(createAmount));
  }

  if (nextEvent.persistBeyondEvent) {
    state.player.player = { ...state.player.player };
    state.player.player.monthBuffs = state.player.player.monthBuffs
      ? [...state.player.player.monthBuffs]
      : [];
    if (nextEvent.debuff) {
      state.player.player.monthBuffs = createBuff(
        state.player.player.monthBuffs,
        nextEvent.buff,
        createAmount,
      );
    } else {
      state.player.player.monthBuffs = createBuff(
        state.player.player.monthBuffs,
        nextEvent.buff,
        createAmount,
      );
    }
  } else {
    state.gameEvent.eventBuffs = [...state.gameEvent.eventBuffs];
    state.gameEvent.eventBuffs = createBuff(
      state.gameEvent.eventBuffs,
      nextEvent.buff,
      createAmount,
    );
  }

  state.gameEvent.textHistory.push({
    text: t('You gain <num>{createAmount}</num> <buf>{buffName}</buf>.', {
      createAmount,
      buffName: t(nextEvent.buff.name),
    }),
    sfx: 'Buff',
    buff: nextEvent.buff,
  });
};
