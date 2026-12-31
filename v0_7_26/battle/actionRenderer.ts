import type { VfxCast } from '../types/vfx';
import type { TechniqueVfxSelection } from '../screens/combat/vfx/techniqueVfx';
import { drawVfxAction } from '../screens/combat/vfx/vfxRenderer';
import {
  acquireActionSpriteRenderer,
  disableActionSpriteRenderer,
} from '../screens/combat/vfx/actionSpriteRenderer';

export type BattleActionDraw = (
  selection: TechniqueVfxSelection,
  cast: VfxCast,
  age: number,
  accent: boolean,
  realTime: number,
) => void;

interface RecordedAction {
  args: Parameters<BattleActionDraw>;
  transform: DOMMatrix;
  alpha: number;
  composite: GlobalCompositeOperation;
}

interface SpriteRun {
  start: number;
  end: number;
  left: number;
  top: number;
  width: number;
  height: number;
  y: number;
}

/** Finish the sprite surface before sampling it, including around native effects. */
export function drawBattleActions(
  ctx: CanvasRenderingContext2D,
  frame: number,
  paint: (draw: BattleActionDraw) => void,
  direct?: HTMLCanvasElement,
): void {
  const batch = acquireActionSpriteRenderer();
  if (!batch) {
    paint((...args) => drawVfxAction(ctx, ...args));
    return;
  }
  if (direct === batch.canvas) {
    drawBattleActionsDirect(ctx, frame, paint, direct);
    return;
  }
  const actions: RecordedAction[] = [];
  paint((...args) =>
    actions.push({
      args,
      transform: ctx.getTransform(),
      alpha: ctx.globalAlpha,
      composite: ctx.globalCompositeOperation,
    }),
  );
  const { commands } = batch.renderer;
  commands.reset(1);
  const items: (RecordedAction | SpriteRun)[] = [];
  const runs: SpriteRun[] = [];
  let run: SpriteRun | undefined;
  for (const action of actions) {
    const length = commands.length;
    const batches = commands.batches.length;
    const lastCount = commands.batches.at(-1)?.count;
    const t = action.transform;
    commands.save();
    commands.setTransform(t.a, t.b, t.c, t.d, t.e, t.f);
    commands.globalAlpha = action.alpha;
    commands.globalCompositeOperation = action.composite;
    drawVfxAction(commands, ...action.args);
    commands.restore();
    if (!commands.supported) {
      commands.length = length;
      commands.batches.length = batches;
      const last = commands.batches.at(-1);
      if (last && lastCount !== undefined) last.count = lastCount;
      commands.supported = true;
      commands.breakBatch();
      items.push(action);
      run = undefined;
    } else if (commands.length > length) {
      if (!run) {
        run = { start: length, end: commands.length, left: 0, top: 0, width: 0, height: 0, y: 0 };
        runs.push(run);
        items.push(run);
      }
      run.end = commands.length;
    }
  }
  let width = 0,
    height = 0;
  for (const part of runs) {
    let left = Infinity,
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity;
    for (let offset = part.start; offset < part.end; offset += 8) {
      left = Math.min(left, commands.vertices[offset]);
      right = Math.max(right, commands.vertices[offset]);
      top = Math.min(top, commands.vertices[offset + 1]);
      bottom = Math.max(bottom, commands.vertices[offset + 1]);
    }
    part.left = Math.floor(left) - 1;
    part.top = Math.floor(top) - 1;
    part.width = Math.ceil(right) + 1 - part.left;
    part.height = Math.ceil(bottom) + 1 - part.top;
    part.y = height;
    width = Math.max(width, part.width);
    height += part.height;
  }
  const replay = (draw: BattleActionDraw, action: RecordedAction) => {
    ctx.save();
    ctx.setTransform(action.transform);
    ctx.globalAlpha = action.alpha;
    ctx.globalCompositeOperation = action.composite;
    draw(...action.args);
    ctx.restore();
  };
  if (width > 8192 || height > 8192 || width * height > 8 * 1024 * 1024) {
    drawBattleActionsDirect(ctx, frame, (draw) =>
      actions.forEach((action) => replay(draw, action)),
    );
    return;
  }
  let ready = false;
  if (runs.length) {
    for (const part of runs)
      for (let offset = part.start; offset < part.end; offset += 8) {
        commands.vertices[offset] -= part.left;
        commands.vertices[offset + 1] += part.y - part.top;
      }
    let capacityWidth = Math.max(batch.canvas.width, Math.ceil(width / 128) * 128);
    let capacityHeight = Math.max(batch.canvas.height, Math.ceil(height / 128) * 128);
    if (capacityWidth * capacityHeight > 8 * 1024 * 1024) {
      capacityWidth = width;
      capacityHeight = height;
    }
    if (batch.canvas.width !== capacityWidth || batch.canvas.height !== capacityHeight) {
      batch.canvas.width = capacityWidth;
      batch.canvas.height = capacityHeight;
    }
    try {
      ready = batch.renderer.render(commands, frame, true);
    } catch (error: unknown) {
      console.warn('Battle sprite batching fell back to canvas', error);
      disableActionSpriteRenderer();
    }
  }
  if (!ready) {
    if (runs.length)
      drawBattleActionsDirect(ctx, frame, (draw) =>
        actions.forEach((action) => replay(draw, action)),
      );
    else for (const action of actions) replay((...args) => drawVfxAction(ctx, ...args), action);
    return;
  }
  for (const item of items) {
    if ('args' in item) replay((...args) => drawVfxAction(ctx, ...args), item);
    else {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(
        batch.canvas,
        0,
        item.y,
        item.width,
        item.height,
        item.left,
        item.top,
        item.width,
        item.height,
      );
      ctx.restore();
    }
  }
}

/** Fallback for effect bounds that exceed the shared atlas budget. */
function drawBattleActionsDirect(
  ctx: CanvasRenderingContext2D,
  frame: number,
  paint: (draw: BattleActionDraw) => void,
  direct?: HTMLCanvasElement,
): void {
  const batch = acquireActionSpriteRenderer();
  if (!batch) {
    paint((...args) => drawVfxAction(ctx, ...args));
    return;
  }
  const { canvas, renderer } = batch;
  const { commands } = renderer;
  commands.reset(1);
  if (direct === canvas) {
    const actions: {
      args: Parameters<BattleActionDraw>;
      transform: DOMMatrix;
      alpha: number;
      composite: GlobalCompositeOperation;
    }[] = [];
    paint((...args) => {
      const transform = ctx.getTransform();
      actions.push({
        args,
        transform,
        alpha: ctx.globalAlpha,
        composite: ctx.globalCompositeOperation,
      });
      commands.save();
      commands.setTransform(
        transform.a,
        transform.b,
        transform.c,
        transform.d,
        transform.e,
        transform.f,
      );
      commands.globalAlpha = ctx.globalAlpha;
      commands.globalCompositeOperation = ctx.globalCompositeOperation;
      drawVfxAction(commands, ...args);
      commands.restore();
    });
    let rendered = false;
    if (commands.supported && commands.length) {
      if (canvas.width !== ctx.canvas.width) canvas.width = ctx.canvas.width;
      if (canvas.height !== ctx.canvas.height) canvas.height = ctx.canvas.height;
      try {
        rendered = renderer.render(commands, frame, true);
      } catch (error: unknown) {
        console.warn('Direct combat sprites retained their canvas fallback', error);
        disableActionSpriteRenderer();
      }
    }
    direct.style.visibility = rendered ? 'visible' : 'hidden';
    if (!rendered && actions.length) {
      // Replay the recorded draw requests through the hybrid path in their exact painter order.
      drawBattleActions(ctx, frame, (draw) => {
        for (const action of actions) {
          ctx.save();
          ctx.setTransform(action.transform);
          ctx.globalAlpha = action.alpha;
          ctx.globalCompositeOperation = action.composite;
          draw(...action.args);
          ctx.restore();
        }
      });
    }
    return;
  }
  let available = true;
  const pending: {
    args: Parameters<BattleActionDraw>;
    transform: DOMMatrix;
    alpha: number;
    composite: GlobalCompositeOperation;
  }[] = [];
  const flush = () => {
    if (!commands.length) return;
    try {
      const region = commands.bounds(ctx.canvas.width, ctx.canvas.height);
      if (region) {
        // Grow in blocks rather than reallocating the GPU drawing buffer for every projectile.
        const width = Math.ceil(region.width / 128) * 128;
        const height = Math.ceil(region.height / 128) * 128;
        if (canvas.width < width) canvas.width = width;
        if (canvas.height < height) canvas.height = height;
        available = renderer.render(commands, frame, true, region);
      }
      if (available && region) {
        ctx.save();
        try {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(
            canvas,
            0,
            0,
            region.width,
            region.height,
            region.x,
            region.y,
            region.width,
            region.height,
          );
        } finally {
          ctx.restore();
        }
      }
    } catch (error: unknown) {
      available = false;
      console.warn('Battle sprite batching fell back to canvas', error);
      disableActionSpriteRenderer();
    }
    if (!available) {
      // Sources still preparing asynchronously use the existing Canvas path this frame.
      for (const action of pending) {
        ctx.save();
        ctx.setTransform(action.transform);
        ctx.globalAlpha = action.alpha;
        ctx.globalCompositeOperation = action.composite;
        drawVfxAction(ctx, ...action.args);
        ctx.restore();
      }
    }
    pending.length = 0;
    commands.reset(1);
  };
  paint((...args) => {
    if (!available) {
      drawVfxAction(ctx, ...args);
      return;
    }
    const length = commands.length;
    const batches = commands.batches.length;
    const lastCount = commands.batches.at(-1)?.count;
    const transform = ctx.getTransform();
    commands.save();
    commands.setTransform(
      transform.a,
      transform.b,
      transform.c,
      transform.d,
      transform.e,
      transform.f,
    );
    commands.globalAlpha = ctx.globalAlpha;
    commands.globalCompositeOperation = ctx.globalCompositeOperation;
    drawVfxAction(commands, ...args);
    commands.restore();
    if (commands.supported) {
      if (commands.length > length)
        pending.push({
          args,
          transform,
          alpha: ctx.globalAlpha,
          composite: ctx.globalCompositeOperation,
        });
      return;
    }
    // Discard only this unsupported action, then finish earlier sprites before painting it natively.
    commands.length = length;
    commands.batches.length = batches;
    const last = commands.batches.at(-1);
    if (last && lastCount !== undefined) last.count = lastCount;
    commands.supported = true;
    flush();
    drawVfxAction(ctx, ...args);
  });
  flush();
}
