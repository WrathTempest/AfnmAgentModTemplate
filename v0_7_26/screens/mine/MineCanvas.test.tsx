// @vitest-environment jsdom
import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { MineCanvas } from './MineCanvas';
import type { MineCanvasHandle, MineCanvasProps } from './MineCanvasTypes';
import type { ControllerElementActions } from '../../components/controller/controllerTypes';
import { createMineRendererCache, MineRendererCacheContext } from './MineRendererCache';
import { createMineSceneRenderer } from './visuals/MineSceneRenderer';

const actions = vi.hoisted((): { current?: () => ControllerElementActions } => ({}));

vi.mock('./visuals/MineSceneRenderer', () => ({
  createMineSceneRenderer: vi.fn(() => ({ render: vi.fn(), dispose: vi.fn() })),
}));
vi.mock('../../components/controller/useControllerActions', () => ({
  useControllerActions: (_ref: unknown, value: () => ControllerElementActions) => {
    actions.current = value;
  },
}));
vi.mock('../../util/translation', () => ({ t: (value: string) => value }));
vi.mock('../../components/mui/GameIconButton', () => ({
  GameIconButton: ({
    children,
    tooltip: _tooltip,
    disableRipple: _disableRipple,
    ...props
  }: ButtonHTMLAttributes<HTMLButtonElement> & {
    tooltip?: ReactNode;
    disableRipple?: boolean;
  }) => <button {...props}>{children}</button>,
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(600);
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  vi.stubGlobal(
    'requestAnimationFrame',
    vi.fn(() => 1),
  );
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal('IntersectionObserver', undefined);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  actions.current = undefined;
});

function props(renderNode: MineCanvasProps['renderNode']): MineCanvasProps {
  return {
    mineId: 'yinying',
    nodes: [
      {
        id: 'first',
        name: 'First',
        kind: 'ore',
        icon: '',
        rarity: 'mundane',
        position: { x: 100, y: 100 },
        size: 55,
        reached: false,
        unique: false,
      },
    ],
    edges: [],
    vaults: [],
    strata: [],
    quality: 'off',
    defaultViewport: { x: 0, y: 0, zoom: 1 },
    onReady: vi.fn(),
    onViewportChange: vi.fn(),
    onNodeActivate: vi.fn(),
    controllerActive: false,
    renderNode,
  };
}

describe('MineCanvas React overlay publication', () => {
  it('renders landmark signals independently of visible chambers and respects disabled effects', () => {
    const initial: MineCanvasProps = {
      ...props(() => null),
      nodes: [],
      uniqueSignals: [{ x: -13, y: 126 }],
      quality: 'high',
    };
    const view = render(<MineCanvas {...initial} />);
    expect(view.container.querySelectorAll('[data-mine-unique-signal]')).toHaveLength(1);
    expect(view.container.querySelectorAll('[data-mine-node]')).toHaveLength(0);
    view.rerender(<MineCanvas {...initial} quality="off" />);
    expect(view.container.querySelectorAll('[data-mine-unique-signal]')).toHaveLength(0);
  });

  it('retains the canvas and renderer between encounters and releases them with the backing screen', () => {
    const cache = createMineRendererCache();
    const initial = props((node) => <button>{node.name}</button>);
    const content = (visible: boolean) => (
      <MineRendererCacheContext.Provider value={cache}>
        {visible && <MineCanvas {...initial} />}
      </MineRendererCacheContext.Provider>
    );
    const view = render(content(true));
    const canvas = view.container.querySelector('canvas');
    const renderer = vi.mocked(createMineSceneRenderer).mock.results[0]?.value;
    expect(canvas).not.toBeNull();
    expect(createMineSceneRenderer).toHaveBeenCalledTimes(1);

    view.rerender(content(false));
    expect(canvas?.isConnected).toBe(false);
    expect(cancelAnimationFrame).toHaveBeenCalled();
    expect(renderer.dispose).not.toHaveBeenCalled();

    view.rerender(content(true));
    expect(view.container.querySelector('canvas')).toBe(canvas);
    expect(createMineSceneRenderer).toHaveBeenCalledTimes(1);

    view.unmount();
    cache.dispose();
    expect(renderer.dispose).toHaveBeenCalledTimes(1);
  });

  it('shows the centered controller crosshair, selects its chamber and restores mouse mode', () => {
    const initial = props((node) => <button>{node.name}</button>);
    const centered = {
      ...initial,
      controllerActive: true,
      nodes: [{ ...initial.nodes[0], position: { x: 372.5, y: 272.5 } }],
    };
    const view = render(<MineCanvas {...centered} />);
    const cursor = view.getByRole('region', { name: 'First' });
    expect(cursor.hasAttribute('data-controller-map-cursor')).toBe(true);
    expect(cursor.getAttribute('data-controller-default')).toBe('true');
    expect(view.container.querySelector('[data-mine-crosshair]')).not.toBeNull();
    expect(
      view.container.querySelector('.mine-canvas-world')?.getAttribute('data-controller-ignore'),
    ).toBe('true');
    expect(actions.current?.().confirm?.label).toBe('Explore');
    act(() => actions.current?.().confirm?.run());
    expect(initial.onNodeActivate).toHaveBeenCalledWith(centered.nodes[0]);
    act(() => {
      for (let index = 0; index < 10; index++)
        actions.current?.().analog?.({ moveX: 1, moveY: 0, scrollX: 0, scrollY: 0, elapsed: 16 });
    });
    expect(document.activeElement).toBe(cursor);
    expect(actions.current?.().confirm).toBeUndefined();
    expect(view.getByRole('region', { name: 'Interactive Mine Map' })).toBe(cursor);
    view.rerender(<MineCanvas {...centered} controllerActive={false} />);
    expect(view.container.querySelector('[data-mine-crosshair]')).toBeNull();
    expect(cursor.hasAttribute('data-controller-map-cursor')).toBe(false);
    expect(
      view.container.querySelector('.mine-canvas-world')?.hasAttribute('data-controller-ignore'),
    ).toBe(false);
    expect(view.getByRole('button', { name: 'Zoom in' })).toBeDefined();
  });
  it('preserves the compact vertical bottom-left controls, zoom steps and controller visibility', () => {
    const ready = vi.fn<(handle: MineCanvasHandle | undefined) => void>();
    const initial = { ...props(() => null), onReady: ready };
    const view = render(<MineCanvas {...initial} />);
    const controls = view.container.querySelector<HTMLElement>('[data-mine-controls]');
    expect(controls?.style.flexDirection).toBe('column');
    expect(controls?.style.left).toBe('15px');
    expect(controls?.style.bottom).toBe('15px');
    expect(controls?.style.padding).toBe('10px');
    expect(
      [...view.getAllByRole('button')].map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Zoom in', 'Zoom out', 'Reset view']);
    const button = view.getByRole('button', { name: 'Zoom in' });
    expect(getComputedStyle(button).borderRadius).toBe('0px');
    expect(getComputedStyle(button).width).toBe('16px');
    const handle = ready.mock.calls[0]?.[0];
    if (!handle) throw new Error('Missing mine map handle');
    fireEvent.click(button);
    expect(handle.getZoom()).toBeCloseTo(1.2);
    fireEvent.click(view.getByRole('button', { name: 'Zoom out' }));
    expect(handle.getZoom()).toBeCloseTo(1);
    view.rerender(<MineCanvas {...initial} controllerActive />);
    expect(view.container.querySelector('[data-mine-controls]')).toBeNull();
  });
  it('converges after mount and does not schedule another React render for identical overlay IDs', () => {
    const renderNode = vi.fn((node: MineCanvasProps['nodes'][number]) => (
      <button>{node.name}</button>
    ));
    const initial = props(renderNode),
      view = render(<MineCanvas {...initial} />);
    expect(view.container.querySelectorAll('[data-mine-node]')).toHaveLength(1);
    expect(renderNode).toHaveBeenCalledTimes(1);
    for (let index = 0; index < 8; index++) {
      renderNode.mockClear();
      view.rerender(<MineCanvas {...initial} nodes={initial.nodes.map((node) => ({ ...node }))} />);
      // New graph data can recull, but publishing the same membership must not
      // feed setOverlay back into the layout/update path and render twice.
      expect(renderNode).toHaveBeenCalledTimes(1);
    }
  });
  it('mounts a bounded real React overlay for a large overview', () => {
    const renderNode = (node: MineCanvasProps['nodes'][number]) => <button>{node.name}</button>;
    const initial = props(renderNode),
      nodes = Array.from({ length: 5000 }, (_, index) => ({
        ...initial.nodes[0],
        id: String(index),
        name: String(index),
        position: { x: (index % 100) * 75, y: Math.floor(index / 100) * 75 },
      }));
    const view = render(
      <MineCanvas {...initial} nodes={nodes} defaultViewport={{ x: 0, y: 0, zoom: 0.1 }} />,
    );
    expect(view.container.querySelectorAll('[data-mine-node]').length).toBeLessThanOrEqual(4);
  });
});
