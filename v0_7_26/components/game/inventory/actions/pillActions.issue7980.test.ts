import { describe, it, expect } from 'vitest';
import type { ReactNode } from 'react';
import type { AppDispatch, RootState } from '../../../../store';
import { handleConsumablePillActions } from './pillActions';
import type { ItemActionContext } from '../itemAction';
import { pillarTilePill } from '../../../../data/items/pills/consumablePills/pillarTilePill';
import type { PlayerEntity } from '../../../../types/entity';
import type { BreakthroughState } from '../../../../types/breakthrough';
import type { Item } from '../../../../types/item';
import type { SoundEffectName } from '../../../../types/audio';
import { migratePillarExpansionPillTiles } from '../../../../util/versionMigrator';
import { flag } from '../../../../util/flag';
import { initialGrid } from '../../../../screens/pillarGrid/initialGrid';

interface CapturedAction {
  type?: string;
  payload?: { flag?: string; value?: number };
}

const buildContext = (
  overrides: Partial<ItemActionContext>,
  captured: CapturedAction[],
): ItemActionContext => ({
  item: pillarTilePill as Item,
  player: { realm: 'coreFormation', physicalStats: {}, socialStats: {} } as unknown as PlayerEntity,
  inventory: {
    items: [],
    storage: [],
    recipes: [],
    money: 0,
    favour: 0,
    favoritedItems: [],
    favoritedSellItems: [],
  } as never,
  breakthrough: { previous: {} } as BreakthroughState,
  knownManuals: [],
  flags: {},
  dispatch: ((action: CapturedAction) => {
    captured.push(action);
    return action;
  }) as unknown as AppDispatch,
  setResult: (_result: ReactNode) => {},
  setClicked: (_clicked: boolean) => {},
  playSfx: (_sfx: SoundEffectName) => {},
  usageRestricted: false,
  ...overrides,
});

const consumeFlag = flag(pillarTilePill.name) + 'consumed';

/**
 * Issue #7980: a Pillar Expansion Pill must GIVE its tile increase in any realm,
 * and existing players whose `bonusTiles` was poisoned by the first-pill NaN bug
 * must be repaired retroactively. The earlier "block consumption" fix was wrong.
 */
describe('Pillar Expansion Pill consumption - issue #7980', () => {
  it('exposes the consume button even before the pill\'s realm (works in any realm)', () => {
    const captured: CapturedAction[] = [];
    const ctx = buildContext({}, captured);

    const result = handleConsumablePillActions(ctx);
    expect(result.groups.length).toBeGreaterThan(0);
    expect(result.groups[0]?.id).toBe('consume');
  });

  it('grants +1 bonusTiles (never NaN) on the player\'s first-ever pill', () => {
    const captured: CapturedAction[] = [];
    // Empty flags: `flags['bonusTiles']` is undefined, the exact trigger for the
    // old `undefined + 1 = NaN` bug.
    const ctx = buildContext({ flags: {} }, captured);

    const result = handleConsumablePillActions(ctx);
    const button = result.groups[0]?.buttons[0];
    expect(button).toBeDefined();
    button?.onClick?.();

    const bonusTilesAction = captured.find((a) => a.payload?.flag === 'bonusTiles');
    expect(bonusTilesAction).toBeDefined();
    expect(bonusTilesAction?.payload?.value).toBe(1);
    expect(Number.isNaN(bonusTilesAction?.payload?.value)).toBe(false);
  });

  it('does not consume a pill after the global bonus tile cap is reached', () => {
    const captured: CapturedAction[] = [];
    const ctx = buildContext({ flags: { bonusTiles: 10 } }, captured);

    const result = handleConsumablePillActions(ctx);
    const button = result.groups[0]?.buttons[0];

    expect(button?.disabled).toBe(true);
    button?.onClick?.();
    expect(captured).toHaveLength(0);
  });
});

describe('migratePillarExpansionPillTiles - issue #7980 retroactive repair', () => {
  const makeState = (
    flags: Record<string, number>,
    pillarCreation?: { grid?: string[]; tilePool?: number },
  ): RootState =>
    ({
      gameData: { flags },
      breakthrough: pillarCreation ? { pillarCreation } : {},
    }) as unknown as RootState;

  it('repairs a NaN bonusTiles by crediting every consumed pill', () => {
    const state = makeState({ [consumeFlag]: 5, bonusTiles: NaN });

    const changed = migratePillarExpansionPillTiles(state);

    expect(changed).toBe(true);
    expect(state.gameData.flags['bonusTiles']).toBe(5);
  });

  it('raises an under-counted bonusTiles up to the pill count', () => {
    // Only the 2 pills eaten in pillarCreation were credited; the 3 eaten during
    // core formation were lost. bonusTiles should be topped up to 5.
    const state = makeState({ [consumeFlag]: 5, bonusTiles: 2 });

    const changed = migratePillarExpansionPillTiles(state);

    expect(changed).toBe(true);
    expect(state.gameData.flags['bonusTiles']).toBe(5);
  });

  it('caps the credited bonus at the pillar hard ceiling of 10', () => {
    const state = makeState({ [consumeFlag]: 25, bonusTiles: NaN });

    migratePillarExpansionPillTiles(state);

    expect(state.gameData.flags['bonusTiles']).toBe(10);
  });

  it('leaves a healthy save untouched (idempotent no-op)', () => {
    const state = makeState({ [consumeFlag]: 3, bonusTiles: 3 });

    const changed = migratePillarExpansionPillTiles(state);

    expect(changed).toBe(false);
    expect(state.gameData.flags['bonusTiles']).toBe(3);
  });

  it('does not touch a save that never consumed the pill', () => {
    const state = makeState({ bonusTiles: 4 });

    const changed = migratePillarExpansionPillTiles(state);

    expect(changed).toBe(false);
    expect(state.gameData.flags['bonusTiles']).toBe(4);
  });

  it('tops up a provably-short tilePool on an initialised pillar', () => {
    // Base grid laid down, no tiles placed beyond it, but only 1 bonus tile
    // reached the pool though 4 pills were eaten. The 3 missing tiles are added.
    const state = makeState(
      { [consumeFlag]: 4, bonusTiles: NaN },
      { grid: [...initialGrid], tilePool: 1 },
    );

    migratePillarExpansionPillTiles(state);

    expect(state.gameData.flags['bonusTiles']).toBe(4);
    // Floor: grid + pool must cover initialGrid.length + bonusTiles.
    expect(state.breakthrough.pillarCreation?.tilePool).toBe(4);
  });

  it('never over-grants tilePool when the pillar was already expanded', () => {
    // Reporter's case: 102 tiles placed, at max size. Only the ceiling needs
    // fixing; the pool must not gain phantom tiles.
    const grid = Array.from({ length: 102 }, (_v, i) => `t${i}`);
    const state = makeState({ [consumeFlag]: 5, bonusTiles: NaN }, { grid, tilePool: 0 });

    migratePillarExpansionPillTiles(state);

    expect(state.gameData.flags['bonusTiles']).toBe(5);
    expect(state.breakthrough.pillarCreation?.tilePool).toBe(0);
  });
});
