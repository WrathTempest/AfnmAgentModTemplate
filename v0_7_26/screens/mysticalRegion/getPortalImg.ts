import { portalImages } from '../../data/mysticalRegion/portalImages';
import type { RegionProgress } from '../../types/mysticalRegion';

export const getPortalImg = (currentProgress: RegionProgress): string =>
  portalImages[currentProgress];
