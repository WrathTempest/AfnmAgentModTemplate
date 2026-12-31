import { createContext } from 'react';
import type { TechniqueSearchStorage } from './techniqueSearchStorage';
import type { KnownTechnique } from '../../../types/technique';

function scheduleIndexWork(run: (deadline?: IdleDeadline) => void) {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(run, { timeout: 250 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, 0);
  return () => clearTimeout(id);
}

// A known technique's enhancement and ordered mastery choices determine its tooltip.
// Without mastery lines, upgrade and overwrite masteries can still change the effects.
export class TechniqueSearchIndex {
  private texts = new Map<string, string>();

  private loading?: Promise<void>;
  private dirty = false;

  constructor(
    private render: (known: KnownTechnique, ignoreMasteries: boolean) => string,
    private storage?: TechniqueSearchStorage,
  ) {}

  private restore() {
    if (this.storage && !this.loading) {
      this.loading = this.storage
        .load()
        .then((texts) => {
          if (texts) this.texts = texts;
        })
        .catch(() => {
          // IndexedDB can be unavailable or full. The in-memory index still works.
          this.storage = undefined;
        });
    }
    return this.loading;
  }

  private key(known: KnownTechnique, ignoreMasteries: boolean) {
    return JSON.stringify([
      known.name,
      known.enhancement ?? 0,
      known.mastery?.map(({ name, tier }) => [name, tier]) ?? [],
      !!known.mastery?.length && ignoreMasteries,
    ]);
  }

  get(known: KnownTechnique, ignoreMasteries: boolean) {
    return this.texts.get(this.key(known, ignoreMasteries));
  }

  warm(techniques: KnownTechnique[], onReady?: () => void) {
    let cursor = 0;
    let cancelled = false;
    let cancel = () => {};
    const run = (deadline?: IdleDeadline) => {
      const end = performance.now() + 6;
      do {
        const known = techniques[Math.floor(cursor / 2)];
        const ignoreMasteries = cursor % 2 === 1;
        const key = this.key(known, ignoreMasteries);
        if (!this.texts.has(key)) {
          this.texts.set(key, this.render(known, ignoreMasteries).toLowerCase());
          this.dirty = true;
        }
        cursor++;
      } while (
        cursor < techniques.length * 2 &&
        performance.now() < end &&
        (!deadline || deadline.timeRemaining() > 0)
      );

      if (cursor < techniques.length * 2) {
        cancel = scheduleIndexWork(run);
        return;
      }
      if (this.dirty && this.storage) {
        this.dirty = false;
        void this.storage.save(this.texts).catch(() => {
          this.storage = undefined;
        });
      }
      onReady?.();
    };
    const start = () => {
      if (!cancelled && techniques.length) cancel = scheduleIndexWork(run);
    };
    const loading = this.restore();
    if (loading) void loading.then(start);
    else start();
    return () => {
      cancelled = true;
      cancel();
    };
  }
}

export const TechniqueSearchContext = createContext<TechniqueSearchIndex | null>(null);
