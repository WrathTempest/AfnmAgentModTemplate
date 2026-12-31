import { locationMap } from '../../data/locations/locations';
import { nineMountainSectName } from '../../data/locations/locationNames';
import { preloadWorldMapTerrainAt } from '../../assets/worldMap/terrainBufferCache';
import type { VfxQuality } from '../../components/contexts/vfx/vfxContext';
import { getLocationCenter } from '../../util/getLocationSize';

const preloadTileCounts: Readonly<Record<VfxQuality, number>> = {
  high: 20,
  medium: 12,
  low: 4,
  off: 0,
};

export function preloadWorldMapTerrainForLocation(
  locationName: string | undefined,
  quality: VfxQuality,
): void {
  const location = locationName ? locationMap[locationName] : undefined;
  const terrainRoot = locationMap[nineMountainSectName];
  if (!location || !terrainRoot) return;

  const locationCenter = getLocationCenter(location);
  const terrainRootCenter = getLocationCenter(terrainRoot);
  preloadWorldMapTerrainAt(
    locationCenter.x,
    locationCenter.y,
    terrainRootCenter,
    preloadTileCounts[quality],
  );
}
