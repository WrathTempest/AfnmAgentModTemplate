import type { VfxCast, VfxSprite } from '../../../types/vfx';
import type { ActionDrawContext } from './actionDrawContext';
import type { ActionChoreography, VfxPoint } from './choreographyMotion';
import { drawChoreographyMaterial, drawChoreographyRibbon } from './choreographyArt';

export const bounded = (value: number) => Math.max(0, Math.min(1, value));
export const easeOut = (value: number) => 1 - (1 - bounded(value)) ** 3;

export class SignatureScene {
  readonly contact: number;
  readonly after: number;
  readonly charge: number;
  readonly flight: number;
  readonly angle: number;
  readonly forward: VfxPoint;
  readonly normal: VfxPoint;
  readonly source: VfxPoint;
  readonly target: VfxPoint;
  readonly colour: string;

  constructor(
    readonly c: ActionChoreography,
    readonly cast: VfxCast,
    readonly age: number,
  ) {
    this.contact = c.charge + c.travel;
    this.after = age - this.contact;
    this.charge = bounded(age / Math.max(0.01, c.charge));
    this.flight = bounded((age - c.charge) / Math.max(0.01, c.travel));
    this.angle = Math.atan2(cast.ty - cast.y, cast.tx - cast.x);
    this.forward = { x: Math.cos(this.angle), y: Math.sin(this.angle) };
    this.normal = { x: -this.forward.y, y: this.forward.x };
    this.source = { x: cast.x, y: cast.y };
    this.target = cast.recipient === 'self' ? this.source : { x: cast.tx, y: cast.ty };
    this.colour = c.sequence?.colour ?? '#ffe4a3';
  }

  at(progress: number, offset = 0): VfxPoint {
    return {
      x: this.source.x + (this.target.x - this.source.x) * progress + this.normal.x * offset,
      y: this.source.y + (this.target.y - this.source.y) * progress + this.normal.y * offset,
    };
  }

  local(center: VfxPoint, along: number, across: number): VfxPoint {
    return {
      x: center.x + this.forward.x * along + this.normal.x * across,
      y: center.y + this.forward.y * along + this.normal.y * across,
    };
  }

  ribbon(
    ctx: ActionDrawContext,
    sprite: VfxSprite,
    points: readonly VfxPoint[],
    width: number,
    alpha = 1,
  ): void {
    drawChoreographyRibbon(
      ctx,
      sprite,
      points,
      width,
      this.age * (sprite.framesPerSecond ?? 7),
      alpha,
    );
  }

  paint(
    ctx: ActionDrawContext,
    sprite: VfxSprite,
    point: VfxPoint,
    width: number,
    height?: number,
    angle = this.angle,
    alpha = 1,
  ): void {
    drawChoreographyMaterial(
      ctx,
      sprite,
      this.age * (sprite.framesPerSecond ?? 7),
      point.x,
      point.y,
      width,
      height,
      angle,
      alpha,
    );
  }
}

/** Thin highlights describe a moving edge. Painted materials provide its body. */
export function signatureStroke(
  ctx: ActionDrawContext,
  points: readonly VfxPoint[],
  colour: string,
  width: number,
  alpha: number,
  core = true,
): void {
  if (points.length < 2 || alpha <= 0 || width <= 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach((point, index) =>
    index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y),
  );
  const opacity = ctx.globalAlpha * alpha;
  ctx.strokeStyle = colour;
  ctx.lineWidth = width * 2.4;
  ctx.globalAlpha = opacity * 0.12;
  ctx.stroke();
  ctx.lineWidth = width;
  ctx.globalAlpha = opacity;
  ctx.stroke();
  if (core) {
    ctx.strokeStyle = '#fff9e9';
    ctx.lineWidth = Math.max(0.5, width * 0.28);
    ctx.stroke();
  }
  ctx.restore();
}

export function ellipse(
  center: VfxPoint,
  rx: number,
  ry: number,
  start: number,
  sweep: number,
  points = 25,
): VfxPoint[] {
  return Array.from({ length: points }, (_, index) => {
    const angle = start + (sweep * index) / (points - 1);
    return { x: center.x + Math.cos(angle) * rx, y: center.y + Math.sin(angle) * ry };
  });
}
