import type { PhaseColors } from '../screens/combat/phaseBarStyle';

export const barrierBarColours: PhaseColors = {
  dark: '#004B4B',
  mid: '#008B8B',
  bright: '#40E0D0',
  border: '#40E0D0',
};

export const qiBarColours: PhaseColors = {
  dark: '#78500c',
  mid: '#c99c25',
  bright: '#ffe789',
  border: '#ffe199',
};

interface BarFill {
  x: number;
  y: number;
  width: number;
  height: number;
  ratio: number;
  colours: PhaseColors;
  energy?: HTMLImageElement;
  time: number;
  seed: number;
  afterimage?: boolean;
  filter?: string;
}

interface CachedBarFill {
  width: number;
  scaleX: number;
  scaleY: number;
  phaseX: number;
  phaseY: number;
  energy?: HTMLImageElement;
  canvas?: HTMLCanvasElement;
  ready: boolean;
}

/** Stable fills reuse their gradient, energy blend and tier filter as a single small image. */
export class BattleBarArtwork {
  private fills = new Map<string, CachedBarFill>();

  draw(ctx: CanvasRenderingContext2D, fill: BarFill, changing = false): void {
    const width = fill.width * Math.max(0, Math.min(1, fill.ratio));
    if (width <= 0) return;
    // Trails animate continuously. Grouping translucent paint would also change its blending.
    if (
      changing ||
      fill.afterimage ||
      ctx.globalAlpha !== 1 ||
      ctx.globalCompositeOperation !== 'source-over'
    ) {
      drawBattleBarFill(ctx, fill);
      return;
    }
    const transform = ctx.getTransform();
    if (transform.b !== 0 || transform.c !== 0 || transform.a <= 0 || transform.d <= 0) {
      drawBattleBarFill(ctx, fill);
      return;
    }
    const x = transform.a * fill.x + transform.e;
    const y = transform.d * fill.y + transform.f;
    const left = Math.floor(x) - 1;
    const top = Math.floor(y) - 1;
    const phaseX = x - Math.floor(x);
    const phaseY = y - Math.floor(y);
    const key = JSON.stringify([
      fill.seed,
      fill.height,
      fill.colours.dark,
      fill.colours.mid,
      fill.colours.bright,
      fill.colours.border,
      fill.filter,
    ]);
    let cached = this.fills.get(key);
    if (
      !cached ||
      cached.width !== width ||
      cached.scaleX !== transform.a ||
      cached.scaleY !== transform.d ||
      Math.abs(cached.phaseX - phaseX) > 0.000001 ||
      Math.abs(cached.phaseY - phaseY) > 0.000001 ||
      cached.energy !== fill.energy
    ) {
      cached = {
        width,
        scaleX: transform.a,
        scaleY: transform.d,
        phaseX,
        phaseY,
        energy: fill.energy,
        canvas: cached?.canvas,
        ready: false,
      };
      this.fills.delete(key);
      this.fills.set(key, cached);
      if (this.fills.size > 256) {
        const oldest = this.fills.keys().next();
        if (!oldest.done) this.fills.delete(oldest.value);
      }
      // Do not repaint an intermediate surface on every frame of a tween or camera movement.
      drawBattleBarFill(ctx, fill);
      return;
    }
    if (!cached.ready) {
      const canvas = (cached.canvas ??= document.createElement('canvas'));
      canvas.width = Math.ceil(x + width * transform.a) + 1 - left;
      canvas.height = Math.ceil(y + fill.height * transform.d) + 1 - top;
      const layer = canvas.getContext('2d');
      if (!layer) {
        drawBattleBarFill(ctx, fill);
        return;
      }
      layer.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
      layer.imageSmoothingQuality = ctx.imageSmoothingQuality;
      layer.setTransform(transform.a, 0, 0, transform.d, transform.e - left, transform.f - top);
      drawBattleBarFill(layer, fill);
      cached.ready = true;
    }
    if (!cached.canvas) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = 'none';
    ctx.drawImage(cached.canvas, left, top);
    ctx.restore();
  }
}

/** Canvas equivalent of PhaseBarFill, with the same gradient and energy artwork. */
export function drawBattleBarFill(ctx: CanvasRenderingContext2D, fill: BarFill): void {
  const { x, y, width, height, colours, energy, seed, afterimage } = fill;
  const filledWidth = width * Math.max(0, Math.min(1, fill.ratio));
  if (filledWidth <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, filledWidth, height);
  ctx.clip();
  ctx.filter =
    [fill.filter, afterimage ? 'brightness(0.6) saturate(0.3)' : undefined]
      .filter(Boolean)
      .join(' ') || 'none';
  const gradient = ctx.createLinearGradient(x, y, x + filledWidth, y);
  gradient.addColorStop(0, colours.dark);
  gradient.addColorStop(0.3, colours.mid);
  gradient.addColorStop(0.45, colours.bright);
  gradient.addColorStop(1, colours.mid);
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, filledWidth, height);
  if (!afterimage) {
    if (energy) {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha *= 0.3;
      // Sample at uniform scale, like the selected bar's 600px background.
      const textureWidth = 600;
      const textureHeight = (energy.height / energy.width) * textureWidth;
      const offset = (seed * 37) % textureWidth;
      for (let tileX = x - offset; tileX < x + filledWidth; tileX += textureWidth)
        ctx.drawImage(energy, tileX, y + (height - textureHeight) / 2, textureWidth, textureHeight);
      ctx.restore();
    }
    ctx.fillStyle = '#ffffff30';
    ctx.fillRect(x, y, filledWidth, 0.75);
    ctx.fillStyle = '#00000044';
    ctx.fillRect(x, y + height - 0.75, filledWidth, 0.75);
    ctx.strokeStyle = colours.border;
    ctx.lineWidth = 0.5;
    ctx.strokeRect(x + 0.25, y + 0.25, Math.max(0, filledWidth - 0.5), height - 0.5);
  }
  ctx.restore();
}
