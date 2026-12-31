import { healer, warden } from '../life/worldAspects/scenes/shared/callings';
import type { WorldAspect } from '../../types/worldAspect';
import { shouPlainsName, starDrapedPeakName } from '../locations/locationNames';
import { worldAspectMap } from '../life/worldAspects';
import { heartlandLandscape } from '../life/worldAspects/terrain/heartland';
import { iceLandscape } from '../life/worldAspects/terrain/ice';
import { landscapeScenes } from '../life/worldAspects/scenes';

/** The two free landscapes participate in map painting without becoming selectable life aspects. */
export type MapAspect = Pick<WorldAspect, 'id' | 'rendering'> &
  Partial<Pick<WorldAspect, 'developmentThresholds' | 'displayName' | 'location'>>;
export const freeLandscapes: readonly MapAspect[] = [
  {
    id: 'heartland',
    displayName: 'Heartland',
    location: shouPlainsName,
    rendering: {
      ...heartlandLandscape,
      sceneTerrain: { plain: 'plain', ridge: 'ridge', forest: 'forest', lake: 'river' },
      affinity: healer,
      scenes: landscapeScenes.heartland,
    },
  },
  {
    id: 'ice',
    displayName: 'Ice Fields',
    location: starDrapedPeakName,
    rendering: {
      ...iceLandscape,
      sceneTerrain: { plain: 'firn', ridge: 'nunatak', forest: 'blueIce', lake: 'crevasse' },
      affinity: warden,
      walkable: ['plain', 'forest'],
      scenes: landscapeScenes.ice,
    },
  },
];
export function mapAspect(id: WorldAspect['id']): MapAspect | undefined {
  return worldAspectMap[id] ?? freeLandscapes.find((terrain) => terrain.id === id);
}
