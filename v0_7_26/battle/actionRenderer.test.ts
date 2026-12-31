// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawBattleActions } from './actionRenderer';
import {
  ActionSpriteCommands,
  acquireActionSpriteRenderer,
} from '../screens/combat/vfx/actionSpriteRenderer';
import { drawVfxAction } from '../screens/combat/vfx/vfxRenderer';
import { nativeVfx } from '../data/vfx/techniques/native';
import { createActionChoreography } from '../screens/combat/vfx/choreographyMotion';
import type { TechniqueVfxSelection } from '../screens/combat/vfx/techniqueVfx';

vi.mock('../screens/combat/vfx/actionSpriteRenderer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../screens/combat/vfx/actionSpriteRenderer')>()),
  acquireActionSpriteRenderer: vi.fn(),
}));
vi.mock('../screens/combat/vfx/vfxRenderer', () => ({ drawVfxAction: vi.fn() }));

function fixture(ready = true) {
  const action = nativeVfx.attack[0];
  const selection: TechniqueVfxSelection = {
    definition: nativeVfx,
    action,
    choreography: createActionChoreography(action, 0.5, 1),
    strength: 0.5,
    share: 1,
    support: false,
  };
  const source = document.createElement('img');
  source.width = source.height = 10;
  const atlas = document.createElement('canvas');
  const target = document.createElement('canvas');
  const commands = new ActionSpriteCommands();
  const order: string[] = [];
  const render = vi.fn(() => {
    order.push('render');
    return ready;
  });
  vi.mocked(acquireActionSpriteRenderer).mockReturnValue({
    canvas: atlas,
    renderer: { commands, render, prepareSources: async () => {}, dispose: () => {} },
  });
  const alpha: number[] = [];
  let opacity = 1;
  const context = {
    canvas: target,
    get globalAlpha() {
      return opacity;
    },
    set globalAlpha(value: number) {
      opacity = value;
    },
    globalCompositeOperation: 'source-over',
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    setTransform: vi.fn(),
    save: () => {
      alpha.push(opacity);
    },
    restore: () => {
      opacity = alpha.pop() ?? 1;
    },
    drawImage: vi.fn(() => {
      order.push('copy');
    }),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
  };
  Object.defineProperty(target, 'getContext', { value: () => context });
  const ctx = target.getContext('2d');
  if (!ctx) throw new Error('Missing target canvas');
  vi.mocked(drawVfxAction).mockImplementation((destination, _selection, cast) => {
    if (!(destination instanceof ActionSpriteCommands)) order.push(`native-${cast.id}`);
    if (cast.id === 2) {
      destination.beginPath();
      destination.moveTo(cast.x, cast.y);
      destination.lineTo(cast.tx, cast.ty);
      destination.stroke();
    } else destination.drawImage(source, cast.x, cast.y, 10, 10);
  });
  const draw = (direct?: HTMLCanvasElement, ids = [1, 2, 3]) =>
    drawBattleActions(
      ctx,
      1,
      (paint) => {
        for (const id of ids)
          paint(selection, { id, x: id * 10, y: id * 20, tx: 40, ty: 50 }, 0, false, 1);
      },
      direct,
    );
  return { draw, order, render, context, commands, atlas };
}

afterEach(() => vi.restoreAllMocks());

describe('battle effect atlas', () => {
  it('renders once before any copies and preserves native effects between sprite runs', () => {
    const f = fixture();
    f.draw();
    expect(f.render).toHaveBeenCalledTimes(1);
    expect(f.order).toEqual(['render', 'copy', 'native-2', 'copy']);
    expect(f.commands.batches).toHaveLength(2);
    expect(f.context.drawImage).toHaveBeenNthCalledWith(1, f.atlas, 0, 0, 12, 12, 9, 19, 12, 12);
    expect(f.context.drawImage).toHaveBeenNthCalledWith(2, f.atlas, 0, 12, 12, 12, 29, 59, 12, 12);
  });

  it('replays every action in order while textures are unavailable', () => {
    const f = fixture(false);
    f.draw();
    expect(f.order.filter((item) => item.startsWith('native'))).toEqual([
      'native-1',
      'native-2',
      'native-3',
    ]);
  });

  it('reuses its capacity as effect bounds move', () => {
    const f = fixture();
    f.draw();
    const size = [f.atlas.width, f.atlas.height];
    f.draw();
    expect([f.atlas.width, f.atlas.height]).toEqual(size);
  });

  it('renders sprites directly to the supplied combat canvas without copying', () => {
    const f = fixture();
    f.draw(f.atlas, [1, 3]);
    expect(f.order).toEqual(['render']);
    expect(f.atlas.style.visibility).toBe('visible');
    expect([f.atlas.width, f.atlas.height]).toEqual([
      f.context.canvas.width,
      f.context.canvas.height,
    ]);
  });

  it('hides the direct canvas and preserves painter order for mixed effects', () => {
    const f = fixture();
    f.atlas.style.visibility = 'visible';
    f.draw(f.atlas);
    expect(f.atlas.style.visibility).toBe('hidden');
    expect(f.order).toEqual(['render', 'copy', 'native-2', 'copy']);
  });

  it('hides the direct canvas and replays sprites when textures are unavailable', () => {
    const f = fixture(false);
    f.atlas.style.visibility = 'visible';
    f.draw(f.atlas, [1, 3]);
    expect(f.atlas.style.visibility).toBe('hidden');
    expect(f.order.filter((item) => item.startsWith('native'))).toEqual(['native-1', 'native-3']);
  });
});
