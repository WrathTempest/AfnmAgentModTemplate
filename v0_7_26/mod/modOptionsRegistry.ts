import { ModOptionsFC } from '../types/mod';

class ModOptionsRegistry {
  private options: Map<string, ModOptionsFC> = new Map();

  register(modName: string, component: ModOptionsFC): void {
    this.options.set(modName, component);
  }

  get(modName: string): ModOptionsFC | undefined {
    return this.options.get(modName);
  }

  has(modName: string): boolean {
    return this.options.has(modName);
  }
}

export const modOptionsRegistry = new ModOptionsRegistry();
