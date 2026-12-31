export interface SunSprite {
  src: string;
  /** Dimensions and transparent blur padding, in viewport-width units. */
  width: number;
  height: number;
  padding: number;
}

// These shapes are deliberately diffuse. Bake at a fixed size so neither
// large windows nor high-DPI displays allocate viewport-sized blur surfaces.
const pixelsPerVw = 4;

function bakeSprite(
  width: number,
  height: number,
  blur: number,
  paint: (
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
    padding: number,
  ) => void,
): SunSprite | null {
  const padding = blur * 3;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil((width + padding * 2) * pixelsPerVw);
  canvas.height = Math.ceil((height + padding * 2) * pixelsPerVw);
  const context = canvas.getContext('2d');
  if (!context) return null;

  context.filter = `blur(${blur * pixelsPerVw}px)`;
  paint(context, width * pixelsPerVw, height * pixelsPerVw, padding * pixelsPerVw);
  return {
    src: canvas.toDataURL(),
    width: width + padding * 2,
    height: height + padding * 2,
    padding,
  };
}

export function createSunBeamSprite(width: number, height: number): SunSprite | null {
  return bakeSprite(width, height, 3, (context, w, h, padding) => {
    const gradient = context.createLinearGradient(0, padding, 0, padding + h);
    gradient.addColorStop(0.05, 'rgba(255, 255, 189, 0)');
    gradient.addColorStop(0.4, 'rgba(255, 255, 189, 1)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.6)');
    gradient.addColorStop(0.8, 'rgba(255, 255, 255, 0)');
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(padding + w * 0.33, padding);
    context.lineTo(padding + w * 0.68, padding);
    context.lineTo(padding + w, padding + h);
    context.lineTo(padding, padding + h);
    context.closePath();
    context.fill();
  });
}

export function createSunGlowSprite(): SunSprite | null {
  return bakeSprite(100, 100, 10, (context, w, h, padding) => {
    context.fillStyle = '#fefff2';
    context.beginPath();
    context.arc(padding + w / 2, padding + h / 2, w / 2, 0, Math.PI * 2);
    context.fill();
  });
}

export function createSunPulseSprite(viewportWidth: number): SunSprite | null {
  const width = Math.max(320, viewportWidth);
  // The original pulse uses an 80px border and 50px blur on a 100vw circle.
  return bakeSprite(100, 100, (50 / width) * 100, (context, w, h, padding) => {
    context.strokeStyle = '#ffffbd';
    context.lineWidth = (80 / width) * 100 * pixelsPerVw;
    context.beginPath();
    context.arc(padding + w / 2, padding + h / 2, (w - context.lineWidth) / 2, 0, Math.PI * 2);
    context.stroke();
  });
}
