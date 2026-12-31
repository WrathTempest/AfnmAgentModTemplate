import { describe, expect, it } from 'vitest';
import { entryCanBeCancelled } from './researchUtils';
import type { ResearchQueueEntry } from '../../types/reduxState';

const unfinishedEntry: ResearchQueueEntry = {
  material: 'foo',
  remaining: ['recipeA', 'recipeB'],
  discovered: [],
  progress: 0,
};

const midResearchEntry: ResearchQueueEntry = {
  material: 'foo',
  remaining: ['recipeB'],
  discovered: ['recipeA'],
  progress: 0,
};

const finishedEntry: ResearchQueueEntry = {
  material: 'foo',
  remaining: [],
  discovered: ['recipeA', 'recipeB'],
  progress: 0,
};

/**
 * Regression tests for the research-cancel bug from issue #7660.
 *
 * When a queued material had every recipe uncovered it sat in the queue
 * holding its discoveries until the player unveiled them. The X button on the
 * card still worked, so dismissing it threw the discoveries away with no
 * feedback. The cancel UI must hide itself whenever an entry has discoveries
 * waiting, and the helper that gates it has to agree for brand-new entries.
 */
describe('entryCanBeCancelled', () => {
  it('lets a brand-new entry be pulled back out', () => {
    expect(entryCanBeCancelled(unfinishedEntry)).toBe(true);
  });

  it('locks a partly-studied entry until its discoveries are unveiled', () => {
    expect(entryCanBeCancelled(midResearchEntry)).toBe(false);
  });

  it('locks a finished entry so its discoveries cannot be discarded', () => {
    expect(entryCanBeCancelled(finishedEntry)).toBe(false);
  });
});
