import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import cinderColumn from '../../../../../assets/vfx/choreography/neutral/cinder-column.png';
import { random } from '../../../../../screens/worldShaping/terrain/hex';

interface Vent {
  x: number;
  y: number;
  height: number;
  period: number;
  phase: number;
  major: boolean;
  wind: number;
  flakes: number[][];
}
const tau = 2 * Math.PI;

function ventsFor(world: { cells: PaintCell[] }) {
  const pending = new Set<PaintCell>(world.cells.filter((c) => c.terrain === 'fireLake')),
    vents: Vent[] = [];
  for (const seed of pending) {
    const lake = new Set([seed]);
    for (const c of lake) {
      pending.delete(c);
      for (const n of c.near) if (n && pending.has(n)) lake.add(n);
    }
    const chosen: Vent[] = [];
    for (const c of [...lake].sort((a, b) => random(a, 284) - random(b, 284))) {
      if (chosen.some((v) => Math.hypot(v.x - c.xy[0], v.y - c.xy[1]) < 3.1)) continue;
      const major = lake.size >= 12 && chosen.length === 0;
      const vent = {
        x: c.xy[0] + (random(c, 278) - 0.5) * 0.32,
        y: c.xy[1] + (random(c, 562) - 0.5) * 0.23,
        height: (major ? 1.24 : 0.57) + random(c, 751) * 0.38,
        period: 13 + random(c, 111) * 8,
        phase: random(c, 388),
        major,
        wind: 0.55 + random(c, 144) * 0.53,
        flakes: Array.from({ length: major ? 12 : 6 }, (_, i) => [
          random(c, i + 810),
          random(c, i + 183),
          random(c, i + 621),
        ]),
      };
      chosen.push(vent);
      vents.push(vent);
      if (chosen.length >= (lake.size >= 12 ? 2 : 1)) break;
    }
  }
  return vents;
}

export async function makeUpdrafts(world: { cells: PaintCell[] }) {
  const sprite = await atlasImage(cinderColumn);
  const vents = ventsFor(world),
    frame = sprite.height;
  function tongue(
    ctx: CanvasRenderingContext2D,
    v,
    time: number,
    strength: number,
    spread: number,
  ) {
    const progress = Math.min(4.999, time * 5),
      i = Math.floor(progress),
      f = progress - i;
    ctx.save();
    ctx.translate(v.x + spread * 0.15, v.y + spread * 0.035);
    ctx.transform(v.major ? 1.32 : 1, 0, -v.wind * 0.34, 1, 0, 0);
    const draw = (index: number, weight: number) => {
      ctx.globalAlpha = strength * weight;
      ctx.drawImage(
        sprite,
        index * frame,
        0,
        frame,
        frame,
        -spread * 0.5,
        -spread * 0.796,
        spread,
        spread,
      );
    };
    draw(i, 1 - f);
    draw(i + 1, f);
    ctx.restore();
  }
  return (ctx: CanvasRenderingContext2D, seconds: number) => {
    for (const v of vents) {
      const tick = (seconds + 10) / v.period + v.phase,
        cycle = tick % 1;
      // A vent briefly breaks the crust. Its flakes continue up and downwind
      // into the quieter interval before the next tongue of fire.
      if (cycle < 0.64) {
        const t = cycle / 0.64;
        tongue(
          ctx,
          v,
          t,
          Math.min(1, t * 12, (1 - t) * 10) * 0.94,
          v.height * (1 + 0.075 * Math.sin(t * tau)),
        );
      }
      for (const [lag, side, size] of v.flakes) {
        const age = (cycle - lag * 0.42) / (0.44 + 0.23 * lag);
        if (age <= 0 || age >= 1) continue;
        const glow = Math.sin(Math.PI * age) ** 0.65;
        const twist = age * (4.4 + size * 2) + tau * side;
        const x =
          v.x +
          0.09 +
          v.wind * age * age * (v.major ? 1.7 : 1) +
          0.16 * Math.sin(twist) * age +
          (side - 0.5) * 0.24;
        const y = v.y - v.height * (0.2 + (1.04 + size * 0.42) * age) + 0.035 * Math.cos(twist);
        const r = 0.012 + 0.012 * size;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(twist);
        ctx.globalAlpha = glow * 0.87;
        ctx.fillStyle = age < 0.44 ? '#ffdb91' : age < 0.72 ? '#ec9760' : '#884b49';
        ctx.beginPath();
        ctx.moveTo(-r, 0.2 * r);
        ctx.lineTo(-0.13 * r, -1.5 * r);
        ctx.lineTo(0.88 * r, -0.29 * r);
        ctx.lineTo(0.34 * r, 1.2 * r);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  };
}
