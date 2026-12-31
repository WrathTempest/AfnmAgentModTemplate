interface PortraitImage {
  image: { width: number; height: number };
  bounds?: { width: number; height: number };
}

/** Match combat's contain sizing before applying pose scales, using idle as the unit's reference. */
export function battlePortraitSize(
  portrait: PortraitImage,
  idle: PortraitImage,
  size: number,
  poseScale: number,
  idleScale: number,
): { width: number; height: number } {
  const bounds = portrait.bounds ?? portrait.image;
  const idleBounds = idle.bounds ?? idle.image;
  const idleHeight =
    (idleBounds.height / Math.max(idle.image.width, idle.image.height)) * idleScale;
  const pixels =
    (size * poseScale) / (idleHeight * Math.max(portrait.image.width, portrait.image.height));
  return { width: bounds.width * pixels, height: bounds.height * pixels };
}
