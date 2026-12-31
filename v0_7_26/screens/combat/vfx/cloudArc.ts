import { lightningOrbIdentity } from '../../../data/vfx/identities/lightning-orb';
import { drawVfxIdentity } from './vfxRenderer';

export function drawCloudArc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  diameter: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  const layer = lightningOrbIdentity.layers[0];
  ctx.scale(diameter / layer.width, diameter / layer.height);
  ctx.translate(-layer.x, -layer.y);
  drawVfxIdentity(ctx, lightningOrbIdentity, time, 0, true);
  ctx.restore();
}
