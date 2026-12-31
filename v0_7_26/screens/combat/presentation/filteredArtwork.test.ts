// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { ArenaFilteredArtwork } from './filteredArtwork';
import { GHOST_FILTER } from '../ghostlyEffect';

afterEach(() => vi.restoreAllMocks());

function matrix(scale = 1): DOMMatrix {
  const Matrix = vi.fn<new () => DOMMatrix>();
  return Object.assign(new Matrix(), { a: scale, b: 0, c: 0, d: Math.abs(scale), e: 0, f: 0 });
}

function fixture() {
  const paints: CanvasRenderingContext2D[] = [];
  function context() {
    const Context = vi.fn<new () => CanvasRenderingContext2D>();
    const ctx = new Context();
    ctx.filter = GHOST_FILTER;
    ctx.globalAlpha = 0.7;
    ctx.getTransform = () => matrix();
    ctx.drawImage = vi.fn();
    return ctx;
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
    const paint = context();
    paints.push(paint);
    return paint;
  });
  const ctx = context();
  const image = document.createElement('img');
  const bounds = { x: 10, y: 20, width: 400, height: 600 };
  const cache = new ArenaFilteredArtwork();
  return { paints, ctx, image, bounds, cache };
}

it('filters once across moving, breathing lifeforms and retains glow padding and opacity', () => {
  const f = fixture();
  const filters: string[] = [];
  vi.mocked(f.ctx.drawImage).mockImplementation(() => {
    filters.push(f.ctx.filter);
  });
  for (let frame = 0; frame < 60; frame++)
    f.cache.draw(f.ctx, f.image, f.bounds, frame, 100, 200, 300 + Math.sin(frame) * 1.2);
  expect(f.paints).toHaveLength(1);
  expect(f.paints[0].filter).toBe(GHOST_FILTER);
  expect(f.paints[0].drawImage).toHaveBeenCalledWith(f.image, 10, 20, 400, 600, 32, 32, 208, 304);
  expect(filters).toEqual(Array<string>(60).fill('none'));
  expect(f.ctx.filter).toBe(GHOST_FILTER);
  expect(f.ctx.globalAlpha).toBe(0.7);
  const draw = vi.mocked(f.ctx.drawImage).mock.calls[0];
  expect(draw[1]).toBeLessThan(0);
  expect(draw[2]).toBeLessThan(100);
  expect(draw[3]).toBeGreaterThan(200);
  expect(draw[4]).toBeGreaterThan(300);
});

it('separates pose, filter, crop and zoom variants and clears them on disposal', () => {
  const f = fixture();
  const draw = () => f.cache.draw(f.ctx, f.image, f.bounds, 0, 0, 200, 300);
  draw();
  draw();
  f.ctx.filter = 'brightness(1.3)';
  draw();
  f.bounds.x++;
  draw();
  f.image = document.createElement('img');
  draw();
  f.ctx.getTransform = () => matrix(-2);
  draw();
  expect(f.paints).toHaveLength(5);
  f.cache.clear();
  draw();
  expect(f.paints).toHaveLength(6);
});

it('draws unfiltered art directly without allocating a cache surface', () => {
  const f = fixture();
  f.ctx.filter = 'none';
  f.cache.draw(f.ctx, f.image, f.bounds, 0, 0, 200, 300);
  expect(f.paints).toHaveLength(0);
  expect(f.ctx.drawImage).toHaveBeenCalledWith(f.image, 10, 20, 400, 600, 0, 0, 200, 300);
});

it('evicts old artwork within the memory budget even at extreme zoom', () => {
  const f = fixture();
  const draw = () => f.cache.draw(f.ctx, f.image, f.bounds, 0, 0, 10000, 10000);
  draw();
  const first = vi.mocked(f.ctx.drawImage).mock.calls.at(-1)?.[0];
  for (let i = 0; i < 4; i++) {
    f.cache.draw(f.ctx, document.createElement('img'), f.bounds, 0, 0, 10000, 10000);
  }
  expect(first).toBeInstanceOf(HTMLCanvasElement);
  draw();
  expect(vi.mocked(f.ctx.drawImage).mock.calls.at(-1)?.[0]).not.toBe(first);
  expect(f.paints).toHaveLength(6);
});
