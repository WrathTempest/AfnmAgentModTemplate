import { combatDrawSource } from './combatBitmap';

export interface SpriteAtlas {
  image: HTMLImageElement;
  frames: number;
  columns: number;
  frameWidth: number;
  frameHeight: number;
}

type FrameSource = SpriteAtlas | readonly HTMLCanvasElement[];
interface SpriteFrame {
  image: CanvasImageSource;
  x: number;
  y: number;
}

/** Static atlas cells can be sampled directly without rasterising an intermediate frame. */
export function spriteFrame(
  source: FrameSource,
  phase: number,
  loop = false,
): SpriteFrame | undefined {
  if (isAtlas(source) && source.frames > 0) {
    const position =
      source.frames === 1
        ? 0
        : loop
          ? ((phase % source.frames) + source.frames) % source.frames
          : Math.max(0, Math.min(source.frames - 1, phase));
    if (
      Number.isInteger(position) &&
      Number.isInteger(source.frameWidth) &&
      Number.isInteger(source.frameHeight)
    ) {
      return {
        image: combatDrawSource(source.image),
        x: (position % source.columns) * source.frameWidth,
        y: Math.floor(position / source.columns) * source.frameHeight,
      };
    }
  }
  const image = interpolatedSpriteFrame(source, phase, loop);
  return image ? { image, x: 0, y: 0 } : undefined;
}

interface Blend {
  canvas: HTMLCanvasElement;
  position: number;
  loop: boolean;
}
const blends = new WeakMap<FrameSource, Blend>();
function isAtlas(source: FrameSource): source is SpriteAtlas {
  return 'image' in source;
}

/** One reusable surface per sheet, rather than storing every intermediate drawing. */
function interpolatedSpriteFrame(source: FrameSource, phase: number, loop = false) {
  const atlas = isAtlas(source) ? source : undefined;
  const cells = isAtlas(source) ? undefined : source;
  const count = atlas?.frames ?? cells?.length ?? 0;
  if (!count) return;
  if (count === 1 && cells) return cells[0];
  const position = loop
    ? ((phase % count) + count) % count
    : Math.max(0, Math.min(count - 1, phase));
  const first = Math.floor(position);
  const mix = position - first;
  if (cells && !mix) return cells[first];
  let blend = blends.get(source);
  if (blend?.position === position && blend.loop === loop) return blend.canvas;
  if (!blend) {
    const canvas = document.createElement('canvas');
    canvas.width = atlas?.frameWidth ?? cells?.[0]?.width ?? 1;
    canvas.height = atlas?.frameHeight ?? cells?.[0]?.height ?? 1;
    blend = { canvas, position: -1, loop };
    blends.set(source, blend);
  }
  const ctx = blend.canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, blend.canvas.width, blend.canvas.height);
  const next = loop ? (first + 1) % count : Math.min(count - 1, first + 1);
  const draw = (index: number, alpha: number) => {
    if (!alpha) return;
    ctx.globalAlpha = alpha;
    if (atlas) {
      ctx.drawImage(
        combatDrawSource(atlas.image),
        (index % atlas.columns) * atlas.frameWidth,
        Math.floor(index / atlas.columns) * atlas.frameHeight,
        atlas.frameWidth,
        atlas.frameHeight,
        0,
        0,
        blend.canvas.width,
        blend.canvas.height,
      );
    } else if (cells?.[index]) ctx.drawImage(cells[index], 0, 0);
  };
  // Premultiplied weights add on transparency, then the result covers the world once.
  // Blending onto the world itself dims opaque cores or erases dark artwork.
  ctx.globalCompositeOperation = 'source-over';
  draw(first, 1 - mix);
  ctx.globalCompositeOperation = 'lighter';
  draw(next, mix);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  blend.position = position;
  blend.loop = loop;
  return blend.canvas;
}
