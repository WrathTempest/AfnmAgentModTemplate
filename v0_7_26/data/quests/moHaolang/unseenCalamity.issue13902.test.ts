import { describe, expect, it } from 'vitest';
import { getQuestCurrentStepIndex } from '../../../store/slices/questSlice';
import type { QuestProgressState } from '../../../types/quest';
import { isQuestStepAtLocation } from '../../../util/questStepLocation';
import { moHaolangName } from '../../characters/moHaolang/moHaolangFlags';
import { settlementNames } from '../../locations/locationNames';
import { unseenCalamity } from './unseenCalamity';

// Progress from the issue's save, with unrelated combat tallies omitted.
const waitingForMessenger: QuestProgressState = {
  name: unseenCalamity.name,
  seenUpTo: 1,
  completed: [0],
  waitMonths: { 0: 9 },
  killTally: {},
  raidsComplete: 215,
};

describe('Unseen Calamity messenger', () => {
  it.each(settlementNames)('offers the stuck quest at %s without exploration', (name) => {
    const index = getQuestCurrentStepIndex(waitingForMessenger, {});
    expect(index).toBe(1);
    expect(isQuestStepAtLocation(unseenCalamity.steps[index], { name })).toBe(true);
  });

  it('continues to Mo Haolang after receiving the summons', () => {
    const index = getQuestCurrentStepIndex({ ...waitingForMessenger, completed: [0, 1] }, {});
    expect(unseenCalamity.steps[index]).toMatchObject({
      kind: 'speakToCharacter',
      character: moHaolangName,
    });
  });

  it('keeps the nine-month wait before the messenger', () => {
    const index = getQuestCurrentStepIndex(
      { ...waitingForMessenger, completed: [], waitMonths: { 0: 8 } },
      {},
    );
    expect(index).toBe(0);
    expect(isQuestStepAtLocation(unseenCalamity.steps[index], { name: settlementNames[0] })).toBe(
      false,
    );
  });
});
