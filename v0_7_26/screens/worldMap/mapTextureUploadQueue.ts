interface Upload {
  priority: () => number;
  run: () => void;
  resolve: () => void;
  reject: (error: unknown) => void;
}

/** Network/decoding may finish together. Submit one texture per frame instead
 * of stalling the camera with the whole batch of synchronous GPU uploads. */
export function createMapTextureUploadQueue() {
  const pending: Upload[] = [];
  let frame = 0;
  let disposed = false;
  let active = true;
  const schedule = () => {
    if (!active || disposed || !pending.length || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      pending.sort((left, right) => right.priority() - left.priority());
      const upload = pending.shift();
      if (upload) {
        try {
          upload.run();
          upload.resolve();
        } catch (error: unknown) {
          upload.reject(error);
        }
      }
      schedule();
    });
  };
  return {
    enqueue(priority: () => number, run: () => void): Promise<void> {
      if (disposed) return Promise.resolve();
      return new Promise<void>((resolve, reject) => {
        pending.push({ priority, run, resolve, reject });
        schedule();
      });
    },
    setActive(next: boolean) {
      active = next;
      if (!active && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      schedule();
    },
    dispose() {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      // Release waiting load slots and decoded bitmaps without touching a
      // destroyed GL context. The renderer's normal completion handlers clean up.
      for (const upload of pending) upload.resolve();
      pending.length = 0;
    },
  };
}
