import type { WorldSceneStep } from '../types/worldScene';
import type {
  WorldAspectRendering,
  WorldWaterDefinition,
  WorldWaterMaterial,
} from '../types/worldAspectRendering';

function validTag(tag: unknown): boolean {
  return typeof tag === 'string' && tag.trim().length > 0;
}

function validColor(rgb: unknown) {
  return (
    Array.isArray(rgb) &&
    rgb.length === 3 &&
    rgb.every((channel) => Number.isFinite(channel) && channel >= 0 && channel <= 255)
  );
}

function validMaterial(material: WorldWaterMaterial): boolean {
  if (!material || ![material.shallow, material.deep, material.gleam].every(validColor))
    return false;
  const { fall, opacity, frost, thaw, heat, warmLight, texture, shade } = material;
  if (
    ![opacity, frost, thaw, heat, warmLight].every(
      (value) => value === undefined || (Number.isFinite(value) && value >= 0 && value <= 1),
    )
  )
    return false;
  if (texture !== undefined && !validTag(texture)) return false;
  if (shade !== undefined && !validTag(shade)) return false;
  if (fall !== undefined) {
    if (!Number.isFinite(fall?.speed) || fall.speed <= 0) return false;
    if (
      fall.ramp !== undefined &&
      (!Array.isArray(fall.ramp) || fall.ramp.length < 2 || !fall.ramp.every(validColor))
    )
      return false;
  }
  return true;
}

function validWater(water: WorldWaterDefinition): boolean {
  if (!Array.isArray(water?.tags) || !water.tags.every(validTag)) return false;
  const { material, plumes, transitions } = water;
  if (material !== undefined && !validMaterial(material)) return false;
  if (plumes !== undefined) {
    if (!Array.isArray(plumes)) return false;
    for (const plume of plumes) {
      if (
        !Number.isInteger(plume?.minimumCells) ||
        plume.minimumCells < 1 ||
        typeof plume.create !== 'function'
      )
        return false;
    }
  }
  if (transitions !== undefined) {
    if (!Array.isArray(transitions)) return false;
    for (const rule of transitions) {
      if (
        !validTag(rule?.withTag) ||
        !Number.isFinite(rule.spacing) ||
        rule.spacing <= 0 ||
        typeof rule.create !== 'function'
      )
        return false;
    }
  }
  return true;
}

/** Validate JavaScript mods before making them visible to either aspect picker. */
export function validateWorldRendering(id: string, rendering: WorldAspectRendering): void {
  if (typeof rendering?.terrain?.paint !== 'function') {
    throw new Error(`World aspect "${id}" requires a province painter.`);
  }
  if (!validWater(rendering.water)) {
    throw new Error(`World aspect "${id}" has an invalid water definition.`);
  }
  const landmarks = rendering.sceneTerrain;
  if (
    (landmarks !== undefined &&
      (!landmarks ||
        [landmarks.plain, landmarks.ridge, landmarks.forest, landmarks.lake].some(
          (value) => typeof value !== 'function' && (typeof value !== 'string' || !value.trim()),
        ))) ||
    (rendering.prepareSites !== undefined && typeof rendering.prepareSites !== 'function')
  ) {
    throw new Error('Invalid scene terrain for world aspect ' + id);
  }
  if (!Array.isArray(rendering.scenes)) {
    throw new Error(`World aspect "${id}" requires a scene pool.`);
  }
  const ids = new Set<string>();
  for (const scene of rendering.scenes) {
    const inputs = scene?.inputs;
    if (
      !scene?.id?.trim() ||
      ids.has(scene.id) ||
      !inputs ||
      typeof inputs !== 'object' ||
      (inputs.location !== undefined && typeof inputs.location !== 'function') ||
      (inputs.shoreline !== undefined && typeof inputs.shoreline !== 'boolean') ||
      (inputs.site !== undefined && typeof inputs.site !== 'function') ||
      (inputs.weight !== undefined && typeof inputs.weight !== 'function') ||
      [inputs.features, inputs.participants].some(
        (conditions) =>
          conditions !== undefined &&
          (!conditions ||
            typeof conditions !== 'object' ||
            Array.isArray(conditions) ||
            Object.values(conditions).some((check) => typeof check !== 'function')),
      ) ||
      !scene.steps?.length ||
      !validSteps(scene.steps, new Set())
    ) {
      throw new Error(`Invalid scene "${scene?.id}" for world aspect "${id}".`);
    }
    ids.add(scene.id);
  }
}

function validSteps(
  steps: readonly WorldSceneStep[],
  ancestors: Set<readonly WorldSceneStep[]>,
): boolean {
  if (!Array.isArray(steps) || ancestors.has(steps)) return false;
  ancestors.add(steps);
  for (const step of steps) {
    if (step?.kind === 'animation') {
      if (
        (typeof step.tracks !== 'function' && !Array.isArray(step.tracks)) ||
        !Number.isFinite(step.duration) ||
        step.duration <= 0 ||
        (step.path !== undefined && typeof step.path !== 'function') ||
        (step.updates !== undefined &&
          typeof step.updates !== 'function' &&
          (!Array.isArray(step.updates) ||
            step.updates.some(
              (update, i, updates) =>
                !update ||
                typeof update.apply !== 'function' ||
                !Number.isFinite(update.at) ||
                update.at < 0 ||
                update.at > step.duration ||
                (i > 0 && update.at < updates[i - 1].at),
            ))) ||
        (step.reach !== undefined && (!Number.isFinite(step.reach) || step.reach < 0))
      )
        return false;
    } else if (step?.kind === 'update') {
      if (typeof step.apply !== 'function') return false;
    } else if (step?.kind === 'choice') {
      if (
        !Array.isArray(step.options) ||
        !step.options.length ||
        step.options.some((option) => !validSteps(option, ancestors))
      )
        return false;
    } else if (step?.kind === 'branch') {
      if (
        typeof step.when !== 'function' ||
        !validSteps(step.then, ancestors) ||
        (step.otherwise !== undefined && !validSteps(step.otherwise, ancestors))
      )
        return false;
    } else return false;
  }
  ancestors.delete(steps);
  return true;
}
