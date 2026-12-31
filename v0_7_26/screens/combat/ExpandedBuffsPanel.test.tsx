// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, fireEvent } from '@testing-library/react';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CombatStatsMap } from '../../types/stat';
import { combatStatistics } from '../../types/stat';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import type {
  BuffPanelPosition,
  CombatContextProps,
} from '../../components/contexts/combat/combatContext';
import { MemoCombatBuffBar } from './CombatBuffBar';

// Regression for issue #9300: per-mousemove setState during a buff-bar drag
// re-rendered the entire panel subtree on every frame.
const buffIconRenderSpy = vi.hoisted(() => vi.fn(() => null));
vi.mock('../../components/game/BuffIcon', () => ({
  BuffIcon: buffIconRenderSpy,
}));

/**
 * Regression test for issue #8221:
 * "Buff window close button + move bar can exceed player interactable screen
 *  when more buffs are gained"
 *
 * The expanded buff panel is anchored at the viewport centre and offset by a
 * translate, so it grows upwards as well as downwards. Drag it to the top of
 * the screen, gain buffs, and the title bar (with the close X it carries) is
 * pushed above the top edge: the panel can no longer be closed, and its drag
 * handle is out of reach so it cannot be pulled back down either.
 *
 * jsdom has no layout engine, so the panel's rendered size is supplied by the
 * stub below and growth is delivered through a controllable ResizeObserver.
 * Size is the INPUT to the behaviour under test; what is actually asserted is
 * the component's own output, the transform it renders and the position it
 * persists.
 */

const VIEWPORT_W = 1280;
const VIEWPORT_H = 720;

/** Rendered panel size, standing in for the layout jsdom will not perform. */
const panelSize = { width: 640, height: 240 };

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
    // A real ResizeObserver delivers an initial observation on observe().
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

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((stat) => [stat, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[] = []): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: { ...zeroStats(), hp: 800, barrier: 100, temphp: 50 },
  stance: { name: '', techniques: [] },
  stanceRotationIndex: 0,
  stanceRotation: [],
  usedOverrides: [],
  usedPills: [],
  buffs,
  artefacts: [],
  messages: [],
  animations: [],
  renderScale: 1,
  effectTracking: {},
});

const ENTITY_KEY = 'player';
const ENTITY_NAME = 'Ashen Rumin';

interface Harness {
  /** Every position the panel has committed, oldest first. */
  committed: BuffPanelPosition[];
  panel: HTMLElement;
  /** The title bar, which doubles as the panel's drag handle. */
  titleBar: HTMLElement;
}

const renderOpenPanel = (position: BuffPanelPosition): Harness => {
  const committed: BuffPanelPosition[] = [];
  const context: CombatContextProps = {
    speed: 'Normal',
    setSpeed: () => {},
    previousSpeed: 'Normal',
    speedMult: 1,
    openBuffPanelKeys: [ENTITY_KEY],
    buffPanelPositions: { [ENTITY_KEY]: position },
    toggleBuffPanel: () => {},
    closeBuffPanel: () => {},
    moveBuffPanel: (_key: string, next: BuffPanelPosition) => {
      committed.push(next);
    },
    bringBuffPanelToFront: () => {},
  };

  const { getByText } = render(
    <CombatContext.Provider value={context}>
      <MemoCombatBuffBar
        entity={makeEntity()}
        left
        round={1}
        entityKey={ENTITY_KEY}
        entityName={ENTITY_NAME}
      />
    </CombatContext.Provider>,
  );

  // The panel is portaled to document.body and carries the drag offset on its
  // inline transform; its title is the only text it renders that we control.
  const titleText = getByText(ENTITY_NAME);
  const panel = titleText.closest<HTMLElement>('div[style*="translate"]');
  const titleBar = titleText.parentElement;
  if (!panel || !titleBar) {
    throw new Error('expanded buff panel did not render');
  }
  return { committed, panel, titleBar };
};

/** The offset the panel has actually rendered, read back off its transform. */
const renderedOffset = (panel: HTMLElement): BuffPanelPosition => {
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
  panelSize.width = 640;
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

const BUG_REPORT_DIALOG_Z_INDEX = 1300;

describe('expanded buff panel parked at the top of the screen (issue #8221)', () => {
  it('renders flush against the top edge when its title bar is dragged there', () => {
    const { panel, titleBar } = renderOpenPanel({ x: 0, y: 0 });
    dragTitleBarToTopOfScreen(titleBar);

    expect(renderedEdges(panel).top).toBe(0);
  });

  it('keeps its title bar on-screen when gained buffs double its height', () => {
    const { panel, titleBar } = renderOpenPanel({ x: 0, y: 0 });
    dragTitleBarToTopOfScreen(titleBar);
    const parked = renderedOffset(panel);

    growPanelTo(panelSize.height * 2);

    // Left alone, the panel keeps the offset it was dragged to, and half of the
    // growth goes upwards: the title bar ends up 120px above the screen. That is
    // the bug. The panel must move down instead.
    expect(renderedOffset(panel).y).toBeGreaterThan(parked.y);
    expect(renderedEdges(panel).top).toBe(0);
    expect(renderedEdges(panel).bottom).toBeLessThanOrEqual(VIEWPORT_H);
  });

  it('persists the corrected position so it survives a reopen', () => {
    const { panel, committed, titleBar } = renderOpenPanel({ x: 0, y: 0 });
    dragTitleBarToTopOfScreen(titleBar);

    growPanelTo(panelSize.height * 2);

    expect(committed.at(-1)).toEqual(renderedOffset(panel));
  });

  it('stays on-screen through a buff-by-buff climb to the 70vh cap', () => {
    const { panel, titleBar } = renderOpenPanel({ x: 0, y: 0 });
    dragTitleBarToTopOfScreen(titleBar);

    for (let height = 280; height <= VIEWPORT_H * 0.7; height += 40) {
      growPanelTo(height);
      const edges = renderedEdges(panel);
      expect(edges.top, `panel of height ${height} left the top of the screen`).toBeGreaterThanOrEqual(0);
      expect(edges.bottom, `panel of height ${height} left the bottom of the screen`).toBeLessThanOrEqual(VIEWPORT_H);
    }
  });

  it('pulls a panel reopened from a larger window back on-screen', () => {
    // Dragged to the far right of a 2560-wide window, then reopened at 1280.
    const { panel } = renderOpenPanel({ x: 960, y: 0 });

    expect(renderedEdges(panel).right).toBeLessThanOrEqual(VIEWPORT_W);
  });
});

describe('expanded buff panel z-order vs. the bug-report dialog (issue #9212)', () => {
  it('renders below the bug-report dialog layer so the reporter stays clickable', () => {
    const { panel } = renderOpenPanel({ x: 0, y: 0 });
    const panelZIndex = Number(window.getComputedStyle(panel).zIndex);
    expect(Number.isFinite(panelZIndex)).toBe(true);
    expect(panelZIndex).toBeLessThan(BUG_REPORT_DIALOG_Z_INDEX);
  });
});

const makeBuff = (name: string, stacks: number): Buff => ({
  name,
  icon: 'img',
  stacks,
  canStack: true,
  stats: undefined,
  uniqueId: name,
});

const renderOpenPanelWithBuffs = (
  position: BuffPanelPosition,
  buffs: Buff[],
): Harness => {
  const committed: BuffPanelPosition[] = [];
  const context: CombatContextProps = {
    speed: 'Normal',
    setSpeed: () => {},
    previousSpeed: 'Normal',
    speedMult: 1,
    openBuffPanelKeys: [ENTITY_KEY],
    buffPanelPositions: { [ENTITY_KEY]: position },
    toggleBuffPanel: () => {},
    closeBuffPanel: () => {},
    moveBuffPanel: (_key: string, next: BuffPanelPosition) => {
      committed.push(next);
    },
    bringBuffPanelToFront: () => {},
  };

  const { getByText } = render(
    <CombatContext.Provider value={context}>
      <MemoCombatBuffBar
        entity={makeEntity(buffs)}
        left
        round={1}
        entityKey={ENTITY_KEY}
        entityName={ENTITY_NAME}
      />
    </CombatContext.Provider>,
  );

  const titleText = getByText(ENTITY_NAME);
  const panel = titleText.closest<HTMLElement>('div[style*="translate"]');
  const titleBar = titleText.parentElement;
  if (!panel || !titleBar) {
    throw new Error('expanded buff panel did not render');
  }
  return { committed, panel, titleBar };
};

describe('expanded buff panel drag performance (issue #9300)', () => {
  it('does not re-render buff icons on every mouse move during a drag', () => {
    const buffs = [
      makeBuff('Strength', 5),
      makeBuff('Agility', 3),
      makeBuff('Vitality', 2),
      makeBuff('Focus', 4),
      makeBuff('Resolve', 1),
    ];

    buffIconRenderSpy.mockClear();

    const { titleBar } = renderOpenPanelWithBuffs({ x: 0, y: 0 }, buffs);
    const baselineSpyCalls = buffIconRenderSpy.mock.calls.length;
    expect(baselineSpyCalls).toBe(5);

    act(() => {
      fireEvent.mouseDown(titleBar, { button: 0, clientX: 400, clientY: 400 });
    });

    const beforeMoveSpyCalls = buffIconRenderSpy.mock.calls.length;

    for (let i = 0; i < 6; i++) {
      act(() => {
        fireEvent.mouseMove(window, { clientX: 400 + i * 20, clientY: 400 + i * 20 });
      });
    }

    const afterMoveSpyCalls = buffIconRenderSpy.mock.calls.length;

    act(() => {
      fireEvent.mouseUp(window);
    });

    const afterUpSpyCalls = buffIconRenderSpy.mock.calls.length;

    expect(afterMoveSpyCalls - beforeMoveSpyCalls).toBe(0);
    expect(afterUpSpyCalls - baselineSpyCalls).toBeLessThanOrEqual(5);
  });
});
