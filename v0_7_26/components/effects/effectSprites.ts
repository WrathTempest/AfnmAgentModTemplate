export interface EffectTexture {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  padding: number;
}

export interface EffectSprite extends EffectTexture {
  src: string;
}

export interface GradientStop {
  offset: number;
  color: string;
}

// Blur once at a bounded resolution, then animate the image with transforms
// and opacity. Include the blur tails so the image edges do not clip the glow.
function bakeBlurredSprite(
  width: number,
  height: number,
  blur: number,
  paint: (context: CanvasRenderingContext2D) => void,
): EffectTexture | null {
  const padding = blur * 3;
  const paddedWidth = width + padding * 2;
  const paddedHeight = height + padding * 2;
  const scale = Math.min(1, 512 / Math.max(paddedWidth, paddedHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(paddedWidth * scale);
  canvas.height = Math.ceil(paddedHeight * scale);
  const context = canvas.getContext('2d');
  if (!context) return null;

  context.scale(scale, scale);
  context.translate(padding, padding);
  // Canvas filters use backing-store pixels, independently of the transform.
  context.filter = `blur(${blur * scale}px)`;
  paint(context);
  return { canvas, width: paddedWidth, height: paddedHeight, padding };
}

export function createBlurredGradientTexture(
  width: number,
  height: number,
  blur: number,
  stops: readonly GradientStop[],
): EffectTexture | null {
  return bakeBlurredSprite(width, height, blur, (context) => {
    const gradient = context.createLinearGradient(0, 0, 0, height);
    for (const stop of stops) gradient.addColorStop(stop.offset, stop.color);
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  });
}

export function createBlurredGradientSprite(
  width: number,
  height: number,
  blur: number,
  stops: readonly GradientStop[],
): EffectSprite | null {
  const texture = createBlurredGradientTexture(width, height, blur, stops);
  return texture ? { ...texture, src: texture.canvas.toDataURL() } : null;
}

export function createSnowFlurrySprite(size: number): EffectSprite | null {
  const texture = bakeBlurredSprite(size, size, 25, (context) => {
    context.fillStyle = 'white';
    context.beginPath();
    context.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    context.fill();
  });
  return texture ? { ...texture, src: texture.canvas.toDataURL() } : null;
}
