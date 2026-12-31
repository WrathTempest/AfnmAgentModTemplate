import { frostEruption } from '../../../data/vfx/materials/frost-eruption';
import { combatDrawSource } from './combatBitmap';

/** Grow the first three eruption cells in place. The remaining cells depict the ice breaking. */
export function drawCreepingFrost(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  box: { x: number; y: number; width: number; height: number },
  stacks: number,
  age: number,
) {
  const strength = Math.min(1, stacks / 40);
  const cell = sheet.width / frostEruption.columns;
  const image = combatDrawSource(sheet);
  const size = Math.min(box.height, box.width * 1.65);
  const centre = box.x + box.width / 2;
  function grow(x: number, y: number, diameter: number, delay: number, tilt: number) {
    const progress = Math.min(1, Math.max(0, (age - delay) / 0.65));
    if (!progress) return;
    const phase = progress * 2;
    const index = Math.floor(phase);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(1, 0.55 + progress * 0.45);
    const alpha = ctx.globalAlpha * Math.min(1, progress * 4);
    const paint = (frame: number, opacity: number) => {
      ctx.globalAlpha = alpha * opacity;
      ctx.drawImage(
        image,
        frame * cell,
        0,
        cell,
        sheet.height,
        -diameter / 2,
        -diameter * 0.9,
        diameter,
        diameter,
      );
    };
    paint(index, 1);
    if (index < 2) paint(index + 1, phase - index);
    ctx.restore();
  }

  // Keep the main facets over the shins and spread smaller growths up either side.
  grow(centre - size * 0.14, box.y + box.height * 0.98, size * (0.66 + strength * 0.19), 0, -0.13);
  grow(
    centre + size * 0.16,
    box.y + box.height * 0.87,
    size * (0.42 + strength * 0.17),
    0.25,
    0.28,
  );
  if (stacks >= 12)
    grow(
      centre - size * 0.17,
      box.y + box.height * 0.62,
      size * (0.28 + strength * 0.14),
      0.52,
      -0.45,
    );

  // Loose chips catch the light at the edge of the ice, even while the fighter is idle.
  ctx.save();
  ctx.fillStyle = '#eaffff';
  for (let i = 0; i < 5; i++) {
    const phase = (age * 0.58 + i * 0.38) % 1;
    const x = centre + size * (Math.sin(i * 2.4) * 0.33 + phase * 0.04);
    const y = box.y + box.height * (0.87 - (i % 3) * 0.12 - phase * 0.16);
    const r = size * 0.018 * Math.sin(phase * Math.PI) * Math.min(1, age * 2);
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r * 2);
    ctx.lineTo(x - r, y);
    ctx.fill();
  }
  ctx.restore();
}
