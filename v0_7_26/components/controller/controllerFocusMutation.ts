const scopeBoundary =
  'dialog,.MuiModal-root,.MuiAutocomplete-popper,[data-controller-modal],[data-controller-scope],[data-controller-tutorial-target],[data-controller-screen]';

/** Revalidate focus for changes to its control or modal boundaries, not decorative updates. */
export function controllerFocusMutation(
  mutation: MutationRecord,
  focused: HTMLElement | null,
  awaitingDefault: boolean,
  containsBoundary: (element: Element) => boolean = (element) =>
    Boolean(element.querySelector(scopeBoundary)),
): boolean {
  if (awaitingDefault || !focused?.isConnected) return true;
  const target = mutation.target;
  if (!(target instanceof Element)) return false;
  if (mutation.type === 'childList') {
    if (focused.contains(target)) return true;
    return [...mutation.addedNodes, ...mutation.removedNodes].some(
      (node) =>
        node instanceof Element &&
        Boolean(node.contains(focused) || node.matches(scopeBoundary) || containsBoundary(node)),
    );
  }
  if (target.contains(focused) || focused.contains(target)) return true;
  // A class/style change can reveal an existing modal inside a wrapper. Changes
  // to scope markers themselves also matter when a marker was just removed.
  return Boolean(
    mutation.attributeName === 'data-controller-scope' ||
    mutation.attributeName === 'data-controller-modal' ||
    mutation.attributeName === 'data-controller-tutorial-target' ||
    mutation.attributeName === 'data-controller-screen' ||
    target.matches(scopeBoundary) ||
    containsBoundary(target),
  );
}

/** Cache subtree searches across camera transforms, invalidating before testing
 * the whole batch so an earlier relevant mutation cannot leave stale entries. */
export function createControllerFocusMutationFilter() {
  const boundaries = new WeakMap<Element, boolean>();
  const containsBoundary = (element: Element): boolean => {
    const cached = boundaries.get(element);
    if (cached !== undefined) return cached;
    const result = Boolean(element.querySelector(scopeBoundary));
    boundaries.set(element, result);
    return result;
  };
  return (
    mutations: readonly MutationRecord[],
    focused: HTMLElement | null,
    awaitingDefault: boolean,
  ): boolean => {
    for (const mutation of mutations) {
      if (
        mutation.type === 'childList' ||
        mutation.attributeName === 'class' ||
        mutation.attributeName === 'data-controller-modal' ||
        mutation.attributeName === 'data-controller-scope' ||
        mutation.attributeName === 'data-controller-tutorial-target' ||
        mutation.attributeName === 'data-controller-screen'
      ) {
        let element =
          mutation.target instanceof Element ? mutation.target : mutation.target.parentElement;
        while (element) {
          boundaries.delete(element);
          element = element.parentElement;
        }
      }
    }
    return mutations.some((mutation) =>
      controllerFocusMutation(mutation, focused, awaitingDefault, containsBoundary),
    );
  };
}
