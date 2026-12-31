// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, fireEvent } from '@testing-library/react';
import type { CraftingBuff } from '../../types/craftingBuff';
import type { CraftingEntity } from '../../types/entity';
import type { CraftingStatsMap } from '../../types/stat';
import { craftingStatistics } from '../../types/stat';
import {
  defaultProgressState,
  defaultRecipeStats,
} from '../../components/tooltip/defaultCraftingState';
import { CraftingBuffPanel } from './BuffRow';

// Regression for issue #9300: per-mousemove setState during a buff-panel drag
// re-rendered every crafting buff icon and its tooltip subtree on every frame.
const craftingBuffIconRenderSpy = vi.hoisted(() => vi.fn());
vi.mock('../../util/buffCategory', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/buffCategory')>();
  return {
    ...actual,
    getCategoryOutlineSx: (...args: Parameters<typeof actual.getCategoryOutlineSx>) => {
      craftingBuffIconRenderSpy();
      return actual.getCategoryOutlineSx(...args);
    },
  };
});

/**
 * The crafting effects popout has the same shape as the combat buff panel: it
 * is anchored at the viewport centre, offset by a dragged translate, and grows
 * as buffs accumulate over a craft. Parked against the top of the screen it
 * would push its own title bar (and the close button on it) above the top edge,
 * out of reach of both the close button and the drag handle.
 *
 * jsdom performs no layout, so the panel's size is supplied by the stub below
 * and growth is delivered through a controllable ResizeObserver. Size is the
 * INPUT; the assertions are on the component's output, the transform it renders
 * and the position it commits.
 */

const VIEWPORT_W = 1280;
const VIEWPORT_H = 720;

/** Rendered panel size, standing in for the layout jsdom will not perform. */
const panelSize = { width: 520, height: 240 };

const liveObservers = new Set<StubResizeObserver>();

/** jsdom ships no ResizeObserver. This one reports the stubbed panel size and
 *  lets a test deliver an observation on demand, as a reflow would. */
class StubResizeObserver implements ResizeObserver {
  private readonly callback: ResizeObserverCallback;
  private readonly targets = new Set<Element>();

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  observe(target: Element) {
    this.targets.add(target);
    liveObservers.add(this);
    this.deliver();
  }

  unobserve(target: Element) {
    this.targets.delete(target);
  }

  disconnect() {
    this.targets.clear();
    liveObservers.delete(this);
  }

  deliver() {
    const size: ResizeObserverSize = {
      blockSize: panelSize.height,
      inlineSize: panelSize.width,
    };
    const entries: ResizeObserverEntry[] = [...this.targets].map((target) => ({
      target,
      contentRect: new DOMRect(0, 0, panelSize.width, panelSize.height),
      borderBoxSize: [size],
      contentBoxSize: [size],
      devicePixelContentBoxSize: [size],
    }));
    if (entries.length > 0) {
      this.callback(entries, this);
    }
  }
}

/** Re-measure and notify, the way the browser does when content reflows. */
const growPanelTo = (height: number) => {
  panelSize.height = height;
  act(() => {
    for (const observer of liveObservers) {
      observer.deliver();
    }
  });
};

const zeroStats = (): CraftingStatsMap =>
  Object.fromEntries(craftingStatistics.map((stat) => [stat, 0])) as CraftingStatsMap;

const makeEntity = (): CraftingEntity => ({
  realm: 'mundane',
  image: 'img',
  stats: zeroStats(),
  skillBonus: 0,
  craftSkill: 0,
  equipment: [],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
});

interface Position {
  x: number;
  y: number;
}

interface Harness {
  /** Every position the panel has committed, oldest first. */
  committed: Position[];
  panel: HTMLElement;
  /** The title bar, which doubles as the panel's drag handle. */
  titleBar: HTMLElement;
}

const renderPanel = (position: Position, buffs: CraftingBuff[] = []): Harness => {
  const committed: Position[] = [];
  render(
    <CraftingBuffPanel
      entity={makeEntity()}
      recipe={defaultRecipeStats}
      progress={defaultProgressState}
      allStatic={buffs}
      allDynamic={[]}
      position={position}
      onClose={() => {}}
      onMove={(next) => committed.push(next)}
    />,
  );

  // The panel is portaled to document.body and is the only element carrying a
  // translate on its inline style.
  const panel = document.body.querySelector<HTMLElement>('div[style*="translate"]');
  // Structure is panel > header row > drag handle.
  const titleBar = panel?.firstElementChild?.firstElementChild;
  if (!panel || !(titleBar instanceof HTMLElement)) {
    throw new Error('crafting buff panel did not render');
  }
  return { committed, panel, titleBar };
};

const makeBuff = (name: string, stacks: number): CraftingBuff => ({
  name,
  icon: 'img',
  canStack: true,
  stats: undefined,
  effects: [],
  stacks,
  displayLocation: 'none',
});

/** The offset the panel has actually rendered, read back off its transform. */
const renderedOffset = (panel: HTMLElement): Position => {
  const match = panel.style.transform.match(
    /translate\(calc\(-50% ([+-]) ([\d.]+)px\), calc\(-50% ([+-]) ([\d.]+)px\)\)/,
  );
  if (!match) {
    throw new Error(`unexpected transform: ${panel.style.transform}`);
  }
  return {
    x: Number(match[2]) * (match[1] === '-' ? -1 : 1),
    y: Number(match[4]) * (match[3] === '-' ? -1 : 1),
  };
};

/** Where the panel's edges land on screen, given what it rendered. */
const renderedEdges = (panel: HTMLElement) => {
  const offset = renderedOffset(panel);
  return {
    left: VIEWPORT_W / 2 + offset.x - panelSize.width / 2,
    right: VIEWPORT_W / 2 + offset.x + panelSize.width / 2,
    top: VIEWPORT_H / 2 + offset.y - panelSize.height / 2,
    bottom: VIEWPORT_H / 2 + offset.y + panelSize.height / 2,
  };
};

/** Grab the title bar and drag it as far up the screen as the mouse can go. */
const dragTitleBarToTopOfScreen = (titleBar: HTMLElement) => {
  act(() => {
    fireEvent.mouseDown(titleBar, { button: 0, clientX: 400, clientY: 400 });
    fireEvent.mouseMove(window, { clientX: 400, clientY: -100000 });
    fireEvent.mouseUp(window);
  });
};

beforeEach(() => {
  liveObservers.clear();
  panelSize.width = 520;
  panelSize.height = 240;
  vi.stubGlobal('ResizeObserver', StubResizeObserver);
  Object.defineProperty(window, 'innerWidth', { value: VIEWPORT_W, configurable: true });
  Object.defineProperty(window, 'innerHeight', { value: VIEWPORT_H, configurable: true });
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    get: () => panelSize.width,
    configurable: true,
  });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    get: () => panelSize.height,
    configurable: true,
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('crafting effects popout parked at the top of the screen', () => {
  it('renders flush against the top edge when its title bar is dragged there', () => {
    const { panel, titleBar } = renderPanel({ x: 0, y: 0 });
    dragTitleBarToTopOfScreen(titleBar);

    expect(renderedEdges(panel).top).toBe(0);
  });

  it('keeps its title bar on-screen when gained buffs double its height', () => {
    const { panel, titleBar } = renderPanel({ x: 0, y: 0 });
    dragTitleBarToTopOfScreen(titleBar);
    const parked = renderedOffset(panel);

    growPanelTo(panelSize.height * 2);

    // Left alone the panel keeps its dragged offset, and half the growth goes
    // upwards, putting the title bar above the screen. It must move down.
    expect(renderedOffset(panel).y).toBeGreaterThan(parked.y);
    expect(renderedEdges(panel).top).toBe(0);
    expect(renderedEdges(panel).bottom).toBeLessThanOrEqual(VIEWPORT_H);
  });

  it('persists the corrected position so it survives a reopen', () => {
    const { panel, committed, titleBar } = renderPanel({ x: 0, y: 0 });
    dragTitleBarToTopOfScreen(titleBar);

    growPanelTo(panelSize.height * 2);

    expect(committed.at(-1)).toEqual(renderedOffset(panel));
  });

  it('stays on-screen through a buff-by-buff climb to the 70vh cap', () => {
    const { panel, titleBar } = renderPanel({ x: 0, y: 0 });
    dragTitleBarToTopOfScreen(titleBar);

    for (let height = 280; height <= VIEWPORT_H * 0.7; height += 40) {
      growPanelTo(height);
      const edges = renderedEdges(panel);
      expect(edges.top, `panel of height ${height} left the top of the screen`).toBeGreaterThanOrEqual(0);
      expect(
        edges.bottom,
        `panel of height ${height} left the bottom of the screen`,
      ).toBeLessThanOrEqual(VIEWPORT_H);
    }
  });

  it('pulls a panel reopened from a larger window back on-screen', () => {
    // Dragged to the far right of a 2560-wide window, then reopened at 1280.
    const { panel } = renderPanel({ x: 1020, y: 0 });

    expect(renderedEdges(panel).right).toBeLessThanOrEqual(VIEWPORT_W);
  });
});

describe('crafting effects popout drag performance (issue #9300)', () => {
  it('does not re-render buff icons on every mouse move during a drag', () => {
    const buffs = [
      makeBuff('Strength', 5),
      makeBuff('Agility', 3),
      makeBuff('Vitality', 2),
      makeBuff('Focus', 4),
      makeBuff('Resolve', 1),
    ];

    craftingBuffIconRenderSpy.mockClear();

    const { titleBar } = renderPanel({ x: 0, y: 0 }, buffs);
    const baselineSpyCalls = craftingBuffIconRenderSpy.mock.calls.length;
    expect(baselineSpyCalls).toBe(5);

    act(() => {
      fireEvent.mouseDown(titleBar, { button: 0, clientX: 400, clientY: 400 });
    });

    const beforeMoveSpyCalls = craftingBuffIconRenderSpy.mock.calls.length;

    for (let i = 0; i < 6; i++) {
      act(() => {
        fireEvent.mouseMove(window, { clientX: 400 + i * 20, clientY: 400 + i * 20 });
      });
    }

    const afterMoveSpyCalls = craftingBuffIconRenderSpy.mock.calls.length;

    act(() => {
      fireEvent.mouseUp(window);
    });

    const afterUpSpyCalls = craftingBuffIconRenderSpy.mock.calls.length;

    expect(afterMoveSpyCalls - beforeMoveSpyCalls).toBe(0);
    expect(afterUpSpyCalls - baselineSpyCalls).toBeLessThanOrEqual(5);
  });
});
