import { ModScreenFC, ModTabSlot } from '../types/mod';

/**
 * Configuration for a mod-registered tab.
 */
export interface ModTabConfig {
  /**
   * Stable identifier for this tab, unique within the slot. Used as the tab's
   * `value` so the screen knows when this tab is active. Mods should pick a
   * descriptive, namespaced id (e.g. `'myMod_codex'`) to avoid clashes with
   * other mods.
   */
  id: string;
  /**
   * The label displayed on the tab. Passed through `t()` by the host screen so
   * mods can register translation keys with `addTranslation`.
   */
  title: string;
  /**
   * The component rendered when this tab is selected. Receives the same
   * `screenAPI` as a mod screen registered via `addScreen`.
   */
  component: ModScreenFC;
}

export interface RegisteredModTab extends ModTabConfig {
  /** The mod that registered this tab. */
  source: string;
  /** Internal key used for React lists and unregistration. */
  key: string;
}

let nextId = 0;

class ModTabRegistry {
  private tabs: Map<string, RegisteredModTab[]> = new Map();
  private listeners: Map<string, Set<() => void>> = new Map();

  register(slotName: ModTabSlot, mod: string, config: ModTabConfig): string {
    const key = `mod-tab-${++nextId}`;
    const existing = this.tabs.get(slotName) ?? [];
    const duplicate = existing.find((t) => t.id === config.id);
    if (duplicate) {
      console.warn(
        `[mod-tab] tab id "${config.id}" already registered for slot "${slotName}" (by ${duplicate.source}). The new tab from ${mod} will appear alongside it but may behave unpredictably.`,
      );
    }
    this.tabs.set(slotName, [...existing, { ...config, source: mod, key }]);
    this.notify(slotName);
    return key;
  }

  unregister(slotName: ModTabSlot, key: string): void {
    const existing = this.tabs.get(slotName);
    if (!existing) return;
    const filtered = existing.filter((t) => t.key !== key);
    if (filtered.length === 0) {
      this.tabs.delete(slotName);
    } else {
      this.tabs.set(slotName, filtered);
    }
    this.notify(slotName);
  }

  getTabs(slotName: ModTabSlot): RegisteredModTab[] {
    return this.tabs.get(slotName) ?? [];
  }

  subscribe(slotName: ModTabSlot, listener: () => void): () => void {
    let set = this.listeners.get(slotName);
    if (!set) {
      set = new Set();
      this.listeners.set(slotName, set);
    }
    set.add(listener);
    return () => {
      const current = this.listeners.get(slotName);
      if (!current) return;
      current.delete(listener);
      if (current.size === 0) this.listeners.delete(slotName);
    };
  }

  private notify(slotName: ModTabSlot): void {
    this.listeners.get(slotName)?.forEach((fn) => fn());
  }
}

export const modTabRegistry = new ModTabRegistry();
