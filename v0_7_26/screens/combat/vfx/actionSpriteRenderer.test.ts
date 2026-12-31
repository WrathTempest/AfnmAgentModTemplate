// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { ActionSpriteCommands } from './actionSpriteRenderer';

function sprite() {
  const image = document.createElement('img');
  image.width = 100;
  image.height = 50;
  return { image, rect: { x: 0, y: 0, width: 50, height: 50 } };
}

describe('combat sprite batches', () => {
  it('crops retained transformed vertices and ignores rolled-back or offscreen commands', () => {
    const commands = new ActionSpriteCommands();
    const sample = sprite();
    expect(commands.bounds(200, 100)).toBeUndefined();
    commands.translate(20, 10);
    commands.drawSprite(sample, sample, 0, 10, 20, 30, 40);
    expect(commands.bounds(200, 100)).toEqual({ x: 28, y: 28, width: 34, height: 44 });
    commands.drawSprite(sample, sample, 0, 150, 150, 30, 40);
    commands.length = 48;
    expect(commands.bounds(200, 100)).toEqual({ x: 28, y: 28, width: 34, height: 44 });
    commands.reset(1);
    commands.drawSprite(sample, sample, 0, -100, -100, 20, 20);
    expect(commands.bounds(200, 100)).toBeUndefined();
    commands.reset(1);
    commands.drawSprite(sample, sample, 0, -10, -20, 30, 40);
    expect(commands.bounds(200, 100)).toEqual({ x: 0, y: 0, width: 22, height: 22 });
  });
  it('preserves canvas transforms, opacity, interpolation and save/restore', () => {
    const commands = new ActionSpriteCommands();
    const first = sprite();
    const next = { ...first, rect: { ...first.rect, x: 50 } };
    commands.reset(1);
    commands.translate(10, 20);
    commands.scale(2, 3);
    commands.save();
    commands.rotate(Math.PI / 2);
    commands.globalAlpha = 0.4;
    commands.drawSprite(first, next, 0.25, 1, 2, 10, 20);
    expect(commands.vertices[0]).toBeCloseTo(6);
    expect(commands.vertices[1]).toBeCloseTo(23);
    expect([...commands.vertices.slice(2, 6)]).toEqual([0, 0, 0.5, 0]);
    expect(commands.vertices[6]).toBeCloseTo(0.4);
    expect(commands.vertices[7]).toBeCloseTo(0.25);
    commands.restore();
    commands.drawSprite(first, next, 0, 1, 2, 10, 20);
    expect(commands.vertices[48]).toBe(12);
    expect(commands.vertices[49]).toBe(26);
    expect(commands.vertices[54]).toBe(1);
  });

  it('merges consecutive texture pairs without changing translucent painter order', () => {
    const commands = new ActionSpriteCommands();
    const a = sprite(),
      b = sprite();
    commands.reset(1);
    commands.drawSprite(a, a, 0, 0, 0, 10, 10);
    commands.drawSprite(a, a, 0, 0, 0, 10, 10);
    commands.drawSprite(b, b, 0, 0, 0, 10, 10);
    commands.drawSprite(a, a, 0, 0, 0, 10, 10);
    expect(commands.batches.map(({ start, count }) => ({ start, count }))).toEqual([
      { start: 0, count: 12 },
      { start: 12, count: 6 },
      { start: 18, count: 6 },
    ]);
  });

  it('supports prepared canvas frames and grows its vertex buffer without dropping sprites', () => {
    const commands = new ActionSpriteCommands();
    const image = document.createElement('canvas');
    image.width = image.height = 32;
    commands.reset(2);
    for (let i = 0; i < 500; i++) commands.drawImage(image, 1, 2, 10, 20);
    expect(commands.length).toBe(500 * 48);
    expect(commands.batches).toHaveLength(1);
    expect(commands.batches[0].count).toBe(3000);
    expect([...commands.vertices.slice(0, 2)]).toEqual([2, 4]);
    commands.reset(1);
    expect(commands.length).toBe(0);
    expect(commands.batches).toHaveLength(0);
  });

  it('requests the native fallback for authored canvas shadows', () => {
    const commands = new ActionSpriteCommands();
    const sample = sprite();
    commands.reset(1);
    commands.save();
    commands.shadowBlur = 8;
    commands.shadowColor = '#f00';
    commands.drawSprite(sample, sample, 0, 0, 0, 10, 10);
    commands.restore();
    expect(commands.supported).toBe(false);
    commands.reset(1);
    expect(commands.supported).toBe(true);
    commands.shadowColor = '#f00';
    commands.drawSprite(sample, sample, 0, 0, 0, 10, 10);
    expect(commands.supported).toBe(false);
  });
});
