import { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { Viewport, useOnViewportChange, useStoreApi } from 'reactflow';
import { updateMapViewport } from '../../store/slices/worldMapViewportSlice';
import { createMapPanRasterCache } from './mapPanRasterCache';
import { createMapCameraMotion } from './mapCameraMotion';

// Persist after an interaction ends, never from a timer that can fire mid-pan.
// Keep callbacks stable: ReactFlow writes changed handlers back into its store.
export const MapViewportCacher = memo(function MapViewportCacher() {
  const dispatch = useDispatch();
  const latest = useRef<Viewport | null>(null);
  const persisted = useRef<Viewport | null>(null);
  const store = useStoreApi();
  const rasterCache = useMemo(
    () =>
      createMapPanRasterCache(
        () => store.getState().domNode?.querySelector<HTMLElement>('.react-flow__viewport') ?? null,
      ),
    [store],
  );
  const cameraMotion = useMemo(
    () => createMapCameraMotion(() => store.getState().domNode),
    [store],
  );
  useEffect(
    () => () => {
      rasterCache.dispose();
      cameraMotion.dispose();
    },
    [rasterCache, cameraMotion],
  );

  const remember = useCallback(
    (viewport: Viewport) => {
      latest.current = viewport;
      rasterCache.update(viewport);
      cameraMotion.update(viewport);
    },
    [rasterCache, cameraMotion],
  );

  const persist = useCallback(
    (viewport: Viewport) => {
      latest.current = viewport;
      const previous = persisted.current;
      if (
        previous?.x === viewport.x &&
        previous.y === viewport.y &&
        previous.zoom === viewport.zoom
      )
        return;
      persisted.current = viewport;
      dispatch(updateMapViewport(viewport));
    },
    [dispatch],
  );

  useOnViewportChange({
    onChange: remember,
    onEnd: persist,
  });

  // Closing the map during movement must still preserve its final position.
  useEffect(
    () => () => {
      if (latest.current) {
        persist(latest.current);
      }
    },
    [persist],
  );

  return null;
});
