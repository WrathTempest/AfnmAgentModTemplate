import type { WorldAspect } from '../../../types/worldAspect';
import { validateWorldRendering } from '../../../util/worldAspectRendering';
import { illusion } from './illusion';
import { enlightenment } from './enlightenment';
import { fate } from './fate';
import { minorAspectMap, minorAspects } from '../minorAspects';

export const worldAspects: WorldAspect[] = [enlightenment, illusion, fate];

/**
 * Combined map of every aspect (major + minor) so callers can look up either
 * kind by id. The aspect-picker overlay still iterates `worldAspects` for the
 * main-aspect choices; minor aspects appear only in slot pickers.
 */
export const worldAspectMap: Record<string, WorldAspect> = Object.fromEntries(
  [...worldAspects, ...minorAspects].map((aspect) => [aspect.id, aspect]),
);

export function registerWorldAspect(aspect: WorldAspect): void {
  if (!aspect?.id?.trim()) throw new Error('A world aspect requires an ID.');
  if (aspect.id in worldAspectMap) {
    throw new Error(`World aspect "${aspect.id}" is already registered.`);
  }
  const { developmentThresholds, rendering } = aspect;
  if (
    !Array.isArray(developmentThresholds?.sect) ||
    !Array.isArray(developmentThresholds?.workshop) ||
    !Array.isArray(developmentThresholds?.city) ||
    !Array.isArray(developmentThresholds?.shrine) ||
    !Array.isArray(developmentThresholds?.altar)
  ) {
    throw new Error(`World aspect "${aspect.id}" requires thresholds for all five developments.`);
  }
  validateWorldRendering(aspect.id, rendering);

  worldAspectMap[aspect.id] = aspect;
  if (aspect.minor) {
    minorAspectMap[aspect.id] = aspect;
    minorAspects.push(aspect);
  } else {
    worldAspects.push(aspect);
  }
}
