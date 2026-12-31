import { describe, expect, it } from 'vitest';
import {
  getQuestBoardStatus,
  getUnacceptedQuestBoardEntries,
  getVisibleQuestBoardEntries,
} from './questBoardUtils';

const entries = [{ quest: 'available' }, { quest: 'active' }, { quest: 'completed' }];

describe('quest board utilities', () => {
  it('marks active quests as accepted but not completed', () => {
    expect(getQuestBoardStatus('active', ['active'], ['active'])).toEqual({
      accepted: true,
      completed: false,
    });
  });

  it('marks accepted quests without active progress as completed', () => {
    expect(getQuestBoardStatus('completed', [], ['completed'])).toEqual({
      accepted: true,
      completed: true,
    });
  });

  it('does not mark a never-accepted posting as completed', () => {
    expect(getQuestBoardStatus('available', [], [])).toEqual({
      accepted: false,
      completed: false,
    });
  });

  it('filters accepted and active entries from the accept pool', () => {
    expect(getUnacceptedQuestBoardEntries(entries, ['active'], ['completed'])).toEqual([
      { quest: 'available' },
    ]);
  });

  it('keeps completed entries visible on the board', () => {
    expect(getVisibleQuestBoardEntries(entries, ['active'])).toEqual([
      { quest: 'available' },
      { quest: 'completed' },
    ]);
  });
});
