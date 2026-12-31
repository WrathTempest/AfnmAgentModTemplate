interface Point {
  x: number;
  y: number;
}

function noise(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** A bright core and a wider coloured corona, following the same jagged path. */
function discharge(
  ctx: CanvasRenderingContext2D,
  points: readonly Point[],
  colour: string,
  width: number,
  alpha: number,
  shadow = true,
): void {
  if (!points.length) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.strokeStyle = colour;
  ctx.shadowColor = colour;
  ctx.shadowBlur = shadow ? 3 : 0;
  if (!shadow) ctx.shadowColor = 'transparent';
  ctx.lineWidth = width * 2.2;
  ctx.globalAlpha *= 0.35;
  ctx.stroke();
  ctx.globalAlpha /= 0.35;
  ctx.lineWidth = width;
  ctx.strokeStyle = '#effcff';
  ctx.stroke();
  ctx.restore();
}

/** A cold veil and refracting ice sheath stay close to the torso and forearms. */
function drawFrostMantle(
  ctx: CanvasRenderingContext2D,
  time: number,
  seed: number,
  strength: number,
  front: boolean,
  glow?: CanvasRenderingContext2D,
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (!front) {
    // A narrow, slowly breathing veil keeps the mantle visible behind the body.
    ctx.save();
    ctx.translate(0, -33);
    ctx.scale(0.7, 1);
    const veil = ctx.createRadialGradient(0, 0, 8, 0, 0, 34);
    veil.addColorStop(0, 'transparent');
    veil.addColorStop(0.55, '#71cffa');
    veil.addColorStop(1, 'transparent');
    ctx.globalAlpha *= 0.14 + strength * 0.05 + Math.sin(time * 1.5 + seed) * 0.025;
    ctx.fillStyle = veil;
    ctx.fillRect(-34, -34, 68, 68);
    ctx.restore();
    ctx.restore();
    return;
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const phase = time * 1.25 + seed + i * 2.1 + side;
      const shimmer = 0.7 + Math.sin(phase) * 0.15;
      ctx.save();
      // Long facets point along the sleeves, never out from the shoulders.
      ctx.translate(side * (i === 0 ? 16 : 11), i === 0 ? -43 : -25);
      ctx.rotate(side * (i === 0 ? 0.06 : -0.12));
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(3.5, -6);
      ctx.lineTo(4, 5);
      ctx.lineTo(0, 17);
      ctx.lineTo(-3, 5);
      ctx.lineTo(-4, -4);
      ctx.closePath();
      const ice = ctx.createLinearGradient(-4, -10, 4, 13);
      ice.addColorStop(0, 'rgba(95, 184, 234, 0)');
      ice.addColorStop(0.35, 'rgba(90, 185, 239, 0.45)');
      ice.addColorStop(0.65, 'rgba(184, 239, 255, 0.75)');
      ice.addColorStop(1, 'rgba(95, 184, 234, 0)');
      ctx.fillStyle = ice;
      ctx.globalAlpha *= shimmer * (0.65 + strength * 0.15);
      ctx.shadowColor = '#77d3ff';
      ctx.shadowBlur = glow ? 0 : 5;
      ctx.fill();
      if (glow) {
        glow.save();
        glow.setTransform(ctx.getTransform());
        glow.globalAlpha = ctx.globalAlpha;
        glow.globalCompositeOperation = 'lighter';
        glow.fillStyle = ice;
        glow.beginPath();
        glow.moveTo(0, -13);
        glow.lineTo(3.5, -6);
        glow.lineTo(4, 5);
        glow.lineTo(0, 17);
        glow.lineTo(-3, 5);
        glow.lineTo(-4, -4);
        glow.closePath();
        glow.fill();
        glow.restore();
      }
      ctx.shadowBlur = 0;

      // An upward sweep of light refracts across the ice, giving it continuous motion.
      ctx.clip();
      const sweep = (((time * 0.45 + i * 0.43 + seed * 0.13 + side * 0.17) % 1) + 1) % 1;
      const y = 22 - sweep * 44;
      const light = ctx.createLinearGradient(0, y - 5, 0, y + 5);
      light.addColorStop(0, 'transparent');
      light.addColorStop(0.5, 'rgba(222, 250, 255, 0.85)');
      light.addColorStop(1, 'transparent');
      ctx.fillStyle = light;
      ctx.fillRect(-5, -14, 10, 32);

      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-1, -2);
      ctx.lineTo(2, 6);
      ctx.lineTo(0, 16);
      ctx.moveTo(-1, -2);
      ctx.lineTo(-4, 2);
      ctx.moveTo(2, 6);
      ctx.lineTo(4, 3);
      ctx.strokeStyle = '#bceeff';
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

export interface StormMantle {
  seed: number;
  stacks: number;
  charge: number;
  frost: boolean;
}

/** Paint all mantles before the battlefield reads them, avoiding read/write flushes per unit. */
export class BattleStormMantles {
  private canvas?: HTMLCanvasElement;
  private strokes?: HTMLCanvasElement;
  private frostGlow?: HTMLCanvasElement;
  private entries = new Map<number, number>();
  private columns = 1;
  private width = 0;
  private height = 0;
  private scaleX = 1;
  private scaleY = 1;

  prepare(ctx: CanvasRenderingContext2D, mantles: readonly StormMantle[], time: number): void {
    this.entries.clear();
    if (!mantles.length) return;
    const transform = ctx.getTransform();
    this.scaleX = Math.hypot(transform.a, transform.b);
    this.scaleY = Math.hypot(transform.c, transform.d);
    if (this.scaleX <= 0 || this.scaleY <= 0) return;
    this.width = Math.ceil(96 * this.scaleX);
    this.height = Math.ceil(120 * this.scaleY);
    this.columns = Math.ceil(Math.sqrt(mantles.length * 2));
    const width = this.columns * this.width;
    const height = Math.ceil((mantles.length * 2) / this.columns) * this.height;
    this.canvas ??= document.createElement('canvas');
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    const layer = this.canvas.getContext('2d');
    if (!layer) return;
    const hasStorm = mantles.some((mantle) => !mantle.frost);
    let strokes: CanvasRenderingContext2D | null = null;
    let frostGlow: CanvasRenderingContext2D | null = null;
    if (mantles.some((mantle) => mantle.frost)) {
      this.frostGlow ??= document.createElement('canvas');
      if (this.frostGlow.width !== width || this.frostGlow.height !== height) {
        this.frostGlow.width = width;
        this.frostGlow.height = height;
      }
      frostGlow = this.frostGlow.getContext('2d');
      frostGlow?.setTransform(1, 0, 0, 1, 0, 0);
      frostGlow?.clearRect(0, 0, width, height);
    }
    if (hasStorm) {
      this.strokes ??= document.createElement('canvas');
      if (this.strokes.width !== width || this.strokes.height !== height) {
        this.strokes.width = width;
        this.strokes.height = height;
      }
      strokes = this.strokes.getContext('2d');
      strokes?.setTransform(1, 0, 0, 1, 0, 0);
      strokes?.clearRect(0, 0, width, height);
    }
    layer.setTransform(1, 0, 0, 1, 0, 0);
    layer.clearRect(0, 0, width, height);
    mantles.forEach((mantle, index) => {
      this.entries.set(mantle.seed, index * 2);
      for (const front of [false, true]) {
        const target = !mantle.frost && strokes ? strokes : layer;
        const slot = index * 2 + Number(front);
        const x = (slot % this.columns) * this.width;
        const y = Math.floor(slot / this.columns) * this.height;
        target.save();
        // The old individual canvas clipped each mantle at these same pixel edges.
        target.beginPath();
        target.rect(x, y, this.width, this.height);
        target.clip();
        target.setTransform(
          this.scaleX,
          0,
          0,
          this.scaleY,
          x + 48 * this.scaleX,
          y + 96 * this.scaleY,
        );
        paintStormMantle(
          target,
          time,
          mantle.seed,
          mantle.stacks,
          mantle.charge,
          mantle.frost,
          front,
          target === layer,
          frostGlow ?? undefined,
        );
        target.restore();
      }
    });
    if (strokes && this.strokes) {
      layer.save();
      layer.globalCompositeOperation = 'lighter';
      layer.shadowColor = '#73bfff';
      layer.shadowBlur = 3;
      layer.drawImage(this.strokes, 0, 0);
      layer.restore();
    }
    if (frostGlow && this.frostGlow) {
      layer.save();
      layer.globalCompositeOperation = 'lighter';
      layer.shadowColor = '#77d3ff';
      layer.shadowBlur = 5;
      // Move the source outside the canvas, leaving only its blurred shadow.
      const offset = width + 32;
      layer.shadowOffsetX = offset;
      layer.drawImage(this.frostGlow, -offset, 0);
      layer.restore();
    }
  }

  draw(ctx: CanvasRenderingContext2D, seed: number, front: boolean): void {
    const index = this.entries.get(seed);
    if (index === undefined || !this.canvas) return;
    const slot = index + Number(front);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(
      this.canvas,
      (slot % this.columns) * this.width,
      Math.floor(slot / this.columns) * this.height,
      this.width,
      this.height,
      -48,
      -96,
      this.width / this.scaleX,
      this.height / this.scaleY,
    );
    ctx.restore();
  }
}

function paintStormMantle(
  ctx: CanvasRenderingContext2D,
  time: number,
  seed: number,
  stacks: number,
  charge: number,
  frost: boolean,
  front: boolean,
  shadow = true,
  frostGlow?: CanvasRenderingContext2D,
): void {
  const strength = Math.min(1, (stacks + charge * 0.2) / 15);
  if (frost) {
    drawFrostMantle(ctx, time, seed, strength, front, frostGlow);
    return;
  }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beat = Math.floor(time * 10);
  const paths = 6 + Math.floor(strength * 2);
  for (let i = 0; i < paths; i++) {
    const id = seed * 97 + beat * 7 + i * 31;
    const start = time * 0.8 + seed + (i / paths) * Math.PI * 2;
    const points: Point[] = [];
    const radius = 23 + (i % 3) * 3;
    for (let j = 0; j <= 8; j++) {
      const angle = start + j * 0.13;
      if (Math.sin(angle) > 0 !== front) {
        if (points.length) break;
        continue;
      }
      const jitter = j === 0 || j === 8 ? 0 : 1;
      points.push({
        x: Math.cos(angle) * radius + (noise(id + j * 11) - 0.5) * 6 * jitter,
        y: -34 + Math.sin(angle) * 16 - (i % 3) * 9 + (noise(id + j * 19) - 0.5) * 7 * jitter,
      });
    }
    discharge(ctx, points, '#73bfff', 0.5, 0.16 + strength * 0.08, shadow);
    const fork = points[3];
    if (fork) {
      const direction = noise(id + 5) > 0.5 ? 1 : -1;
      discharge(
        ctx,
        [
          fork,
          { x: fork.x + direction * 3, y: fork.y - 3 },
          { x: fork.x + direction * 1.5, y: fork.y - 5 },
          { x: fork.x + direction * 5, y: fork.y - 8 },
        ],
        '#73bfff',
        0.35,
        0.1 + strength * 0.05,
        shadow,
      );
    }
  }
  ctx.restore();
}
