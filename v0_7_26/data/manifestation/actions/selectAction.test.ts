import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import type {
  ManifestationAction,
  ManifestationActionContext,
  ManifestationRng,
} from './actionTypes';
import type { ManifestationState } from '../../../types/breakthrough';
import type { GameLocation } from '../../../types/location';
import type { Realm, RealmProgress } from '../../../types/realm';
import type { FallenStarState } from '../../../types/reduxState';

const makeRng = (): ManifestationRng => ({
  next: () => 0,
  nextInt: (_min, _max) => 0,
  nextBoolean: () => true,
});

const baseManifestation: ManifestationState = {
  figmentId: 'figment',
  birthYear: 1,
  birthMonth: 1,
  locationName: 'loc',
  destinationName: undefined,
  focus: 'creativity',
  name: 'Test',
  log: [],
  daysSinceLastLog: 0,
  recentEvents: [],
  seenEvents: [],
  activeQuest: undefined,
  activeScene: undefined,
  creativity: 0,
  empathy: 0,
  agency: 0,
  creativityGiftCooldown: 0,
  empathyCompanionCooldown: 0,
  randomEventCooldown: 0,
  pendingEvent: undefined,
} as unknown as ManifestationState;

const baseLocation: GameLocation = {
  name: 'loc',
  displayName: 'loc',
  description: '',
  image: '',
  icon: '',
  screenEffect: undefined,
  buildings: [],
  enemies: [],
} as unknown as GameLocation;

const baseFallennStar: FallenStarState = {
  activeSites: {},
} as unknown as FallenStarState;

const makeCtx = (
  overrides: Partial<ManifestationActionContext> = {},
): ManifestationActionContext => ({
  manifestation: baseManifestation,
  location: baseLocation,
  playerRealm: 'bodyForging' as Realm,
  playerRealmProgress: 0 as unknown as RealmProgress,
  characters: [],
  knownRecipes: [],
  fallenStar: baseFallennStar,
  rng: makeRng(),
  recentTextKeys: new Set<string>(),
  ...overrides,
});

/**
 * Verifies the structural property that fixes the 210+ day expedition
 * travel delay. `advanceManifestationDays(210)` calls
 * `selectAndResolveAction` once per ~5-day log entry (42 iterations for
 * 210 days), and each call currently tries every action's `resolve(ctx)`
 * in random order until one returns non-null. Most actions return `null`
 * after running rng calls and a `pickLine` filter allocation.
 *
 * The fix: each action declares a cheap `precheck(ctx)` that returns
 * `false` when the action is not viable at the current location, and
 * `selectAndResolveAction` filters the candidate list by precheck BEFORE
 * the random-weighted shuffle.
 */
describe('selectAndResolveAction precheck filtering', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.doUnmock('./index');
  });

  it('does not call resolve on an action whose precheck returns false', async () => {
    const resolveSpy = vi.fn(() => null);
    const precheckSpy = vi.fn(() => false);
    const gatedAction: ManifestationAction = {
      kind: 'observe',
      aspect: 'creativity',
      weight: 1,
      precheck: precheckSpy,
      resolve: resolveSpy,
    };
    const openAction: ManifestationAction = {
      kind: 'idle',
      aspect: 'creativity',
      weight: 0.001,
      resolve: () => ({ text: 'idle', success: false, aspect: 'creativity' as const }),
    };

    vi.doMock('./index', () => ({
      MANIFESTATION_ACTIONS: [gatedAction, openAction],
    }));

    const { selectAndResolveAction } = await import('./selectAction');
    const ctx = makeCtx();
    const result = selectAndResolveAction(ctx);

    expect(precheckSpy).toHaveBeenCalled();
    expect(resolveSpy).not.toHaveBeenCalled();
    expect(result).not.toBeNull();
    expect(result?.text).toBe('idle');
  });

  it('calls precheck for every action so filtering cost is amortized', async () => {
    const precheckSpy = vi.fn(() => true);
    const actions: ManifestationAction[] = Array.from({ length: 22 }, () => ({
      kind: 'idle' as const,
      aspect: 'creativity' as const,
      weight: 1,
      precheck: precheckSpy,
      resolve: () => ({ text: 'ok', success: true, aspect: 'creativity' as const }),
    }));

    vi.doMock('./index', () => ({
      MANIFESTATION_ACTIONS: actions,
    }));

    const { selectAndResolveAction } = await import('./selectAction');
    const ctx = makeCtx();
    selectAndResolveAction(ctx);

    expect(precheckSpy).toHaveBeenCalledTimes(22);
  });

  it('falls back to the idle text when every action precheck returns false', async () => {
    const actions: ManifestationAction[] = Array.from({ length: 5 }, () => ({
      kind: 'idle' as const,
      aspect: 'creativity' as const,
      weight: 1,
      precheck: () => false,
      resolve: () => null,
    }));

    vi.doMock('./index', () => ({
      MANIFESTATION_ACTIONS: actions,
    }));

    const { selectAndResolveAction } = await import('./selectAction');
    const ctx = makeCtx();
    const result = selectAndResolveAction(ctx);

    const text = result.text as { key: string };
    expect(text.key).toBe('Let the day pass quietly.');
    expect(result.success).toBe(false);
  });
});
