import { describe, expect, it } from 'vitest';
import { rootReducer, type RootState } from '../../..';
import { handleAdvanceSectRank } from './handleAdvanceSectRank';

const freshState = (): RootState => structuredClone(rootReducer(undefined, { type: '@@INIT' }));

describe('handleAdvanceSectRank', () => {
  it('records the promotion date, gold announcement and analytics exactly once', () => {
    const state = freshState();
    state.calendar = { ...state.calendar, year: 9, month: 6, day: 2 };
    const step = {
      kind: 'advanceSectRank' as const,
      from: 'outerDisciple' as const,
      to: 'innerDisciple' as const,
    };
    const historyLength = state.gameEvent.textHistory.length;

    expect(handleAdvanceSectRank(state, step)).toBe(true);
    expect(state.sect.rank).toBe('innerDisciple');
    expect(state.gameEvent.textHistory.at(-1)).toEqual({
      text: 'Promoted to <gold>Inner Disciple</gold> of the <loc>Nine Mountain Sect</loc>.',
      sfx: 'Text',
    });
    expect(state.sect.promotedAt?.innerDisciple).toEqual({ year: 9, month: 6, day: 2 });
    expect(state.gameEvent.analyticsToReport).toContainEqual({
      kind: 'analytics',
      type: 'progression',
      eventName: 'sect_rank_advanced',
      optionalName: 'innerDisciple',
    });

    expect(handleAdvanceSectRank(state, step)).toBe(true);
    expect(state.gameEvent.analyticsToReport).toHaveLength(1);
    expect(state.gameEvent.textHistory).toHaveLength(historyLength + 1);
  });
});
