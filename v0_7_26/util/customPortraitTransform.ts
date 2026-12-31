import type { CustomPortraitFrame } from '../types/entityImage';

// The editor shows the top-center 200px of a 400px square. Place that crop
// in the middle of the visible slot (half the width, two thirds of the height).
// Leave 5% on each side for artwork extending beyond the circular frame.
export const customPortraitTransform = ({ idleScale, idleOffset, flipX }: CustomPortraitFrame) => {
  const x = (idleOffset?.x ?? 0) / 400;
  const y = (idleOffset?.y ?? 0) / 400;
  return `translate(-25%, ${-100 / 6}%) scale(0.9) translate(${x * 100}%, ${(0.25 + y) * 100}%) scale(${idleScale}) scaleX(${flipX ? -1 : 1})`;
};
