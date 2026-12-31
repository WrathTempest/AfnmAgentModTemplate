// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { observeShardTextFilter } from './observeShardTextFilter';

const instances: VisibilityObserver[] = [];
class VisibilityObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '0px';
  readonly scrollMargin = '0px';
  readonly thresholds = [0];
  observe = vi.fn<(element: Element) => void>();
  unobserve = vi.fn<(element: Element) => void>();
  disconnect = vi.fn();
  takeRecords = () => [];
  constructor(private callback: IntersectionObserverCallback) {
    instances.push(this);
  }
  show(target: Element, isIntersecting: boolean) {
    const rect = new DOMRect();
    this.callback(
      [
        {
          target,
          isIntersecting,
          intersectionRatio: isIntersecting ? 1 : 0,
          time: 0,
          boundingClientRect: rect,
          intersectionRect: rect,
          rootBounds: rect,
        },
      ],
      this,
    );
  }
}

beforeEach(() => {
  instances.length = 0;
  vi.stubGlobal('IntersectionObserver', VisibilityObserver);
});
afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

function fixture() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const pause = vi.fn();
  const resume = vi.fn();
  Object.defineProperties(svg, {
    pauseAnimations: { value: pause },
    unpauseAnimations: { value: resume },
  });
  document.body.append(svg);
  const dispose = observeShardTextFilter(svg);
  return { pause, resume, dispose, observer: instances[0] };
}

it('keeps the unused filter paused despite unrelated game DOM changes', async () => {
  const { pause, resume, dispose, observer } = fixture();
  document.body.append(document.createElement('div'));
  await Promise.resolve();
  expect(pause).toHaveBeenCalledOnce();
  expect(resume).not.toHaveBeenCalled();
  expect(observer.observe).not.toHaveBeenCalled();
  dispose();
});

it('resumes for existing visible shard text and pauses when all shard text leaves view', () => {
  document.body.innerHTML = '<span class="tooltip-shard">First</span><span class="tooltip-shard">Second</span>';
  const [first, second] = document.querySelectorAll('.tooltip-shard');
  const { pause, resume, dispose, observer } = fixture();
  expect(observer.observe).toHaveBeenCalledTimes(2);
  observer.show(first, true);
  observer.show(second, true);
  observer.show(first, false);
  expect(resume).toHaveBeenCalledOnce();
  expect(pause).toHaveBeenCalledOnce();
  observer.show(second, false);
  expect(pause).toHaveBeenCalledTimes(2);
  observer.show(first, true);
  expect(resume).toHaveBeenCalledTimes(2);
  dispose();
});

it('discovers tooltip subtrees and stops the filter when the last tooltip is removed', async () => {
  const { pause, resume, dispose, observer } = fixture();
  const tooltip = document.createElement('div');
  tooltip.innerHTML = '<span class="tooltip-shard">Shard</span>';
  document.body.append(tooltip);
  await Promise.resolve();
  const shard = tooltip.firstElementChild;
  if (!shard) throw new Error('Missing shard text');
  expect(observer.observe).toHaveBeenCalledWith(shard);
  observer.show(shard, true);
  expect(resume).toHaveBeenCalledOnce();
  tooltip.remove();
  await Promise.resolve();
  expect(observer.unobserve).toHaveBeenCalledWith(shard);
  expect(pause).toHaveBeenCalledTimes(2);
  observer.show(shard, true);
  expect(resume).toHaveBeenCalledOnce();
  dispose();
});

it('disconnects observers on provider cleanup', async () => {
  const { dispose, observer } = fixture();
  dispose();
  const shard = document.createElement('span');
  shard.className = 'tooltip-shard';
  document.body.append(shard);
  await Promise.resolve();
  expect(observer.disconnect).toHaveBeenCalledOnce();
  expect(observer.observe).not.toHaveBeenCalled();
});
