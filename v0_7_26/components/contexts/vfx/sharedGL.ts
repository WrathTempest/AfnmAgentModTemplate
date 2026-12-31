/**
 * sharedGL: the ONE WebGL context for shader effects.
 *
 * The browser caps live WebGL contexts per page (~16 in Chromium); past that it
 * force-loses contexts and effects render nothing (CONTEXT_LOST_WEBGL). To stay
 * at a single context no matter how many effects are on screen, every effect
 * renders through this one hidden master canvas and is blitted to its own
 * lightweight 2D display canvas via drawImage.
 *
 * The blit is cheap: measured against a direct-to-screen variant it made no
 * meaningful difference (the cost of these effects is fragment overdraw, not the
 * copy). In exchange it lets unlimited effects render simultaneously, each at its
 * own DOM position and z-layer, from a single context.
 *
 * A webgl2 context compiles the existing GLSL ES 1.00 shaders (attribute /
 * varying / gl_FragColor) unchanged, so consumers need no shader rewrites.
 */

import { acquireGLContext } from './webglGate';
import { MASTER_MAX_DIM } from './glCanvasSize';
import { startGLProgram, type GLProgramPreparation } from './prepareGLProgram';

export interface SharedGLProgram {
  /** Stable descriptive identifier, combined with the sources for caching. */
  key: string;
  /** Defaults to a fullscreen quad with `attribute vec2 a_position`. */
  vertSrc?: string;
  /** Fragment shader source (GLSL ES 1.00 or 3.00). */
  fragSrc: string;
}

export interface SharedGLFrame {
  /** Device-pixel width of this instance's render target. */
  width: number;
  /** Device-pixel height of this instance's render target. */
  height: number;
  /** Seconds since this effect was registered. */
  time: number;
  /** Seconds since the previous frame. */
  dt: number;
}

export interface SharedGLEffect<TState> extends SharedGLProgram {
  /**
   * Throttle this effect to at most this many renders per second; its display
   * canvas keeps the last frame between renders. Default 0 = every frame (60fps).
   * Use for slow ambient effects (backgrounds) where 30fps is imperceptible.
   * `frame.dt` is the real time since this effect last rendered, so advance any
   * animation by `dt` (not a fixed per-frame step) to keep its speed constant.
   */
  fps?: number;
  /**
   * Return false while this instance is visually static. It then renders only
   * after registration or invalidation. Omit this callback for continuous effects.
   */
  shouldRenderContinuously?: (state: TState) => boolean;
  /** Offscreen outputs sampled by another canvas still need their shader frames. */
  trackVisibility?: boolean;
  /**
   * Opt in only when rendering is independent of the viewport origin and stays
   * inside it. Compatible instances share the existing master surface until
   * it fills, then copy their results together without intervening GL writes.
   */
  canBatch?: (state: TState) => boolean;
  /**
   * Build per-instance GL resources once, after the program is (re)built. Re-runs
   * after a context restore. The return value is passed to `render`/`teardown`.
   */
  setup: (gl: WebGL2RenderingContext, program: WebGLProgram) => TState;
  /**
   * Per-frame draw. Set uniforms, bind buffers, set blend, and issue draw calls.
   * The program is already bound, the master buffer sized to at least (frame.width,
   * frame.height), the viewport set, and the (0, 0, w, h) target cleared to
   * transparent black.
   */
  render: (
    gl: WebGL2RenderingContext,
    program: WebGLProgram,
    state: TState,
    frame: SharedGLFrame,
  ) => void;
  /** Release per-instance resources created in `setup`. */
  teardown?: (gl: WebGL2RenderingContext, state: TState) => void;
  /**
   * Fired if the shared context dies after this effect registered (driver
   * reset, GPU process crash, browser reclaiming contexts). The display canvas
   * stops updating at that point and keeps whatever the driver last left in it,
   * so consumers should swap to their non-WebGL fallback rather than leaving a
   * dead canvas on screen. Never fired more than once per registration.
   */
  onLost?: () => void;
}

export interface SharedGLRegistration<TState = unknown> {
  dispose: () => void;
  /** Request a new frame for an on-demand effect. */
  invalidate: () => void;
  /**
   * The live per-instance state returned by the effect's `setup` (GL buffers,
   * textures, uniform locations). Null once disposed, or while a context restore
   * is rebuilding it. Lets a component reach its own GL resources (e.g. to write
   * into a texture atlas) without owning the context.
   */
  readonly state: TState | null;
}

const DEFAULT_VERT_SRC = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`.trim();

// ---------------------------------------------------------------------------
// Singleton GL state
// ---------------------------------------------------------------------------

let masterCanvas: HTMLCanvasElement | null = null;
let glCtx: WebGL2RenderingContext | null = null;
let rendererFailed = false;
let rafHandle = 0;
let nextId = 1;
// Guards notifyContextLost so each effect hears about a given death once.
let contextLostNotified = false;

interface ProgramEntry {
  program: WebGLProgram;
  refCount: number;
}
const programs = new Map<string, ProgramEntry>();
// Active programs are never evicted. Keep the most recently used idle programs
// across screen changes without retaining instance textures, buffers or canvases.
const MAX_IDLE_PROGRAMS = 64;
const idlePrograms = new Set<string>();
interface PendingProgram {
  controller: AbortController;
  preparation: GLProgramPreparation;
  users: number;
}
const pendingPrograms = new Map<string, PendingProgram>();

function programKey(effect: SharedGLProgram): string {
  // Sources are part of the identity so hot reloads and shader variants cannot
  // accidentally reuse a different program with the same descriptive key.
  return JSON.stringify([effect.key, effect.vertSrc ?? DEFAULT_VERT_SRC, effect.fragSrc]);
}

function trimPrograms(): void {
  for (const key of idlePrograms) {
    if (idlePrograms.size <= MAX_IDLE_PROGRAMS) break;
    if (pendingPrograms.has(key)) continue;
    const entry = programs.get(key);
    if (entry) glCtx?.deleteProgram(entry.program);
    programs.delete(key);
    idlePrograms.delete(key);
  }
}

function cacheProgram(key: string, program: WebGLProgram): void {
  if (programs.has(key)) return;
  programs.set(key, { program, refCount: 0 });
  idlePrograms.add(key);
}

function clearPrograms(): void {
  for (const pending of pendingPrograms.values()) pending.controller.abort();
  pendingPrograms.clear();
  for (const entry of programs.values()) glCtx?.deleteProgram(entry.program);
  programs.clear();
  idlePrograms.clear();
}

interface Instance {
  id: number;
  programKey: string;
  displayCanvas: HTMLCanvasElement;
  ctx2d: CanvasRenderingContext2D;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- per-effect opaque state, typed at the registration boundary
  effect: SharedGLEffect<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches the effect's TState
  state: any;
  startTime: number;
  // Each instance renders inside its own VAO so its enabled vertex-attribute
  // arrays never leak onto another effect (WebGL2 shares one default VAO).
  vao: WebGLVertexArrayObject | null;
  // Throttling: min ms between renders (0 = every frame) and the last render
  // time, so `frame.dt` can be measured per instance.
  minInterval: number;
  lastRenderAt: number;
  dirty: boolean;
  onDisplayRestored: () => void;
  visible: boolean;
}
const instances = new Map<number, Instance>();
const displayInstances = new Map<HTMLCanvasElement, Instance>();
let visibilityObserver: IntersectionObserver | null = null;

function observeDisplay(inst: Instance): void {
  if (instances.size === 1) {
    if (typeof IntersectionObserver !== 'undefined') {
      visibilityObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!(entry.target instanceof HTMLCanvasElement)) continue;
          const live = displayInstances.get(entry.target);
          if (!live || live.visible === entry.isIntersecting) continue;
          live.visible = entry.isIntersecting;
          if (live.visible) {
            live.lastRenderAt = 0;
            live.dirty = true;
            ensureLoop();
          }
        }
      });
    }
  }
  displayInstances.set(inst.displayCanvas, inst);
  if (inst.effect.trackVisibility !== false) visibilityObserver?.observe(inst.displayCanvas);
}

function unobserveDisplay(inst: Instance): void {
  visibilityObserver?.unobserve(inst.displayCanvas);
  displayInstances.delete(inst.displayCanvas);
  if (!instances.size) {
    visibilityObserver?.disconnect();
    visibilityObserver = null;
    if (rafHandle) cancelAnimationFrame(rafHandle);
    rafHandle = 0;
  }
}

// ---------------------------------------------------------------------------
// GL helpers
// ---------------------------------------------------------------------------

function buildProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string,
): WebGLProgram | null {
  return (
    startGLProgram(gl, vertSrc, fragSrc, new AbortController().signal, false)?.complete() ?? null
  );
}

// The master canvas size that matches the current window, in device pixels,
// clamped to the 4K cap. The full-viewport effects (e.g. the Formation
// QiField) render at the window size, so starting the master here means it
// already fits the largest effect and never has to grow (and clear) mid-tick.
function windowMasterSize(): { w: number; h: number } {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.min(Math.max(1, Math.ceil(window.innerWidth * dpr)), MASTER_MAX_DIM);
  const h = Math.min(Math.max(1, Math.ceil(window.innerHeight * dpr)), MASTER_MAX_DIM);
  return { w, h };
}

// Grow the master canvas (clearing it) if the requested (w, h) doesn't fit
// at full size. The viewport clamps rendering to (0, 0, w, h) regardless of
// the master buffer's actual dimensions, and drawImage scales the blit down
// to the display canvas, so the master only needs to be as big as the largest
// effect that has been registered. Once grown it never shrinks, so the
// per-instance tick never has to clear+resize the buffer again. Because the
// master already starts at the window size, this only ever fires if the window
// is later enlarged past its initial size, never once per effect per frame.
function ensureMasterSize(master: HTMLCanvasElement, w: number, h: number): void {
  const targetW = Math.min(Math.max(master.width, w), MASTER_MAX_DIM);
  const targetH = Math.min(Math.max(master.height, h), MASTER_MAX_DIM);
  if (targetW > master.width) master.width = targetW;
  if (targetH > master.height) master.height = targetH;
}

// Drop the master canvas and everything built against its context. Used when
// the context is lost and not coming back: getContext() on a canvas whose
// context was lost hands back that same lost context, so the only way to get a
// working renderer again is a brand new canvas.
function discardMaster(): void {
  const canvas = masterCanvas;
  if (canvas) {
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }
  // Programs belong to the dead context; keeping them would hand every effect a
  // program that can never be used against the new one.
  clearPrograms();
  masterCanvas = null;
  glCtx = null;
}

// Rebuild the per-instance GL resources of every live effect against the
// current context, after a restore or a master rebuild.
function reinitInstances(): void {
  const gl = glCtx;
  if (!gl) return;
  for (const inst of instances.values()) {
    const program = getProgram(inst.effect);
    if (!program) continue;
    // programs was cleared alongside the old context, so the refcount for this
    // key restarts at zero. Re-count this instance so a surviving registration's
    // program cannot be mistaken for an idle cache entry and evicted.
    const entry = programs.get(inst.programKey);
    if (entry) entry.refCount++;
    idlePrograms.delete(inst.programKey);
    inst.state = inst.effect.setup(gl, program);
    inst.vao = gl.createVertexArray();
    inst.dirty = true;
  }
}

function ensureRenderer(): boolean {
  if (glCtx && !glCtx.isContextLost()) return true;
  if (rendererFailed) return false;

  // Replacing a context that died without a restore: the old canvas is spent,
  // so start over with a fresh one and re-setup whatever is still registered.
  const rebuilding = !!glCtx && glCtx.isContextLost();
  if (rebuilding) discardMaster();

  let canvas = masterCanvas;
  const isNewCanvas = !canvas;
  if (!canvas) {
    canvas = document.createElement('canvas');
    // Size the master to the window (up to the 4K cap) so the very first frame
    // never clears+resizes (resizing canvas.width clears the GL buffer; on some
    // drivers that races with pending draw calls and produces visible tearing
    // when the next blit reads from the canvas before the queue has flushed).
    // Matching the window means the full-viewport effects fit immediately, so
    // the per-tick sizing below never has to grow the buffer.
    const initial = windowMasterSize();
    canvas.width = initial.w;
    canvas.height = initial.h;
    canvas.style.cssText =
      'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;pointer-events:none;';
    document.body.appendChild(canvas);
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);
  }

  const gl = acquireGLContext(canvas, 'webgl2', {
    antialias: false,
    alpha: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) {
    if (isNewCanvas && canvas.parentNode) document.body.removeChild(canvas);
    rendererFailed = true;
    // Anything still registered is now permanently dead. Tell it so, in case
    // neither the lost event nor the loop got there first.
    notifyContextLost();
    return false;
  }

  masterCanvas = canvas;
  glCtx = gl;
  contextLostNotified = false;
  if (rebuilding) reinitInstances();
  return true;
}

function getProgram(effect: SharedGLProgram, key = programKey(effect)): WebGLProgram | null {
  const gl = glCtx;
  if (!gl) return null;
  const existing = programs.get(key);
  if (existing) return existing.program;
  const pending = pendingPrograms.get(key);
  const program = pending
    ? pending.preparation.complete()
    : buildProgram(gl, effect.vertSrc ?? DEFAULT_VERT_SRC, effect.fragSrc);
  if (!program) return null;
  cacheProgram(key, program);
  return program;
}

// ---------------------------------------------------------------------------
// Context loss / restore
// ---------------------------------------------------------------------------

// Tell every live effect the renderer has gone away, so it can fall back to its
// non-WebGL rendering instead of leaving a display canvas that will never
// update again. Iterated over a snapshot: a consumer typically unmounts (and
// therefore disposes) synchronously from inside its own callback.
function notifyContextLost(): void {
  if (contextLostNotified) return;
  contextLostNotified = true;
  for (const inst of [...instances.values()]) {
    inst.effect.onLost?.();
  }
}

function handleContextLost(e: Event): void {
  // preventDefault is what lets the browser fire webglcontextrestored later.
  e.preventDefault();
  console.warn('sharedGL: context lost');
  // Stop the loop rather than letting it spin re-blitting a master that can no
  // longer be drawn into, and hand every effect over to its fallback.
  if (rafHandle) cancelAnimationFrame(rafHandle);
  rafHandle = 0;
  clearPrograms();
  notifyContextLost();
}

function handleContextRestored(): void {
  console.warn('sharedGL: context restored, reinitializing');
  clearPrograms();
  glCtx = null;
  rendererFailed = false;
  if (!ensureRenderer()) return;
  reinitInstances();
  ensureLoop();
}

// ---------------------------------------------------------------------------
// Render loop
// ---------------------------------------------------------------------------

function tick(now: number): void {
  const gl = glCtx;
  const master = masterCanvas;
  if (!gl || !master || gl.isContextLost() || instances.size === 0) {
    rafHandle = 0;
    // Some drivers drop the context without ever firing webglcontextlost, so
    // the loop noticing it here is the only signal the effects get.
    if (gl && gl.isContextLost()) notifyContextLost();
    return;
  }

  let scheduleNextFrame = false;
  const pendingCopies: { inst: Instance; x: number; y: number; w: number; h: number }[] = [];
  let shelfX = 0;
  let shelfY = 0;
  let shelfHeight = 0;
  const copy = (inst: Instance, x: number, y: number, w: number, h: number): void => {
    const display = inst.displayCanvas;
    inst.ctx2d.clearRect(0, 0, display.width, display.height);
    inst.ctx2d.drawImage(
      master,
      x,
      master.height - y - h,
      w,
      h,
      0,
      0,
      display.width,
      display.height,
    );
  };
  const flushCopies = (): void => {
    for (const { inst, x, y, w, h } of pendingCopies) copy(inst, x, y, w, h);
    pendingCopies.length = 0;
    shelfX = shelfY = shelfHeight = 0;
  };
  for (const inst of instances.values()) {
    if (!inst.visible) continue;
    const renderContinuously = inst.effect.shouldRenderContinuously
      ? inst.effect.shouldRenderContinuously(inst.state)
      : true;
    if (!inst.dirty && !renderContinuously) continue;
    if (renderContinuously) scheduleNextFrame = true;

    // Throttle slow effects: skip this frame (keeping the last blit) until the
    // instance's interval has elapsed.
    if (inst.minInterval > 0 && now - inst.lastRenderAt < inst.minInterval) {
      scheduleNextFrame = true;
      continue;
    }
    const instDt = inst.lastRenderAt === 0 ? 0.016 : (now - inst.lastRenderAt) / 1000;
    inst.lastRenderAt = now;

    const program = programs.get(inst.programKey)?.program;
    if (!program) continue;

    const display = inst.displayCanvas;
    const w = Math.max(1, display.width);
    const h = Math.max(1, display.height);

    // Grow-only master sizing: avoid re-allocating (and clearing) the GL
    // buffer between every effect's render. The viewport below constrains
    // rendering to (0, 0, w, h). A viewport does not constrain gl.clear:
    // scissor the clear too, so a small button does not clear a full-screen
    // backing buffer. Only this region is copied to the display canvas.
    const batch = inst.effect.canBatch?.(inst.state) ?? false;
    // Never enlarge the master for packing. Flush before resizing or reusing a
    // region so another instance cannot erase an output before it is copied.
    if (!batch || w > master.width || h > master.height) flushCopies();
    ensureMasterSize(master, w, h);
    if (batch) {
      if (shelfX + w > master.width) {
        shelfX = 0;
        shelfY += shelfHeight;
        shelfHeight = 0;
      }
      if (shelfY + h > master.height) flushCopies();
    }
    const x = batch ? shelfX : 0;
    const y = batch ? shelfY : 0;
    gl.viewport(x, y, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x, y, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!batch) gl.disable(gl.SCISSOR_TEST);
    gl.useProgram(program);
    // Render inside this instance's own VAO so its enabled attribute arrays
    // can't leak onto the next effect's draw (which would fault with "no buffer
    // bound to enabled attribute").
    gl.bindVertexArray(inst.vao);
    inst.effect.render(gl, program, inst.state, {
      width: w,
      height: h,
      time: (now - inst.startTime) / 1000,
      dt: instDt,
    });
    gl.bindVertexArray(null);
    if (batch) {
      gl.disable(gl.SCISSOR_TEST);
      pendingCopies.push({ inst, x, y, w, h });
      shelfX += w;
      shelfHeight = Math.max(shelfHeight, h);
    } else copy(inst, x, y, w, h);
    inst.dirty = false;
  }
  flushCopies();

  rafHandle = scheduleNextFrame ? requestAnimationFrame(tick) : 0;
}

function ensureLoop(): void {
  if (rafHandle === 0) rafHandle = requestAnimationFrame(tick);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Prepare and cache a shader without creating an instance or starting a draw loop. */
export function prepareSharedGLProgram(
  effect: SharedGLProgram,
  signal: AbortSignal,
): Promise<boolean> {
  if (signal.aborted || !ensureRenderer() || !glCtx) return Promise.resolve(false);
  const gl = glCtx;
  const key = programKey(effect);
  if (programs.has(key)) {
    if (idlePrograms.delete(key)) idlePrograms.add(key);
    return Promise.resolve(true);
  }
  let pending = pendingPrograms.get(key);
  if (!pending) {
    const controller = new AbortController();
    const preparation = startGLProgram(
      gl,
      effect.vertSrc ?? DEFAULT_VERT_SRC,
      effect.fragSrc,
      controller.signal,
    );
    if (!preparation) return Promise.resolve(false);
    pending = { controller, preparation, users: 0 };
    pendingPrograms.set(key, pending);
    const submitted = pending;
    void preparation.ready.then((program) => {
      if (!program) return;
      if (pendingPrograms.get(key) === submitted && glCtx === gl && !gl.isContextLost()) {
        cacheProgram(key, program);
      } else if (programs.get(key)?.program !== program) {
        // Completion can race with cancellation or a context replacement.
        gl.deleteProgram(program);
      }
    });
  }
  const shared = pending;
  shared.users++;
  return new Promise((resolve) => {
    let finished = false;
    const finish = (ready: boolean) => {
      if (finished) return;
      finished = true;
      signal.removeEventListener('abort', abort);
      if (--shared.users === 0) {
        shared.controller.abort();
        if (pendingPrograms.get(key) === shared) pendingPrograms.delete(key);
        trimPrograms();
      }
      resolve(ready);
    };
    function abort() {
      finish(false);
    }
    signal.addEventListener('abort', abort, { once: true });
    void shared.preparation.ready.then((program) => {
      if (finished) return;
      if (!program || glCtx !== gl || gl.isContextLost() || pendingPrograms.get(key) !== shared) {
        finish(false);
        return;
      }
      cacheProgram(key, program);
      finish(true);
    });
  });
}

/** Prepare without creating an instance, then register using the cached program. */
export async function registerSharedGLEffectAsync<TState>(
  displayCanvas: HTMLCanvasElement,
  effect: SharedGLEffect<TState>,
  signal: AbortSignal,
): Promise<SharedGLRegistration<TState> | null> {
  const ready = await prepareSharedGLProgram(effect, signal);
  if (!ready || signal.aborted) return null;
  return registerSharedGLEffect(displayCanvas, effect);
}

/** Render through the shared master into a per-instance 2D display canvas. */
export function registerSharedGLEffect<TState>(
  displayCanvas: HTMLCanvasElement,
  effect: SharedGLEffect<TState>,
): SharedGLRegistration<TState> | null {
  if (!ensureRenderer()) return null;
  const gl = glCtx;
  if (!gl) return null;

  const ctx2d = displayCanvas.getContext('2d');
  if (!ctx2d) return null;

  const key = programKey(effect);
  const program = getProgram(effect, key);
  if (!program) return null;
  const entry = programs.get(key);
  if (entry) entry.refCount++;
  idlePrograms.delete(key);
  trimPrograms();

  const id = nextId++;
  const invalidate = (): void => {
    const live = instances.get(id);
    if (!live) return;
    live.dirty = true;
    ensureLoop();
  };
  const inst: Instance = {
    id,
    programKey: key,
    displayCanvas,
    ctx2d,
    effect,
    state: effect.setup(gl, program),
    startTime: performance.now(),
    vao: gl.createVertexArray(),
    minInterval: effect.fps && effect.fps > 0 ? 1000 / effect.fps : 0,
    lastRenderAt: 0,
    dirty: true,
    onDisplayRestored: invalidate,
    visible: true,
  };
  instances.set(id, inst);
  observeDisplay(inst);
  // The 2D display can lose its backing store independently of the master GL
  // context. Its restored bitmap is empty, even when the avatar is unchanged.
  displayCanvas.addEventListener('contextrestored', invalidate);
  ensureLoop();

  return {
    get state() {
      return instances.has(id) ? (inst.state as TState) : null;
    },
    invalidate,
    dispose: () => {
      const live = instances.get(id);
      if (!live) return;
      displayCanvas.removeEventListener('contextrestored', invalidate);
      instances.delete(id);
      unobserveDisplay(live);
      const currentGl = glCtx;
      if (currentGl) {
        if (live.effect.teardown) live.effect.teardown(currentGl, live.state);
        if (live.vao) currentGl.deleteVertexArray(live.vao);
      }
      const programEntry = programs.get(live.programKey);
      if (programEntry) {
        programEntry.refCount--;
        if (programEntry.refCount <= 0) {
          idlePrograms.delete(live.programKey);
          idlePrograms.add(live.programKey);
          trimPrograms();
        }
      }
    },
  };
}

// Clean up the loop/canvas when Vite hot-reloads this module so nothing leaks.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    if (rafHandle) cancelAnimationFrame(rafHandle);
    rafHandle = 0;
    for (const inst of instances.values()) {
      inst.displayCanvas.removeEventListener('contextrestored', inst.onDisplayRestored);
    }
    instances.clear();
    displayInstances.clear();
    visibilityObserver?.disconnect();
    visibilityObserver = null;
    clearPrograms();
    if (masterCanvas && masterCanvas.parentNode) {
      masterCanvas.parentNode.removeChild(masterCanvas);
    }
    masterCanvas = null;
    glCtx = null;
  });
}
