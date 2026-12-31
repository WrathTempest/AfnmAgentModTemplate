import { describe, it, expect } from 'vitest';
import { resolveImagePack } from './resolveImagePack';
import { EntityImage } from '../types/entityImage';

describe('resolveImagePack', () => {
  it('fills every empty stance slot from the nearest defined priority, then idle', () => {
    const image: EntityImage = { idle: 'idle.png', support: 'sup.png' };
    const pack = resolveImagePack(image, {});
    expect(pack.idle).toBe('idle.png');
    // support is defined; defensive falls to the nearest (support); hit -> idle.
    expect(pack.support).toBe('sup.png');
    expect(pack.defensive).toBe('sup.png');
    expect(pack.hit).toBe('idle.png');
  });

  it('fills crafting slots from their matching combat pose when absent', () => {
    const image: EntityImage = { idle: 'idle.png', support: 'sup.png', aggressive: 'agg.png' };
    const pack = resolveImagePack(image, {});
    expect(pack.craftingSupport).toBe('sup.png');
    expect(pack.craftingFusion).toBe('agg.png');
  });

  it('uses a dedicated crafting slot when supplied', () => {
    const image: EntityImage = {
      idle: 'idle.png',
      support: 'sup.png',
      craftingSupport: 'craft-sup.png',
    };
    expect(resolveImagePack(image, {}).craftingSupport).toBe('craft-sup.png');
  });

  it('picks the first variant whose condition matches, merged over the base', () => {
    const image: EntityImage = {
      idle: 'base-idle.png',
      hit: 'base-hit.png',
      variants: [
        { condition: 'wounded == 1', idle: 'wounded-idle.png' },
        { condition: 'eclipse == 1', idle: 'eclipse-idle.png' },
      ],
    };
    const pack = resolveImagePack(image, { wounded: 1 });
    expect(pack.idle).toBe('wounded-idle.png');
    // The variant omits hit, so it inherits the base hit.
    expect(pack.hit).toBe('base-hit.png');
  });

  it('falls back to the base when no variant condition matches', () => {
    const image: EntityImage = {
      idle: 'base-idle.png',
      variants: [{ condition: 'wounded == 1', idle: 'wounded-idle.png' }],
    };
    expect(resolveImagePack(image, {}).idle).toBe('base-idle.png');
  });

  it('carries per-slot scale/offset, defaulting scale to 1', () => {
    const image: EntityImage = {
      idle: 'idle.png',
      support: 'sup.png',
      supportScale: 2,
      supportOffset: { x: 10, y: -5 },
    };
    const pack = resolveImagePack(image, {});
    expect(pack.idleScale).toBe(1);
    expect(pack.supportScale).toBe(2);
    expect(pack.supportOffset).toEqual({ x: 10, y: -5 });
    // defensive derives from support, so it inherits support's scale/offset.
    expect(pack.defensiveScale).toBe(2);
    expect(pack.defensiveOffset).toEqual({ x: 10, y: -5 });
    // hit derives from idle, which has no overrides.
    expect(pack.hitScale).toBe(1);
    expect(pack.hitOffset).toBeUndefined();
  });

  it('treats an empty condition as always-active', () => {
    const image: EntityImage = {
      idle: 'base-idle.png',
      variants: [{ idle: 'always-idle.png' }],
    };
    expect(resolveImagePack(image, {}).idle).toBe('always-idle.png');
  });
});
