import type { Buff } from '../../../types/buff';
import type { VfxSprite } from '../../../types/vfx';
import type { ArenaFrame } from './playback';
import { drawChoreographyMaterial, ensureVfxSprite } from '../vfx/choreographyArt';

export interface StateAnchor {
  x: number;
  y: number;
  scale: number;
}
interface StateEntry {
  buff: Buff;
  actor: string;
  point: StateAnchor;
  age: number;
  expired?: number;
  pulse: number;
}
export const visualStateValue = (buff: Buff, key: string): number =>
  key === 'stacks' ? buff.stacks : (buff.internalState?.[key] ?? 0);

/** Small painted states share the arena clock. They never advance combat or hold its playback. */
export class ArenaStateVisuals {
  private entries = new Map<string, StateEntry>();
  private ready = new WeakSet<VfxSprite>();
  private loading = new WeakSet<VfxSprite>();
  private closed = false;
  private scene?: ArenaFrame['scene'];
  private visible: { actor: string; buff: Buff }[] = [];
  constructor(private wake?: () => void) {}
  get transitioning(): boolean {
    return [...this.entries.values()].some(
      (e) => e.age < 0.22 || e.expired !== undefined || e.pulse > 0,
    );
  }
  private prepare(sprite: VfxSprite): boolean {
    if (this.ready.has(sprite)) return true;
    if (!this.loading.has(sprite)) {
      this.loading.add(sprite);
      void ensureVfxSprite(sprite)
        .then(() => {
          if (this.closed) return;
          this.ready.add(sprite);
          this.wake?.();
        })
        .catch((error: unknown) => console.warn('Combat state art unavailable', error));
    }
    return false;
  }
  update(
    frame: ArenaFrame,
    delta: number,
    anchor: (actor: string, buff: Buff) => StateAnchor | undefined,
  ): void {
    if (this.scene !== frame.scene) {
      this.scene = frame.scene;
      this.visible = frame.scene.actors.flatMap((actor) =>
        !actor.alive || actor.waiting
          ? []
          : actor.buffs
              .filter((buff) => buff.vfxState && buff.stacks > 0)
              .map((buff) => ({ actor: actor.id, buff })),
      );
    }
    if (!this.visible.length && !this.entries.size) return;
    const live = new Set<string>();
    for (const { actor, buff } of this.visible) {
      if (!buff.vfxState) continue;
      const key = `${actor}:${buff.uniqueId ?? buff.name}`;
      const point = anchor(actor, buff);
      if (!point) continue;
      live.add(key);
      const previous = this.entries.get(key);
      const progress = buff.vfxState.progress ?? buff.vfxState.stage;
      const changed =
        previous &&
        progress &&
        visualStateValue(previous.buff, progress.key) !== visualStateValue(buff, progress.key);
      const entry = previous ?? { actor, buff, point, age: 0, pulse: 0 };
      entry.buff = buff;
      entry.point = point;
      entry.expired = undefined;
      if (changed) entry.pulse = 0.18;
      this.entries.set(key, entry);
      for (const layer of buff.vfxState.layers) this.prepare(layer.sprite);
      if (buff.vfxState.expiry) this.prepare(buff.vfxState.expiry);
      if (
        frame.impacts.some(
          (event) =>
            (event.target === actor &&
              event.cue?.technique.effects.some(
                (effect) => effect.kind === 'damage' && effect.damageType !== 'true',
              )) ||
            (event.source === actor &&
              event.cue?.emitter?.name === buff.name &&
              event.selections.some((selection) => selection.self)),
        )
      )
        entry.pulse = 0.18;
    }
    for (const [key, entry] of this.entries) {
      entry.age += delta;
      entry.pulse = Math.max(0, entry.pulse - delta);
      if (!live.has(key)) {
        entry.expired = (entry.expired ?? 0) + delta;
        if (entry.expired >= 0.34) this.entries.delete(key);
      }
    }
  }
  draw(
    ctx: CanvasRenderingContext2D,
    actor: string,
    clock: number,
    front: boolean,
    accessible: boolean,
  ): void {
    for (const entry of this.entries.values()) {
      if (entry.actor !== actor) continue;
      const state = entry.buff.vfxState;
      if (!state) continue;
      const { point } = entry;
      if (entry.expired !== undefined) {
        if (front && state.expiry && this.prepare(state.expiry)) {
          const p = entry.expired / 0.34;
          drawChoreographyMaterial(
            ctx,
            state.expiry,
            p * (state.expiry.frames - 1),
            point.x,
            point.y,
            80 * point.scale * (1 + p * 0.15),
            undefined,
            0,
            (1 - p) * 0.65,
            false,
            false,
          );
        }
        continue;
      }
      const active =
        !state.active || visualStateValue(entry.buff, state.active.key) >= state.active.minimum;
      const progress = state.progress
        ? Math.max(
            0,
            Math.min(
              1,
              visualStateValue(entry.buff, state.progress.key) /
                Math.max(
                  1,
                  state.progress.maximumKey
                    ? visualStateValue(entry.buff, state.progress.maximumKey)
                    : state.progress.maximum,
                ),
            ),
          )
        : 0;
      const reveal = Math.min(1, entry.age / 0.18);
      const stage = state.stage
        ? Math.max(
            0,
            Math.min(1, visualStateValue(entry.buff, state.stage.key) / state.stage.maximum),
          )
        : 1;
      for (const layer of state.layers) {
        if ((layer.layer === 'front') !== front || !this.prepare(layer.sprite)) continue;
        const movement = accessible ? 0 : clock;
        const scale = point.scale * (1 + progress * 0.18) * (0.9 + reveal * 0.1);
        const alpha =
          (layer.alpha ?? 0.5) *
          reveal *
          (active ? 1 : 0.14) *
          (state.progress ? 0.45 + progress * 0.55 : 1) *
          (1 + entry.pulse * 1.5);
        const phase = layer.frame ?? (layer.loop ? movement * (layer.speed ?? 4) : 0);
        ctx.save();
        ctx.globalCompositeOperation = layer.blend ?? 'source-over';
        drawChoreographyMaterial(
          ctx,
          layer.sprite,
          phase,
          point.x + layer.x * scale,
          point.y + layer.y * scale + (state.stage ? (stage - 0.5) * 24 * scale : 0),
          layer.width * scale,
          layer.height * scale,
          (layer.angle ?? 0) + movement * (layer.rotationSpeed ?? 0),
          Math.min(1, alpha),
          false,
          layer.loop ?? false,
        );
        ctx.restore();
      }
    }
  }
  dispose(): void {
    this.closed = true;
    this.entries.clear();
  }
  reset(): void {
    this.entries.clear();
    this.scene = undefined;
    this.visible = [];
  }
}
