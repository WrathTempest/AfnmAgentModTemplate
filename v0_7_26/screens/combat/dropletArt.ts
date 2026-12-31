let dropletArt: { ratio: number; canvas: HTMLCanvasElement } | undefined;

export function getDropletArt(ratio: number): HTMLCanvasElement | undefined {
  if (dropletArt?.ratio === ratio) return dropletArt.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.ceil(90 * ratio);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scale = canvas.width / 90;
  // Bake the original gold disc's blur once, then reuse it for every droplet.
  ctx.filter = `blur(${10 * scale}px)`;
  ctx.fillStyle = 'gold';
  ctx.beginPath();
  ctx.arc(45 * scale, 45 * scale, 5 * scale, 0, 2 * Math.PI);
  ctx.fill();
  ctx.filter = 'none';
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(45 * scale, 45 * scale, 5 * scale, 0, 2 * Math.PI);
  ctx.fill();
  dropletArt = { ratio, canvas };
  return canvas;
}
