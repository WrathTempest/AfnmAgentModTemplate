import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import source from '../../../../../assets/worldShaping/terrain/stitchwork/materials/formation-slate.webp';
import { random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

export async function slate(cells: { xy: number[] }[], { faintInlay = false } = {}) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const canvas = document.createElement('canvas');
  const size = (canvas.width = canvas.height = image.width);
  const brush = terrainContext(canvas);
  brush.fillStyle = '#504d5c';
  brush.fillRect(0, 0, size, size);
  brush.globalAlpha = 0.88;
  brush.drawImage(image, 0, 0);
  brush.globalAlpha = 1;
  if (faintInlay) {
    // Keep the painted slate grain. The brightest metal belongs at live cuts.
    const pixels = brush.getImageData(0, 0, size, size),
      data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      const warmth = Math.min(1, Math.max(0, (data[i] - data[i + 2] - 2) / 20));
      const stone = ((data[i] + data[i + 1] * 2 + data[i + 2]) / 4) * 0.56 + 30;
      const mix = warmth * 0.83;
      data[i] += (stone - data[i]) * mix;
      data[i + 1] += (stone - 2 - data[i + 1]) * mix;
      data[i + 2] += (stone + 5 - data[i + 2]) * mix;
    }
    brush.putImageData(pixels, 0, 0);
  }
  // Fade the square margins into the neighbouring rotated swatch. Reflections
  // are applied only in the ground plane, so the painted deposits retain scale.
  brush.globalCompositeOperation = 'destination-in';
  for (const [x, y] of [
    [size, 0],
    [0, size],
  ]) {
    const edge = brush.createLinearGradient(0, 0, x, y);
    for (const [t, a] of [
      [0, 0],
      [0.1, 1],
      [0.9, 1],
      [1, 0],
    ])
      edge.addColorStop(t, 'rgba(0,0,0,' + a + ')');
    brush.fillStyle = edge;
    brush.fillRect(0, 0, size, size);
  }
  const levels = [canvas];
  while (levels[levels.length - 1].width > 40) {
    const prev = levels[levels.length - 1],
      next = document.createElement('canvas');
    next.width = next.height = Math.ceil(prev.width / 2);
    const ctx = terrainContext(next);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(prev, 0, 0, next.width, next.height);
    levels.push(next);
  }
  const left = Math.min(...cells.map((c) => c.xy[0])) - 1.1,
    right = Math.max(...cells.map((c) => c.xy[0])) + 1.1;
  const top = Math.min(...cells.map((c) => c.xy[1])) - 0.8,
    bottom = Math.max(...cells.map((c) => c.xy[1])) + 0.8;
  const side = 6.45,
    stride = side * 0.87,
    swatches: { x: number; y: number; angle: number; flip: number }[] = [];
  for (let q = Math.floor(left / stride) - 1; q <= Math.ceil(right / stride); q++) {
    for (
      let r = Math.floor(top / (stride * scenePitch)) - 1;
      r <= Math.ceil(bottom / (stride * scenePitch));
      r++
    ) {
      const c = { q, r };
      swatches.push({
        x: q * stride,
        y: r * stride * scenePitch,
        angle: (Math.floor(random(c, 515) * 4) * Math.PI) / 2,
        flip: random(c, 519) < 0.5 ? -1 : 1,
      });
    }
  }
  return (ctx: CanvasRenderingContext2D) => {
    const t = ctx.getTransform(),
      level =
        levels[
          Math.max(0, Math.min(levels.length - 1, Math.floor(Math.log2(size / (side * t.a)))))
        ];
    ctx.fillStyle = '#504d5a';
    ctx.fillRect(left, top, right - left, bottom - top);
    for (const { x, y, angle, flip } of swatches) {
      if (
        (x + side / 2) * t.a + t.e < 0 ||
        (x - side / 2) * t.a + t.e > ctx.canvas.width ||
        (y + (side * scenePitch) / 2) * t.d + t.f < 0 ||
        (y - (side * scenePitch) / 2) * t.d + t.f > ctx.canvas.height
      )
        continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip, scenePitch);
      ctx.rotate(angle);
      ctx.drawImage(level, -side / 2, -side / 2, side, side);
      ctx.restore();
    }
  };
}
