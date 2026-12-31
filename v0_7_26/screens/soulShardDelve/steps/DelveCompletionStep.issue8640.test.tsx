// @vitest-environment jsdom
/**
 * Regression test for issue #8640:
 *   "techniques in soul delve summary don't have a tooltip on hovering"
 *
 * The "Remnants Opened" results dialog renders a `Techniques Learned` section
 * listing each technique the run granted. Before the fix, those technique
 * icons were rendered as bare `Avatar`s with no tooltip, so hovering showed
 * nothing. This test reproduces that by rendering the dialog with a single
 * technique reward and asserting that the technique icon is wrapped in a
 * `GameTooltip` (the same wrapper used by the surrounding `Aspects Awakened`
 * section, which already showed its tooltip correctly).
 *
 * `GameTooltip` is mocked with a transparent wrapper that tags its single
 * child with `data-game-tooltip`. The assertion is on the rendered markup of
 * the technique entry: a wrapped child must carry that attribute. Pre-fix
 * the technique icon is rendered with no wrapper and the query is empty,
 * so the test fails for the right reason.
 */
import React, { createElement, Fragment } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../../store';
import { DelveCompletionStep } from './DelveCompletionStep';
import { SoulShardDelveConfig } from '../../../types/soulShardDelve';
import { PlayerEntitiesProvider } from '../../../components/contexts/playerEntities/PlayerEntitiesContext';

// Mock GameTooltip so we can detect which elements are wrapped without needing
// to drive a real hover and portal through every global provider the real
// GameTooltip pulls in. The mock adds `data-game-tooltip` to its single child.
vi.mock('../../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => {
    // Wrap any single child with the marker. Forwarding through a Fragment
    // keeps multi-child content untouched.
    if (Array.isArray(children)) return createElement(Fragment, null, children);
    return createElement(
      'span',
      { 'data-game-tooltip': 'wrapped' },
      children,
    );
  },
}));

// Stub audio so the click on the dialog close does not call into sound.
vi.mock('../../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

// Stub the dialog itself so the rewards popover renders inline. The real
// `GameDialog` portals into a Paper-driven modal that does not exist in
// jsdom; an inline `<div>` is enough to mount the rewards JSX.
vi.mock('../../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'rewards-dialog' }, children),
}));

// Stub the burst animation - jsdom cannot run requestAnimationFrame work.
vi.mock('../DelveBurst', () => ({
  DelveBurst: () => null,
}));

// Stub the leave portal so jsdom does not try to render the portal image.
vi.mock('../../mysticalRegion/PortalComponent', () => ({
  PortalComponent: () => null,
}));

/** A soul shard delve config with a single technique intensity reward and no
 *  other rewards of interest. The intensity is set so the run's progressQither
 *  (`150`) crosses it on the first frame, populating `techniqueRewards`. */
const buildConfig = (): SoulShardDelveConfig =>
  ({
    key: 'test-shard',
    location: 'test-location',
    thresholdEvents: [],
    intensityRewards: [
      { intensity: 100, unlockTechnique: 'feedTheFlame' },
    ],
    rechargeMonths: 6,
  }) as unknown as SoulShardDelveConfig;

/** A run state with one pending reward and qither past the technique
 *  threshold so the dialog's `earnedIntensityRewards` includes the technique.
 *  `openedRewards` is `[false]` so the Open All button is rendered and the
 *  rewards dialog can be opened by clicking it. */
const buildRun = () =>
  ({
    nodes: [],
    currentRoomIndex: 0,
    currentStageIndex: 0,
    failedRun: false,
    progressQither: 150,
    difficultyMultiplier: 1,
    blessings: [],
    curses: [],
    rewards: [{ pool: 'unused', increasedRarity: false }],
    openedRewards: [false],
  }) as unknown as Parameters<typeof DelveCompletionStep>[0]['currentRun'];

beforeEach(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true });
  Object.defineProperty(window, 'innerHeight', { value: 720, configurable: true });
});

afterEach(() => cleanup());

const renderStep = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(DelveCompletionStep, {
        config: buildConfig(),
        currentRun: buildRun(),
      })),
    ),
  );
};

/** Walk up from a node until a `data-game-tooltip` attribute appears, or run
 *  out of ancestors. Returns the element that carries the marker, or null
 *  when no ancestor in the chain is wrapped. */
const findWrappedAncestor = (el: HTMLElement | null): HTMLElement | null => {
  let cur: HTMLElement | null = el;
  while (cur) {
    if (cur.getAttribute('data-game-tooltip') === 'wrapped') return cur;
    cur = cur.parentElement;
  }
  return null;
};

/** Open the rewards dialog. The component sets `showResults` 1 second after
 *  `openAll`; advance fake timers past that to mount the dialog contents. */
const openRewards = async (container: HTMLElement) => {
  vi.useFakeTimers();
  const openButton = Array.from(container.querySelectorAll('button')).find((b) =>
    /Open All/i.test(b.textContent ?? ''),
  );
  if (!openButton) throw new Error('Open All button not found');
  await act(async () => {
    fireEvent.click(openButton);
    vi.advanceTimersByTime(1100);
  });
  vi.useRealTimers();
};

describe('DelveCompletionStep rewards dialog (issue #8640)', () => {
  it('wraps each technique and crafting technique learned in a GameTooltip so hovering shows the tooltip', async () => {
    const store = configureStore({
      reducer: rootReducer,
      middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
    });
    // A single config that grants both a combat technique and a crafting
    // technique so we can assert both sections in one render.
    const combinedConfig = {
      ...buildConfig(),
      intensityRewards: [
        { intensity: 100, unlockTechnique: 'feedTheFlame' },
        { intensity: 100, unlockCraftingTechnique: 'Wait' },
      ],
    } as unknown as SoulShardDelveConfig;
    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(DelveCompletionStep, {
          config: combinedConfig,
          currentRun: buildRun(),
        })),
      ),
    );
    await openRewards(container);

    // The rewards dialog itself must be mounted.
    const dialog = container.querySelector('[data-testid="rewards-dialog"]');
    expect(dialog).not.toBeNull();

    // Locate the combat technique label.
    const allText = Array.from(dialog!.querySelectorAll('p, span'));
    const techniqueLabel = allText.find((el) =>
      /feedTheFlame/i.test(el.textContent ?? ''),
    );
    expect(techniqueLabel).toBeDefined();

    // The technique label or any of its ancestor Boxes must be wrapped in a
    // GameTooltip. Pre-fix the wrapper is absent and the closest match is null.
    const wrappedTechnique =
      findWrappedAncestor(techniqueLabel as HTMLElement | null) ??
      findWrappedAncestor(
        techniqueLabel?.closest('img')?.parentElement as HTMLElement | null,
      );
    expect(wrappedTechnique).not.toBeNull();

    // Locate the crafting technique label.
    const craftingLabel = allText.find((el) => /\bWait\b/i.test(el.textContent ?? ''));
    expect(craftingLabel).toBeDefined();

    // Same wrapper expectation for the crafting technique entry.
    const wrappedCrafting =
      findWrappedAncestor(craftingLabel as HTMLElement | null) ??
      findWrappedAncestor(
        craftingLabel?.closest('img')?.parentElement as HTMLElement | null,
      );
    expect(wrappedCrafting).not.toBeNull();
  });
});