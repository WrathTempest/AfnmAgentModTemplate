import type { RenderBounds } from './RenderBounds';

interface BoundsRegistration {
  bounds: { current: RenderBounds };
  technique: { current: HTMLElement | undefined | null };
  hp: { current: HTMLElement | undefined | null };
  buff: { current: HTMLElement | undefined | null };
}

/** Measure combat anchors when a message or attack actually consumes them. */
export function registerCombatBounds(registration: BoundsRegistration): () => void {
  const previous = registration.bounds.current;
  const rects = new Map<HTMLElement, DOMRect>();
  let measuredFrame: number | undefined;
  let active = true;

  const read = (element: HTMLElement | null | undefined): DOMRect | undefined => {
    if (!active || !element) return;
    // DocumentTimeline has one timestamp for the current animation frame. All
    // consumers in that frame share the same measurement, including repeated
    // messages. The next frame samples the live intro, shake and zoom transforms.
    // Without a timeline, measure on each access rather than retain stale bounds.
    const time = document.timeline?.currentTime;
    if (typeof time !== 'number' || time !== measuredFrame) {
      rects.clear();
      measuredFrame = typeof time === 'number' ? time : undefined;
    }
    let rect = rects.get(element);
    if (!rect) {
      rect = element.getBoundingClientRect();
      rects.set(element, rect);
    }
    return rect;
  };

  const bounds: RenderBounds = {
    get hp() {
      return read(registration.hp.current);
    },
    get technique() {
      return read(registration.technique.current);
    },
    get buff() {
      return read(registration.buff.current);
    },
  };
  registration.bounds.current = bounds;
  return () => {
    active = false;
    rects.clear();
    if (registration.bounds.current === bounds) registration.bounds.current = previous;
  };
}
