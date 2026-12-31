import { loadSlopes } from './slopes';
import { loadMeadows } from './meadows';

export async function loadGrass(world: Parameters<typeof loadSlopes>[0]) {
  const drawSlopes = await loadSlopes(world);
  const drawMeadows = await loadMeadows();
  return (ctx: CanvasRenderingContext2D) => {
    drawSlopes(ctx);
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = 0.63;
    drawMeadows(ctx);
    ctx.restore();
  };
}
