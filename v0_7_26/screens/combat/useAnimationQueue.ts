import React, {
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import type { CombatVfxCue } from '../../types/combatVfx';
import type { CurrentCombatState } from '../../types/combat';
import type { CombatEntity } from '../../types/entity';
import { techniqueVfxLifetime } from './vfx/techniquePlayback';

export interface AnimationEntry {
  id: string;
  animation: string;
  vfx?: CombatVfxCue;
}

interface AnimationQueueContextProps {
  stillPoses?: ReadonlyMap<string, ReadonlySet<string>>;
  addAnimation: (animation: string, vfx?: CombatVfxCue) => void;
  subscribe: (
    key: string,
    listener: () => void,
    immediate?: boolean,
    presentationDelay?: number,
  ) => () => void;
  getSnapshot: (key: string) => AnimationEntry[];
}

const EMPTY: AnimationEntry[] = [];
let queueCounter = 0;
const pendingListeners = new Set<() => void>();
let notificationFrame: number | undefined;

function publishAnimation(listener: () => void): void {
  pendingListeners.add(listener);
  if (notificationFrame !== undefined) return;
  notificationFrame = requestAnimationFrame(() => {
    notificationFrame = undefined;
    const listeners = [...pendingListeners];
    pendingListeners.clear();
    for (const notify of listeners) notify();
  });
}

function cancelPublication(listener: () => void): void {
  pendingListeners.delete(listener);
  if (!pendingListeners.size && notificationFrame !== undefined) {
    cancelAnimationFrame(notificationFrame);
    notificationFrame = undefined;
  }
}

// A ref-backed animation queue with PER-KEY subscriptions.
//
// The queue used to live in React state inside the manager (which is called by
// CombatScreen), and the whole `animationQueue` array was handed through context.
// Every add/remove therefore (a) re-rendered CombatScreen, and (b) changed the
// context value, re-rendering EVERY `useAnimationQueue` consumer. There are
// hundreds of those at runtime (AvatarComponent subscribes 18x and renders per
// entity / party member / companion / guardian; MultiElementAttackComponent
// subscribes 8x per buff visual and artefact), so a single attack/hit/buff
// animation fanned out into a full re-render of the combat tree. That storm, not
// getBoundingClientRect, is what drove the per-frame style recalc.
//
// Now the entries live outside React. Adding/removing an animation rebuilds only
// the affected key's cached snapshot and notifies only the listeners subscribed
// to THAT key, so a component re-renders only when its own animation fires.
class AnimationQueueStore {
  private readonly queueId = ++queueCounter;
  private entries: AnimationEntry[] = [];
  private listeners = new Map<string, Set<() => void>>();
  private immediateListeners = new Map<string, Set<() => void>>();
  private presentationDelays = new Map<string, Map<() => void, number>>();
  // Cached per-key snapshot arrays. useSyncExternalStore requires a stable
  // reference between changes, so these are only rebuilt when the key changes.
  private snapshots = new Map<string, AnimationEntry[]>();
  private counter = 0;
  private speedMult = 1;
  private expirations = new Map<string, number>();
  private expiryTimer?: ReturnType<typeof setTimeout>;
  private nextExpiry = Infinity;

  setSpeedMult(speedMult: number): void {
    this.speedMult = speedMult;
  }

  subscribe = (
    key: string,
    listener: () => void,
    immediate = false,
    presentationDelay = 0,
  ): (() => void) => {
    const subscriptions = immediate ? this.immediateListeners : this.listeners;
    const notify = () => listener();
    let set = subscriptions.get(key);
    if (!set) {
      set = new Set();
      subscriptions.set(key, set);
    }
    set.add(notify);
    if (presentationDelay > 0) {
      const delays = this.presentationDelays.get(key) ?? new Map<() => void, number>();
      delays.set(notify, presentationDelay);
      this.presentationDelays.set(key, delays);
    }
    return () => {
      const current = subscriptions.get(key);
      if (current) {
        current.delete(notify);
        if (current.size === 0) subscriptions.delete(key);
      }
      const delays = this.presentationDelays.get(key);
      delays?.delete(notify);
      if (!delays?.size) this.presentationDelays.delete(key);
      cancelPublication(notify);
    };
  };

  getSnapshot = (key: string): AnimationEntry[] => this.snapshots.get(key) ?? EMPTY;

  clear = (): void => {
    const keys = [...this.snapshots.keys()];
    this.entries = [];
    this.expirations.clear();
    this.scheduleExpiry(Infinity);
    for (const key of keys) this.refresh(key);
  };

  addAnimation = (animation: string, vfx?: CombatVfxCue): void => {
    const id = `${this.queueId}:${animation}:${++this.counter}`;
    this.entries.push({ id, animation, vfx });
    this.refresh(animation);

    const duration = vfx ? techniqueVfxLifetime(vfx, this.speedMult) : 1000 * this.speedMult;
    const delay = Math.max(0, ...(this.presentationDelays.get(animation)?.values() ?? []));
    const expiry = performance.now() + Math.max(0, duration) + delay;
    this.expirations.set(id, expiry);
    if (expiry < this.nextExpiry) this.scheduleExpiry(expiry);
  };

  private scheduleExpiry(expiry: number): void {
    clearTimeout(this.expiryTimer);
    this.nextExpiry = expiry;
    this.expiryTimer = Number.isFinite(expiry)
      ? setTimeout(this.expire, Math.max(1, Math.ceil(expiry - performance.now())))
      : undefined;
  }

  private expire = (): void => {
    const now = performance.now();
    const changed = new Set<string>();
    let next = Infinity;
    this.entries = this.entries.filter((entry) => {
      const expiry = this.expirations.get(entry.id) ?? Infinity;
      if (expiry > now) {
        next = Math.min(next, expiry);
        return true;
      }
      this.expirations.delete(entry.id);
      changed.add(entry.animation);
      return false;
    });
    // A busy frame can make many entries due at once. Publish the final snapshot
    // once per key, instead of rendering every intermediate removal separately.
    this.scheduleExpiry(next);
    for (const key of changed) this.refresh(key);
  };

  // Rebuild the cached snapshot for one key and notify its listeners.
  private refresh(key: string): void {
    const matching = this.entries.filter((e) => e.animation === key);
    if (matching.length === 0) {
      this.snapshots.delete(key);
    } else {
      this.snapshots.set(key, matching);
    }
    // Delayed views start their timers at the event time. Their React listeners
    // still publish through the shared frame below when those timers become due.
    for (const listener of this.immediateListeners.get(key) ?? []) listener();
    const set = this.listeners.get(key);
    if (set) {
      for (const listener of set) publishAnimation(listener);
    }
  }
}

export const AnimationQueueContext = React.createContext<AnimationQueueContextProps>({
  addAnimation: () => {},
  subscribe: () => () => {},
  getSnapshot: () => EMPTY,
});

export const useAnimationQueueManager = (speedOverride?: number, still?: CurrentCombatState) => {
  const speedMult = useContext(CombatContext).speedMult;

  const storeRef = useRef<AnimationQueueStore | undefined>(undefined);
  if (!storeRef.current) {
    storeRef.current = new AnimationQueueStore();
  }
  const store = storeRef.current;
  store.setSpeedMult(speedOverride ?? speedMult);

  // Stable context value: its identity never changes, so consumers never
  // re-render merely because an animation was queued somewhere else.
  return useMemo(() => {
    const stillPoses = still && new Map<string, ReadonlySet<string>>();
    if (stillPoses) {
      const collect = (entity: CombatEntity | undefined, base: string) => {
        if (!entity) return;
        const add = (key: string, cues: string[]) =>
          stillPoses.set(key, new Set(cues.map((cue) => cue.toLowerCase())));
        add(base, entity.animations);
        for (const buff of entity.buffs) {
          if (buff.combatImage?.animations) add(`${base}_buff_${buff.name}`, buff.combatImage.animations);
        }
        entity.party?.forEach((member, i) => collect(member, `${base}_party_${member.partyMemberIndex ?? i}`));
      };
      collect(still.playerState, 'player');
      collect(still.enemyState, 'enemy');
    }
    return {
      stillPoses,
      clear: store.clear,
      addAnimation: store.addAnimation,
      subscribe: store.subscribe,
      getSnapshot: store.getSnapshot,
    };
  }, [store, still]);
};

export const useAnimationQueue = (animationParts: string[], delay?: number): AnimationEntry[] => {
  const animation = animationParts.join('_');
  const { subscribe, getSnapshot } = useContext(AnimationQueueContext);
  const source = useMemo(() => {
    if (!delay) {
      return {
        subscribe: (listener: () => void) => subscribe(animation, listener),
        getSnapshot: () => getSnapshot(animation),
      };
    }
    let visible = EMPTY;
    return {
      getSnapshot: () => visible,
      subscribe: (listener: () => void) => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const refresh = () => {
          clearTimeout(timer);
          const matching = getSnapshot(animation);
          if (!matching.length) {
            if (visible.length) {
              visible = EMPTY;
              publishAnimation(listener);
            }
          } else {
            timer = setTimeout(() => {
              visible = matching;
              publishAnimation(listener);
            }, delay);
          }
        };
        const unsubscribe = subscribe(animation, refresh, true);
        refresh();
        return () => {
          unsubscribe();
          clearTimeout(timer);
          cancelPublication(listener);
        };
      },
    };
  }, [subscribe, getSnapshot, animation, delay]);

  // Publish only visible changes. Mirroring an external-store snapshot through
  // effect + setState rendered every subscriber twice, including nine per petal.
  return useSyncExternalStore(source.subscribe, source.getSnapshot);
};

/** Canvas cues consume queue changes directly, without mounting a React tree per release. */
export function useAnimationQueueEffect(
  animationParts: string[],
  onChange: (entries: readonly AnimationEntry[], started: number) => void,
  delay = 0,
): void {
  const animation = animationParts.join('_');
  const { subscribe, getSnapshot } = useContext(AnimationQueueContext);
  const callback = useRef(onChange);
  useLayoutEffect(() => {
    callback.current = onChange;
  });
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const publish = (started = performance.now()) =>
      callback.current(getSnapshot(animation), started);
    const refresh = () => {
      clearTimeout(timer);
      if (delay && getSnapshot(animation).length) {
        // Preserve the stagger even when timers and bounds reads share a busy frame.
        const started = performance.now() + delay;
        timer = setTimeout(() => publish(started), delay);
      } else publish();
    };
    const unsubscribe = subscribe(animation, refresh, delay > 0, delay);
    refresh();
    return () => {
      unsubscribe();
      clearTimeout(timer);
      callback.current(EMPTY, performance.now());
    };
  }, [animation, delay, subscribe, getSnapshot]);
}
