import { ARENA_HEIGHT, ARENA_WIDTH } from './camera';

interface BattleBadge {
  colour: string;
  centreStop: number;
  outerStop: number;
  role?: HTMLImageElement;
  ornament?: HTMLImageElement;
  outline: string;
  selected: boolean;
}

/** Keep static shadows and filters off the full battlefield's per-frame paint path. */
export class BattleStaticArtwork {
  private arena?: {
    image: HTMLImageElement;
    canvas: HTMLCanvasElement;
    transform: DOMMatrix;
  };
  private icons = new Map<HTMLImageElement, { canvas: HTMLCanvasElement; scale: number }>();
  private badges = new Map<
    string,
    { canvas: HTMLCanvasElement; scaleX: number; scaleY: number; artwork: BattleBadge }
  >();

  drawBadge(
    ctx: CanvasRenderingContext2D,
    key: string,
    artwork: BattleBadge,
    x: number,
    y: number,
  ): void {
    const transform = ctx.getTransform();
    const scaleX = Math.hypot(transform.a, transform.b);
    const scaleY = Math.hypot(transform.c, transform.d);
    if (scaleX <= 0 || scaleY <= 0) return;
    // Selection has its own variant so adjacent identical units cannot evict each other.
    const variant = `${key}:${artwork.selected}`;
    let badge = this.badges.get(variant);
    const previous = badge?.artwork;
    if (
      !badge ||
      badge.scaleX !== scaleX ||
      badge.scaleY !== scaleY ||
      previous?.colour !== artwork.colour ||
      previous.centreStop !== artwork.centreStop ||
      previous.outerStop !== artwork.outerStop ||
      Boolean(previous.ornament) !== Boolean(artwork.ornament)
    ) {
      const canvas = badge?.canvas ?? document.createElement('canvas');
      // Keep a transparent border around the cached circle at every camera scale.
      canvas.width = Math.ceil(48 * scaleX) + 8;
      canvas.height = Math.ceil(48 * scaleY) + 8;
      const layer = canvas.getContext('2d');
      if (!layer) return;
      layer.imageSmoothingEnabled = true;
      layer.imageSmoothingQuality = 'high';
      layer.setTransform(scaleX, 0, 0, scaleY, 24 * scaleX + 4, 24 * scaleY + 4);
      const background = layer.createRadialGradient(0, 0, 0, 0, 0, 14 * Math.SQRT2);
      background.addColorStop(artwork.centreStop, artwork.colour);
      background.addColorStop(artwork.outerStop, 'black');
      layer.fillStyle = background;
      layer.beginPath();
      layer.arc(0, 0, 14, 0, Math.PI * 2);
      layer.fill();
      layer.strokeStyle = artwork.selected ? '#f5d481' : '#edc45a';
      layer.lineWidth = 1.5;
      if (!artwork.ornament || artwork.selected) layer.stroke();
      badge = { canvas, scaleX, scaleY, artwork };
      this.badges.set(variant, badge);
    }
    ctx.drawImage(
      badge.canvas,
      x - 24 - 4 / scaleX,
      y - 24 - 4 / scaleY,
      badge.canvas.width / scaleX,
      badge.canvas.height / scaleY,
    );
    // Keep fine icon details on the main canvas to avoid an extra resampling pass.
    if (artwork.role) this.drawRoleIcon(ctx, artwork.role, artwork.outline, x - 11, y - 11);
    if (artwork.ornament) ctx.drawImage(artwork.ornament, x - 20, y - 20, 40, 40);
  }

  drawArena(ctx: CanvasRenderingContext2D, image: HTMLImageElement): void {
    const transform = ctx.getTransform();
    const previous = this.arena;
    if (
      !previous ||
      previous.image !== image ||
      previous.canvas.width !== ctx.canvas.width ||
      previous.canvas.height !== ctx.canvas.height ||
      previous.transform.a !== transform.a ||
      previous.transform.b !== transform.b ||
      previous.transform.c !== transform.c ||
      previous.transform.d !== transform.d ||
      previous.transform.e !== transform.e ||
      previous.transform.f !== transform.f
    ) {
      // Keep one viewport-sized surface, including while the camera pans or zooms.
      const canvas = previous?.canvas ?? document.createElement('canvas');
      if (canvas.width !== ctx.canvas.width || canvas.height !== ctx.canvas.height) {
        canvas.width = ctx.canvas.width;
        canvas.height = ctx.canvas.height;
      }
      const layer = canvas.getContext('2d');
      if (!layer) return;
      layer.setTransform(1, 0, 0, 1, 0, 0);
      layer.clearRect(0, 0, canvas.width, canvas.height);
      layer.imageSmoothingEnabled = true;
      layer.imageSmoothingQuality = 'high';
      layer.setTransform(transform);
      layer.shadowColor = '#0009';
      layer.shadowBlur = 28;
      layer.shadowOffsetY = 14;
      layer.drawImage(image, 0, 0, ARENA_WIDTH, ARENA_HEIGHT);
      this.arena = { image, canvas, transform };
    }
    if (!this.arena) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.arena.canvas, 0, 0);
    ctx.restore();
  }

  drawRoleIcon(
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    outline: string,
    x: number,
    y: number,
  ): void {
    const transform = ctx.getTransform();
    const scale = Math.hypot(transform.a, transform.b);
    if (scale <= 0) return;
    let icon = this.icons.get(image);
    if (!icon || icon.scale !== scale) {
      const canvas = icon?.canvas ?? document.createElement('canvas');
      // Filter offsets are in device pixels, independent of the battlefield transform.
      // Four chained one-pixel shadows need transparent space on every side.
      canvas.width = canvas.height = Math.ceil(22 * scale) + 8;
      const layer = canvas.getContext('2d');
      if (!layer) return;
      layer.imageSmoothingEnabled = true;
      layer.imageSmoothingQuality = 'high';
      layer.filter = outline;
      layer.drawImage(image, 4, 4, 22 * scale, 22 * scale);
      icon = { canvas, scale };
      this.icons.set(image, icon);
    }
    ctx.drawImage(
      icon.canvas,
      x - 4 / scale,
      y - 4 / scale,
      icon.canvas.width / scale,
      icon.canvas.height / scale,
    );
  }
}
