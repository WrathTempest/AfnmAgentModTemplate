import React from 'react';
import { InjectPlacement, ModReduxAPI } from '../types/mod';

export type ModUIInjectHelper = (
  selector: string | HTMLElement,
  content: React.ReactNode,
  placement?: InjectPlacement,
) => void;
export type UIGenerator = (
  api: ModReduxAPI,
  inject: ModUIInjectHelper,
) => void;

export interface RegisteredUIGenerator {
  key: string;
  generator: UIGenerator;
}

let nextId = 0;

class ModUIRegistry {
  private generators: Map<string, RegisteredUIGenerator[]> = new Map();
  private listeners: Map<string, Set<() => void>> = new Map();

  register(slotName: string, generator: UIGenerator): string {
    const key = `mod-ui-${++nextId}`;
    const existing = this.generators.get(slotName) ?? [];
    this.generators.set(slotName, [...existing, { key, generator }]);
    this.notify(slotName);
    return key;
  }

  unregister(slotName: string, key: string): void {
    const existing = this.generators.get(slotName);
    if (!existing) return;
    const filtered = existing.filter((e) => e.key !== key);
    if (filtered.length === 0) {
      this.generators.delete(slotName);
    } else {
      this.generators.set(slotName, filtered);
    }
    this.notify(slotName);
  }

  clear(slotName?: string): void {
    if (slotName !== undefined) {
      this.generators.delete(slotName);
      this.notify(slotName);
    } else {
      for (const name of this.generators.keys()) {
        this.notify(name);
      }
      this.generators.clear();
    }
  }

  getGenerators(slotName: string): RegisteredUIGenerator[] {
    return this.generators.get(slotName) ?? [];
  }

  subscribe(slotName: string, listener: () => void): () => void {
    let set = this.listeners.get(slotName);
    if (!set) {
      set = new Set();
      this.listeners.set(slotName, set);
    }
    set.add(listener);
    return () => {
      set!.delete(listener);
      if (set!.size === 0) this.listeners.delete(slotName);
    };
  }

  private notify(slotName: string): void {
    this.listeners.get(slotName)?.forEach((fn) => fn());
  }
}

export const modUIRegistry = new ModUIRegistry();
