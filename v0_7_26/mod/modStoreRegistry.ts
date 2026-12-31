/**
 * Shared registry that connects the Redux store (owned by SaveRouter) to
 * the mod API (owned by ModLoaderContextProvider).
 *
 * SaveRouter calls setActiveStore() whenever the Redux store is created or
 * replaced (i.e. on save load). modAPI.subscribe / modAPI.getGameStateSnapshot
 * use subscribeToStore() and getStoreSnapshot() to talk directly to the real
 * Redux store without any intermediate proxy or property-setter indirection.
 */

type Unsubscribe = () => void;
type Listener = () => void;

let activeSubscribe: ((listener: Listener) => Unsubscribe) | null = null;
let activeGetState: (() => unknown) | null = null;

// Maps each listener to its current Redux unsubscribe handle.
// The value is replaced by setActiveStore() whenever the store changes.
const registeredListeners = new Map<Listener, Unsubscribe>();

/**
 * Called by SaveRouter when the Redux store is created or replaced.
 * Existing mod listeners are re-subscribed to the new store automatically.
 */
export function setActiveStore(
  subscribe: (listener: Listener) => Unsubscribe,
  getState: () => unknown,
): void {
  // Update both references before touching any subscriptions so that
  // if a listener fires mid-loop it sees a consistent store pair.
  activeSubscribe = subscribe;
  activeGetState = getState;

  // Re-subscribe all tracked listeners to the new store.
  for (const [listener, unsub] of registeredListeners) {
    unsub(); // unsubscribe from the old store
    registeredListeners.set(listener, subscribe(listener));
  }
}

/**
 * Subscribes a listener directly to the current Redux store.
 * Returns an unsubscribe function. If the store is later replaced,
 * the listener is automatically re-subscribed to the new store.
 */
export function subscribeToStore(listener: Listener): Unsubscribe {
  if (activeSubscribe) {
    registeredListeners.set(listener, activeSubscribe(listener));
  } else {
    // Store not yet available — register with a no-op placeholder so that
    // setActiveStore() will subscribe the listener when the store appears.
    registeredListeners.set(listener, () => {});
  }

  return () => {
    registeredListeners.get(listener)?.();
    registeredListeners.delete(listener);
  };
}

/**
 * Returns the current Redux state, identical to calling store.getState()
 * directly. Returns null when no store is active.
 */
export function getStoreSnapshot(): unknown {
  return activeGetState?.() ?? null;
}
