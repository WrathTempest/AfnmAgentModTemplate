import { describe, expect, it } from 'vitest';
import breakthroughReducer, {
  addNewFigmentStyle,
  changeFigmentStyle,
  createNewFigment,
  modifyFigmentStance,
} from './breakthroughSlice';
import type { StoredStance, StoredStyle } from '../../types/entity';

describe('breakthroughSlice figment styles', () => {
  it('keeps edited stances when creating the first saved style', () => {
    let state = breakthroughReducer(undefined, createNewFigment());
    const figmentId = state.lifeFlourishing?.storedFigments[0].id;
    expect(figmentId).toBeDefined();
    if (!figmentId) return;

    const firstStance: StoredStance = {
      name: 'First stance',
      autoName: false,
      techniques: ['First technique'],
    };
    state = breakthroughReducer(
      state,
      modifyFigmentStance({ figmentId, index: 0, stance: firstStance }),
    );

    const nextStyle: StoredStyle = {
      id: 'new-style',
      name: 'New style',
      autoName: false,
      stances: [],
    };
    state = breakthroughReducer(state, addNewFigmentStyle({ figmentId, style: nextStyle }));

    const figment = state.lifeFlourishing?.storedFigments[0];
    expect(figment?.stances).toEqual([]);
    expect(figment?.storedStyles).toHaveLength(2);

    const firstStyle = figment?.storedStyles?.find((style) => style.id !== nextStyle.id);
    expect(firstStyle?.stances).toEqual([firstStance]);

    state = breakthroughReducer(
      state,
      changeFigmentStyle({ figmentId, styleId: firstStyle?.id ?? '' }),
    );
    expect(state.lifeFlourishing?.storedFigments[0].stances).toEqual([firstStance]);
  });
});
