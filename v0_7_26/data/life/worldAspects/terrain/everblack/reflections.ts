import type { Site } from '../../../../../screens/worldShaping/terrain/drawing';
export function reflectedLight(ctx: CanvasRenderingContext2D, cells: Site[]) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const c of cells) {
    const [x, y] = c.xy,
      gold = c.terrain === 'goldPillar';
    ctx.save();
    ctx.translate(x - 0.08, y + 0.14);
    ctx.transform(1.3, -0.14, 0.15, 0.62, 0, 0);
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.82);
    light.addColorStop(0, gold ? 'rgba(186,116,55,.22)' : 'rgba(166,33,57,.24)');
    light.addColorStop(0.35, gold ? 'rgba(140,75,37,.13)' : 'rgba(119,23,47,.16)');
    light.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = light;
    ctx.fillRect(-1.82, -1.82, 3.64, 3.64);
    ctx.restore();
  }
  ctx.restore();
}
