import eyes from '../../../assets/screens/cultivation/forgingLayers/eyes.png';
import insight from '../../../assets/screens/cultivation/forgingLayers/insight.png';
import meridians from '../../../assets/screens/cultivation/forgingLayers/meridians.png';
import dantian from '../../../assets/screens/cultivation/forgingLayers/dantian.png';
import flesh from '../../../assets/screens/cultivation/forgingLayers/flesh.png';
import muscles from '../../../assets/screens/cultivation/forgingLayers/muscles.png';
import type { PhysicalStatistic } from '../../../types/stat';

export const forgingArtworkBounds: Record<
  PhysicalStatistic,
  [imageWidth: number, imageHeight: number, x: number, y: number, width: number, height: number]
> = {
  eyes: [2048, 768, 86, 80, 1876, 572],
  digestion: [1254, 1254, 322, 43, 611, 1130],
  meridians: [1254, 1254, 289, 274, 684, 696],
  dantian: [1254, 1254, 107, 384, 1042, 757],
  muscles: [1254, 1254, 75, 452, 1108, 642],
  flesh: [1254, 1254, 79, 895, 1096, 315],
};

export const forgingImages: Record<PhysicalStatistic, string> = {
  eyes,
  muscles,
  digestion: insight,
  meridians,
  dantian,
  flesh,
};
export const forgingLayerImages: Record<keyof typeof forgingImages, string[]> = {
  eyes: [eyes],
  muscles: [muscles],
  digestion: [insight],
  meridians: [meridians],
  dantian: [dantian],
  flesh: [flesh],
};

const decodedArtwork = new Map<string, HTMLImageElement>();

/** Warm and retain the decoded artwork before the chamber opens. */
export const preloadForgingArtwork = (): void => {
  for (const source of Object.values(forgingImages)) {
    if (decodedArtwork.has(source)) continue;
    const image = new Image();
    decodedArtwork.set(source, image);
    image.decoding = 'async';
    image.onload = () => {
      void image.decode().catch(() => undefined);
    };
    image.onerror = () => decodedArtwork.delete(source);
    image.src = source;
  }
};

// Control sizes follow the chamber's available space, independently of the body diagram.
export const forgingControlUnit = 'min(1cqw, calc(1cqh * 1000 / 850))';

// Both the circle and its labels use this 1000 by 850 diagram geometry.
export const forgingCircle = { x: 125, y: 34, size: 750, offsetY: 50 };

interface ForgingLabelDefinition {
  stat: PhysicalStatistic;
  side: 'left' | 'right';
  angle: number;
  target: [number, number];
}

const labelDefinitions: ForgingLabelDefinition[] = [
  { stat: 'digestion', side: 'left', angle: -50, target: [455, 145] },
  { stat: 'meridians', side: 'left', angle: -15, target: [425, 386] },
  { stat: 'dantian', side: 'left', angle: 15, target: [468, 560] },
  { stat: 'eyes', side: 'right', angle: -50, target: [550, 204] },
  { stat: 'muscles', side: 'right', angle: -15, target: [640, 476] },
  { stat: 'flesh', side: 'right', angle: 15, target: [697, 689] },
];

export const getForgingLabels = (diagramWidth: number) => {
  const radius = forgingCircle.size / 2;
  const centerX = forgingCircle.x + radius;
  // The original circle has a fixed 50px offset, even as the diagram scales.
  const centerY =
    forgingCircle.y + radius + (forgingCircle.offsetY * 1000) / Math.max(diagramWidth, 1);
  return labelDefinitions.map(({ stat, side, angle, target }) => {
    const radians = (angle * Math.PI) / 180;
    const direction = side === 'left' ? -1 : 1;
    // Place the inner quarter of each button across the circle's circumference.
    const x = centerX + direction * (radius * Math.cos(radians) - 55);
    // Raise every stat button to leave space above the side panels.
    const y = centerY + radius * Math.sin(radians) - 60;
    return {
      stat,
      side,
      x,
      y,
      points: [[x, y], [x - direction * 50, y], target] satisfies [number, number][],
    };
  });
};
