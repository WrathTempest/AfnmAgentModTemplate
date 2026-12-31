/**
 * Registry for UI refresh/version tracking.
 * Used to trigger re-renders of React components, particularly for mod-added content.
 * This is the shared mechanism that both translations and mods use to invalidate state.
 */

type RefreshListener = () => void;

class ModUIRefreshRegistry {
  private version: number = 0;
  private listeners: Set<RefreshListener> = new Set();

  /**
   * Get the current version counter.
   */
  getVersion(): number {
    return this.version;
  }

  /**
   * Trigger a UI refresh by incrementing the version counter.
   * This causes all subscribed components to re-render.
   */
  triggerRefresh(): void {
    this.version += 1;
    this.notifyListeners();
  }

  /**
   * Subscribe to refresh notifications.
   * @param listener - Callback function that will be called on refresh
   * @returns Unsubscribe function
   */
  subscribe(listener: RefreshListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const modUIRefreshRegistry = new ModUIRefreshRegistry();