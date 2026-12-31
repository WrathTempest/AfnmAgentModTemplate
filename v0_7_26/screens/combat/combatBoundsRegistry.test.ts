// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerCombatBounds } from './combatBoundsRegistry';
import type { RenderBounds } from './RenderBounds';

let frameTime = 0;
const originalTimeline = Object.getOwnPropertyDescriptor(document, 'timeline');

beforeEach(() => {
  frameTime = 0;
  Object.defineProperty(document, 'timeline', {
    configurable: true,
    value: {
      get currentTime() {
        return frameTime;
      },
    },
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return new DOMRect(Number(this.dataset.left ?? 0), 20, 100, 150);
  });
  vi.stubGlobal('requestAnimationFrame', vi.fn());
});
afterEach(() => {
  if (originalTimeline) Object.defineProperty(document, 'timeline', originalTimeline);
  else Reflect.deleteProperty(document, 'timeline');
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function fixture() {
  const bounds: { current: RenderBounds } = { current: {} };
  const sprite = document.createElement('div');
  const technique: { current: HTMLElement | null } = { current: sprite };
  const hp = { current: document.createElement('div') };
  const buff = { current: document.createElement('div') };
  document.body.append(sprite, hp.current, buff.current);
  const dispose = registerCombatBounds({ bounds, technique, hp, buff });
  return { bounds, technique, hp, buff, dispose };
}

describe('combat anchor measurements', () => {
  it('does not poll or force layout while combat animations have no bounds consumers', () => {
    const { hp, dispose } = fixture();
    for (let frame = 0; frame < 180; frame++) {
      frameTime = frame * 16;
      hp.current.style.transform = `translateX(${frame}px)`;
    }
    expect(requestAnimationFrame).not.toHaveBeenCalled();
    expect(HTMLElement.prototype.getBoundingClientRect).not.toHaveBeenCalled();
    dispose();
  });

  it('measures only the requested anchors, once per frame, and follows moving targets', () => {
    const { bounds, hp, technique, dispose } = fixture();
    hp.current.dataset.left = '12';
    expect(bounds.current.hp?.left).toBe(12);
    expect(bounds.current.hp?.left).toBe(12);
    expect(HTMLElement.prototype.getBoundingClientRect).toHaveBeenCalledTimes(1);
    hp.current.dataset.left = '24';
    frameTime += 16;
    expect(bounds.current.hp?.left).toBe(24);
    expect(bounds.current.technique).toBeDefined();
    expect(HTMLElement.prototype.getBoundingClientRect).toHaveBeenCalledTimes(3);
    expect(vi.mocked(HTMLElement.prototype.getBoundingClientRect).mock.contexts).toEqual([
      hp.current,
      hp.current,
      technique.current,
    ]);
    dispose();
  });

  it('reads a replacement anchor in the same frame and handles missing refs', () => {
    const { bounds, technique, dispose } = fixture();
    expect(bounds.current.technique?.left).toBe(0);
    technique.current = document.createElement('div');
    technique.current.dataset.left = '45';
    expect(bounds.current.technique?.left).toBe(45);
    technique.current = null;
    expect(bounds.current.technique).toBeUndefined();
    dispose();
  });

  it('does not retain measurements when the browser has no animation timeline', () => {
    Object.defineProperty(document, 'timeline', { configurable: true, value: undefined });
    const { bounds, hp, dispose } = fixture();
    expect(bounds.current.hp?.left).toBe(0);
    hp.current.dataset.left = '90';
    expect(bounds.current.hp?.left).toBe(90);
    dispose();
  });

  it('releases anchor refs on close and makes retained readers inactive', () => {
    const { bounds, dispose } = fixture();
    const liveBounds = bounds.current;
    expect(liveBounds.hp).toBeDefined();
    dispose();
    expect(bounds.current).toEqual({});
    expect(liveBounds.hp).toBeUndefined();
  });
});
