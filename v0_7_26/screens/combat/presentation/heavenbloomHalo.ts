import { getDropletArt } from '../dropletArt';

interface FlowerArt {
  image: HTMLImageElement;
  bounds: { x: number; y: number; width: number; height: number };
}

const textures = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
// Pollen lifts off different parts of the crown and catches the same breeze.
const pollen = [
  { origin: -0.38, drift: -0.18, lift: 0.49, phase: 0.09, seconds: 4, size: 0.29 },
  { origin: -0.16, drift: 0.22, lift: 0.65, phase: 0.73, seconds: 6, size: 0.43 },
  { origin: 0.12, drift: 0.31, lift: 0.48, phase: 0.36, seconds: 4, size: 0.24 },
  { origin: 0.32, drift: 0.43, lift: 0.57, phase: 0.91, seconds: 6, size: 0.35 },
  { origin: -0.27, drift: 0.04, lift: 0.72, phase: 0.48, seconds: 6, size: 0.22 },
];
function flowerLight(art: FlowerArt) {
  const cached = textures.get(art.image);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { x, y, width, height } = art.bounds;
  ctx.drawImage(art.image, x, y, width, height, 44, 44, 168, 168);
  // Keep the light in the flower head and let it fall away before the leaves.
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createLinearGradient(0, 116, 0, 154);
  mask.addColorStop(0, '#fff');
  mask.addColorStop(1, 'transparent');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 256, 256);

  const glow = document.createElement('canvas');
  glow.width = glow.height = 256;
  const paint = glow.getContext('2d');
  if (!paint) return;
  paint.filter = 'blur(10px)';
  paint.drawImage(canvas, 0, 0);
  paint.filter = 'none';
  paint.globalCompositeOperation = 'source-in';
  paint.fillStyle = '#ffdb99';
  paint.fillRect(0, 0, 256, 256);
  textures.set(art.image, glow);
  return glow;
}

export function drawHeavenbloomHalo(
  ctx: CanvasRenderingContext2D,
  art: FlowerArt,
  x: number,
  y: number,
  size: number,
  time: number,
) {
  const glow = flowerLight(art);
  if (!glow || size <= 0) return;
  const { bounds } = art;
  const width = (size * bounds.width) / Math.max(bounds.width, bounds.height);
  const height = (size * bounds.height) / Math.max(bounds.width, bounds.height);
  const spread = (256 / 168) * 1.22;
  ctx.save();
  ctx.translate(x, y);
  const opacity = ctx.globalAlpha;
  ctx.drawImage(
    glow,
    (-width * spread) / 2,
    (-height * spread) / 2,
    width * spread,
    height * spread,
  );
  const droplet = getDropletArt(1);
  if (droplet) {
    for (const mote of pollen) {
      const age = (time / mote.seconds + mote.phase) % 1;
      const drift = mote.drift * age + 0.1 * Math.sin(Math.PI * age);
      const dx = width * (mote.origin + drift);
      const dy = -height * (0.23 + mote.lift * age);
      const span = width * mote.size;
      ctx.globalAlpha = opacity * Math.sin(Math.PI * age);
      ctx.drawImage(droplet, dx - span / 2, dy - span / 2, span, span);
    }
  }
  ctx.restore();
}
