/** Extend the deadline during movement without cancelling a native timer on
 * every frame. The pending timer checks the latest deadline when it wakes. */
export function createMapSettleTimer(delay: number, onSettle: () => void) {
  let deadline = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const check = () => {
    const remaining = deadline - performance.now();
    if (remaining > 0) timer = setTimeout(check, remaining);
    else {
      timer = undefined;
      onSettle();
    }
  };
  return {
    schedule() {
      deadline = performance.now() + delay;
      timer ??= setTimeout(check, delay);
    },
    cancel() {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
    },
  };
}
