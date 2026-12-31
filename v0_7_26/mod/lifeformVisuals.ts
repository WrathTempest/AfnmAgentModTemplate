import { lifeformMap } from '../data/life/forms/forms';
import type { LifeFormImages } from '../types/life';
import type { ModAPI } from '../types/mod';

// JavaScript mods can pass extra fields. Only copy visual fields onto live definitions.
function applyImages(target: LifeFormImages, images: Partial<LifeFormImages>) {
  if (images.image !== undefined) target.image = images.image;
  if (images.portrait !== undefined) target.portrait = images.portrait;
  const poses: Exclude<keyof LifeFormImages, 'image' | 'portrait'>[] = [
    'supportImage',
    'defensiveImage',
    'utilityImage',
    'aggressiveImage',
    'offensiveImage',
    'hitImage',
  ];
  for (const key of poses) {
    if (images[key] !== undefined) target[key] = images[key];
  }
}

export const overrideLifeformVisuals: ModAPI['actions']['overrideLifeformVisuals'] = (
  species,
  overrides,
) => {
  if (!Object.prototype.hasOwnProperty.call(lifeformMap, species)) {
    throw new Error(`Unknown lifeform: ${species}`);
  }
  const form = lifeformMap[species];
  const world = overrides.worldImages;
  if (world) {
    if (!form.worldImages) throw new Error(`Lifeform ${species} has no world images`);
    if (world.male) applyImages(form.worldImages.male, world.male);
    if (world.female) applyImages(form.worldImages.female, world.female);
  }
  applyImages(form, overrides);
};
