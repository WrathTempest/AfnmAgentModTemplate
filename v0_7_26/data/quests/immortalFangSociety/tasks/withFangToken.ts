import { Quest } from '../../../../types';
import { fangToken } from '../../../items/tokens/fangToken';

/**
 * Wrap a realmbreaker hunt quest so it grants a Fang Token on victory and
 * surfaces the token in the quest card's reward list. Mirrors the pattern used
 * by `withSerpentTokens` in jadeSerpentRequests.ts.
 */
export const withFangToken = (quest: Quest, count: number): Quest => {
  for (const step of quest.steps) {
    if (step.kind !== 'event') continue;
    for (const eventStep of step.event.steps) {
      if (eventStep.kind === 'combat') {
        eventStep.victory.push({
          kind: 'addItem',
          item: { name: fangToken.name },
          amount: '' + count,
        });
      }
    }
  }
  quest.rewards.push({
    kind: 'item',
    item: { name: fangToken.name },
    amount: count,
  });
  return quest;
};
