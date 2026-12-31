import { describe, expect, it } from 'vitest';

import {
  combatFeedbackButtonLayout,
  getCombatVisibilityButtonLayout,
  getDebugButtonPosition,
} from './debugButtonPosition';

describe('getDebugButtonPosition', () => {
  it('stacks Debug below feedback outside combat and closes the gap when feedback is hidden', () => {
    expect(getDebugButtonPosition(false, false)).toEqual({ top: 64, left: 16 });
    expect(getDebugButtonPosition(false, true)).toEqual({ top: 16, left: 16 });
  });

  it.each([
    { feedbackHidden: false, visibilityBottom: 64, debugBottom: 112 },
    { feedbackHidden: true, visibilityBottom: 16, debugBottom: 64 },
  ])(
    'stacks Debug above Hide UI in combat with feedbackHidden=$feedbackHidden',
    ({ feedbackHidden, visibilityBottom, debugBottom }) => {
      const column = { right: 16, width: 40, height: 40 };
      expect(combatFeedbackButtonLayout).toEqual({ ...column, bottom: 16 });
      expect(getCombatVisibilityButtonLayout(feedbackHidden)).toEqual({
        ...column,
        bottom: visibilityBottom,
      });
      expect(getDebugButtonPosition(true, feedbackHidden)).toEqual({
        ...column,
        bottom: debugBottom,
      });
    },
  );
});
