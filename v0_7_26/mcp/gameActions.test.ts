import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { listGameActions, performGameAction, registerGameAction } from './gameActions';
import { gameActionListSchema, gameQuerySchema, pageGameData } from '../../shared/gameMcp';

const disposers: (() => void)[] = [];
afterEach(() => {
  disposers.splice(0).forEach((dispose) => dispose());
  vi.restoreAllMocks();
});
const listed = () =>
  z
    .array(z.object({ id: z.string(), label: z.string() }))
    .parse(JSON.parse(listGameActions().text).actions);

describe('game action permissions and availability', () => {
  it('searches and pages actions without flooding the result', () => {
    for (let index = 0; index < 40; index++)
      disposers.push(
        registerGameAction(() => ({ label: `Travel ${index}`, priority: 0, run: () => {} })),
      );
    const first = JSON.parse(
      listGameActions(gameActionListSchema.parse({ query: 'travel', limit: 3 })).text,
    );
    expect(first).toMatchObject({ total: 40, nextOffset: 3 });
    expect(first.actions).toHaveLength(3);
    const second = JSON.parse(
      listGameActions(gameActionListSchema.parse({ query: 'travel', limit: 3, offset: 3 })).text,
    );
    expect(second.actions[0].label).toBe('Travel 3');
    expect(listGameActions(gameActionListSchema.parse({ query: 'nonexistent' })).text).toContain(
      '"total":0',
    );
  });
  it('blocks underlying actions when a dialog owns the active priority', () => {
    const run = vi.fn();
    disposers.push(registerGameAction(() => ({ label: 'Travel', priority: 0, run })));
    const old = listed()[0].id;
    disposers.push(registerGameAction(() => ({ label: 'Confirm', priority: 2, run })));
    expect(listed().map((action) => action.label)).toEqual(['Confirm']);
    expect(performGameAction(old).isError).toBe(true);
    expect(run).not.toHaveBeenCalled();
  });

  it('rechecks disabled, renamed and removed actions and prevents duplicate execution', () => {
    vi.spyOn(Date, 'now').mockReturnValue(10_000);
    let enabled = true;
    let label = 'Buy one';
    const run = vi.fn();
    const dispose = registerGameAction(() => (enabled ? { label, priority: 0, run } : undefined));
    disposers.push(dispose);
    const id = listed()[0].id;
    enabled = false;
    expect(performGameAction(id).isError).toBe(true);
    enabled = true;
    label = 'Sell all';
    expect(performGameAction(id).isError).toBe(true);
    listed();
    expect(performGameAction(id).isError).not.toBe(true);
    expect(run).toHaveBeenCalledTimes(1);
    expect(performGameAction(id).isError).toBe(true);
    listed();
    dispose();
    expect(performGameAction(id).isError).toBe(true);
  });
});

describe('game data pagination', () => {
  it('reduces an oversized page without skipping records in its continuation', () => {
    const data = Array.from({ length: 40 }, (_, id) => ({ id, long: 'x'.repeat(1200) }));
    const seen: number[] = [];
    let offset: number | null = 0;
    while (offset !== null) {
      const result = pageGameData(
        data,
        gameQuerySchema.parse({ section: 'inventory', limit: 25, offset }),
      );
      expect(result.text.length).toBeLessThanOrEqual(12_000);
      const parsed = JSON.parse(result.text);
      seen.push(...Object.keys(parsed.data).map(Number));
      offset = parsed.nextOffset;
    }
    expect(seen).toEqual(data.map((entry) => entry.id));
  });
  it('supports nested arrays, reports exact totals and does not mutate data', () => {
    const data = { log: ['a', 'b', 'c'] };
    const result = pageGameData(
      data,
      gameQuerySchema.parse({ section: 'combatLog', path: ['log'], limit: 1, offset: 1 }),
    );
    expect(JSON.parse(result.text)).toMatchObject({ total: 3, nextOffset: 2, data: { 1: 'b' } });
    expect(data).toEqual({ log: ['a', 'b', 'c'] });
  });
  it('blocks prototype traversal and bounds oversized responses with explicit omissions', () => {
    expect(
      pageGameData({}, gameQuerySchema.parse({ section: 'character', path: ['constructor'] }))
        .isError,
    ).toBe(true);
    const result = pageGameData(
      { huge: 'x'.repeat(200_001) },
      gameQuerySchema.parse({ section: 'character' }),
    );
    expect(result.isError).not.toBe(true);
    expect(result.text.length).toBeLessThanOrEqual(12_000);
    expect(result.text).toContain('omittedCharacters');
  });
});
