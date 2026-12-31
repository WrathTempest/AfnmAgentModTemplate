import {
  mapSpriteOutlineBlur,
  mapSpriteOutlineOpacity,
  mapSpriteOutlineRadius,
  createMapSpriteOutlineZoom,
} from './mapSpriteOutline';
import { memo, useEffect, useState } from 'react';
import { useStoreApi } from 'reactflow';

export const MapSpriteOutlineDefs = memo(function MapSpriteOutlineDefs() {
  const store = useStoreApi();
  const [zoom, setZoom] = useState(() => store.getState().transform[2]);
  useEffect(() => {
    const initialZoom = store.getState().transform[2];
    setZoom(initialZoom);
    const outline = createMapSpriteOutlineZoom(initialZoom, setZoom);
    const unsubscribe = store.subscribe((state, previous) => {
      if (state.transform[2] !== previous.transform[2]) outline.update(state.transform[2]);
    });
    return () => {
      unsubscribe();
      outline.dispose();
    };
  }, [store]);
  const zoomAdjustedRadius = Math.max(
    mapSpriteOutlineRadius,
    mapSpriteOutlineRadius / Math.max(zoom, 0.01),
  );
  const zoomAdjustedBlur = Math.max(
    mapSpriteOutlineBlur,
    mapSpriteOutlineBlur / Math.max(zoom, 0.01),
  );
  // The smallest map sprite is 100px. Include its entire outline plus a
  // pixel of slack, instead of allocating a surface twice the sprite's width
  // and height for every filter intermediate.
  // Keep the bounds stable across the normal 0.1–1.5 zoom range too.
  const padding = Math.ceil(Math.max(10, zoomAdjustedRadius + zoomAdjustedBlur * 3)) + 1;
  const borderSource = zoomAdjustedBlur > 0 ? 'softBorder' : 'border';

  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <filter
          id="map-sprite-outline"
          x={`-${padding}%`}
          y={`-${padding}%`}
          width={`${100 + padding * 2}%`}
          height={`${100 + padding * 2}%`}
          colorInterpolationFilters="sRGB"
          primitiveUnits="userSpaceOnUse"
        >
          <feMorphology
            in="SourceAlpha"
            operator="dilate"
            radius={zoomAdjustedRadius}
            result="expanded"
          />
          <feComposite in="expanded" in2="SourceAlpha" operator="out" result="border" />
          {zoomAdjustedBlur > 0 && (
            <feGaussianBlur in="border" stdDeviation={zoomAdjustedBlur} result="softBorder" />
          )}
          {/* SourceAlpha already has black colour channels. Keep its border
              directly, avoiding a flood and composite for the same black. */}
          {mapSpriteOutlineOpacity !== 1 && (
            <feComponentTransfer in={borderSource} result="outline">
              <feFuncA type="linear" slope={mapSpriteOutlineOpacity} />
            </feComponentTransfer>
          )}
          <feMerge>
            <feMergeNode in={mapSpriteOutlineOpacity === 1 ? borderSource : 'outline'} />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
});
