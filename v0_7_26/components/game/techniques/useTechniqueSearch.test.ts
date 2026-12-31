// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { KnownTechnique } from '../../../types/technique';
import { TechniqueSearchIndex } from './TechniqueSearchIndex';
import { useTechniqueSearch } from './useTechniqueSearch';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('prepares the catalogue before a search and reuses strings across edits and editors', () => {
  vi.useFakeTimers();
  const render = vi.fn((entry: KnownTechnique, ignoreMasteries: boolean) =>
    entry.mastery && !ignoreMasteries ? 'Weapon grants Barrier' : 'Weapon',
  );
  const index = new TechniqueSearchIndex(render);
  const known: KnownTechnique[] = [
    { name: 'Strike', mastery: [{ name: 'Guard', tier: 'empowered' }] },
    { name: 'Slash' },
  ];
  index.warm(known);
  vi.runAllTimers();
  expect(render).toHaveBeenCalledTimes(3);

  const editor = () =>
    renderHook(({ entries, query, ignore }) => useTechniqueSearch(index, entries, query, ignore), {
      initialProps: { entries: known, query: 'barrier', ignore: false },
    });
  const first = editor();
  expect(first.result.current.matchingTechniques).toEqual(new Set(['Strike']));
  first.rerender({
    entries: known.map((entry) => ({ ...entry })),
    query: 'weapon -barrier',
    ignore: false,
  });
  expect(first.result.current.matchingTechniques).toEqual(new Set(['Slash']));
  first.rerender({ entries: known, query: 'barrier', ignore: true });
  expect(first.result.current.matchingTechniques.size).toBe(0);
  first.unmount();
  const second = editor();
  expect(second.result.current.searching).toBe(false);
  expect(render).toHaveBeenCalledTimes(3);
});

it('warms new mastery variants without a query and yields between batches', () => {
  vi.useFakeTimers();
  let now = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  const render = vi.fn((entry: KnownTechnique) => {
    now += 8;
    return entry.mastery?.[0]?.name ?? entry.name;
  });
  const index = new TechniqueSearchIndex(render);
  const known = [{ name: 'Strike' }, { name: 'Slash' }];
  const { result, rerender } = renderHook(
    ({ entries, query }: { entries: KnownTechnique[]; query: string }) =>
      useTechniqueSearch(index, entries, query, false),
    { initialProps: { entries: known, query: '' } },
  );
  act(() => vi.advanceTimersToNextTimer());
  expect(render).toHaveBeenCalledTimes(1);
  act(() => vi.runAllTimers());
  const entries: KnownTechnique[] = [
    { name: 'Strike', mastery: [{ name: 'Guard', tier: 'empowered' }] },
    known[1],
  ];
  rerender({ entries, query: 'guard' });
  act(() => vi.runAllTimers());
  expect(result.current.matchingTechniques).toEqual(new Set(['Strike']));
  expect(render).toHaveBeenCalledTimes(4);
});

it('matches a technique display name while its new mastery tooltip is warming', () => {
  vi.useFakeTimers();
  const index = new TechniqueSearchIndex(() => '');
  const known: KnownTechnique[] = [
    {
      name: 'Target Pressurepoint',
      mastery: [{ name: 'critTempHealth', tier: 'mundane' }],
    },
  ];
  const { result, unmount } = renderHook(() => useTechniqueSearch(index, known, 'true', false));

  expect(result.current.searching).toBe(true);
  expect(result.current.matchingTechniques).toEqual(new Set(['Target Pressurepoint']));
  unmount();
  vi.useRealTimers();
});

it('keeps tooltip matches visible while a changed mastery is reindexed', () => {
  vi.useFakeTimers();
  const index = new TechniqueSearchIndex((entry) =>
    entry.mastery?.[0]?.tier === 'resplendent'
      ? 'True damage after mastery'
      : 'True damage before mastery',
  );
  const known: KnownTechnique[] = [
    { name: 'Strike', mastery: [{ name: 'Focus', tier: 'empowered' }] },
  ];
  const { result, rerender, unmount } = renderHook(
    ({ entries }: { entries: KnownTechnique[] }) => useTechniqueSearch(index, entries, 'true', false),
    { initialProps: { entries: known } },
  );

  act(() => vi.runAllTimers());
  expect(result.current.matchingTechniques).toEqual(new Set(['Strike']));

  const mastered: KnownTechnique[] = [
    { name: 'Strike', mastery: [{ name: 'Focus', tier: 'resplendent' }] },
  ];
  rerender({ entries: mastered });
  expect(result.current.searching).toBe(true);
  expect(result.current.matchingTechniques).toEqual(new Set(['Strike']));

  act(() => vi.runAllTimers());
  expect(result.current.searching).toBe(false);
  expect(result.current.matchingTechniques).toEqual(new Set(['Strike']));
  unmount();
  vi.useRealTimers();
});

// A new renderer process gets a fresh index backed by the same local data.
it('restores searchable text before scheduling any tooltip renders', async () => {
  vi.useFakeTimers();
  let saved: Map<string, string> | undefined;
  const storage = {
    load: async () => saved,
    save: async (texts: Map<string, string>) => {
      saved = new Map(texts);
    },
  };
  const render = vi.fn(() => 'Weapon');
  const known = [{ name: 'Strike' }];
  const first = new TechniqueSearchIndex(render, storage);
  first.warm(known);
  await vi.runAllTimersAsync();
  const reopened = new TechniqueSearchIndex(render, storage);
  reopened.warm(known);
  await vi.runAllTimersAsync();
  expect(reopened.get(known[0], false)).toBe('weapon');
  expect(render).toHaveBeenCalledTimes(1);
});
