import { useEffect, useSyncExternalStore } from 'react';

interface TutorialSurface {
  name: string;
  depth: number;
  containerId?: string;
}

const surfaces = new Map<symbol, TutorialSurface>();
const listeners = new Set<() => void>();
let currentSurface: TutorialSurface | undefined;

const publish = () => {
  let top: TutorialSurface | undefined;
  for (const surface of surfaces.values()) {
    if (!top || surface.depth >= top.depth) top = surface;
  }
  if (top?.name === currentSurface?.name && top?.containerId === currentSurface?.containerId)
    return;
  currentSurface = top;
  listeners.forEach((listener) => listener());
};

export const useTutorialSurface = (
  name: string | undefined,
  depth: number,
  containerId?: string,
) => {
  useEffect(() => {
    if (!name) return;
    const key = Symbol(name);
    surfaces.set(key, { name, depth, containerId });
    publish();
    return () => {
      surfaces.delete(key);
      publish();
    };
  }, [name, depth, containerId]);
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getSnapshot = () => currentSurface;

/** The foremost dialog or tab; undefined when the main screen is unobscured. */
export const useTutorialContext = () => useSyncExternalStore(subscribe, getSnapshot);
