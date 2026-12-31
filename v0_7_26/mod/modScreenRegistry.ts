import { ModScreenConfig } from '../types/mod';

type ModScreenConfigAndSource = ModScreenConfig & { source: string };

class ModScreenRegistry {
  private screens: Map<string, ModScreenConfigAndSource> = new Map();

  registerScreen(mod: string, config: ModScreenConfig): void {
    if (!config.key) {
      throw new Error('Screen key is required');
    }

    if (this.screens.has(config.key)) {
      console.warn(`Screen with key "${config.key}" is already registered. Overwriting...`);
    }

    this.screens.set(config.key, {
      ...config,
      priority: config.priority ?? 0,
      source: mod,
    });
  }

  getScreen(key: string): ModScreenConfigAndSource | undefined {
    return this.screens.get(key);
  }
}

export const modScreenRegistry = new ModScreenRegistry();
