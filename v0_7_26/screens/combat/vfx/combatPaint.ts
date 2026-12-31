let nextHandle = 0;
let frame = 0;
let pending = new Map<number, FrameRequestCallback>();
let painting: Map<number, FrameRequestCallback> | undefined;

function paint(now: number): void {
  frame = 0;
  const callbacks = pending;
  pending = new Map();
  painting = callbacks;
  for (const [handle, callback] of callbacks) {
    callbacks.delete(handle);
    try {
      callback(now);
    } catch (error: unknown) {
      // A failed layer must not prevent the other layers painting, matching
      // independent native RAF callbacks while preserving the browser error.
      reportError(error);
    }
  }
  painting = undefined;
}

/** Independent canvas layers share one browser callback and one frame timestamp. */
export function requestCombatPaint(callback: FrameRequestCallback): number {
  const handle = ++nextHandle;
  pending.set(handle, callback);
  if (!frame) frame = requestAnimationFrame(paint);
  return handle;
}

export function cancelCombatPaint(handle: number): void {
  pending.delete(handle);
  painting?.delete(handle);
  if (!pending.size && frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
}
