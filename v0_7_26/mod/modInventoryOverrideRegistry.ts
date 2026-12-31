import type { ModInventoryContext, ModInventoryOverrideConfig } from '../types/mod';

export interface RegisteredInventoryOverride extends ModInventoryOverrideConfig {
  source: string;
  key: number;
  priority: number;
}

class ModInventoryOverrideRegistry {
  private overrides: RegisteredInventoryOverride[] = [];
  private listeners = new Set<() => void>();
  private nextKey = 0;

  register(source: string, config: ModInventoryOverrideConfig): () => void {
    const { component, contexts, priority = 0 } = config;
    if (contexts !== undefined && !Array.isArray(contexts)) {
      throw new TypeError('Inventory override contexts must be an array');
    }
    if (typeof priority !== 'number' || Number.isNaN(priority)) {
      throw new TypeError('Inventory override priority must be a number');
    }
    const entry = { component, contexts: contexts?.slice(), priority, source, key: this.nextKey++ };
    this.overrides.push(entry);
    // Stable sorting keeps the first registration at a given priority.
    this.overrides.sort((a, b) => b.priority - a.priority);
    this.notify();
    return () => {
      this.overrides = this.overrides.filter((override) => override !== entry);
      this.notify();
    };
  }

  getOverride(context: ModInventoryContext): RegisteredInventoryOverride | undefined {
    return this.overrides.find((entry) => !entry.contexts || entry.contexts.includes(context));
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }
}

export const modInventoryOverrideRegistry = new ModInventoryOverrideRegistry();
