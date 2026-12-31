/**
 * Avatar renderer, running on the app-wide shared GL context (sharedGL).
 *
 * Each avatar registers a sharedGL effect against one shared WebGL2 context;
 * sharedGL renders to its master canvas and blits to the avatar's 2D display
 * canvas. Two textures (current + target pose) are cross-faded; an optional
 * per-avatar effect shader replaces the base program. Textures are ref-counted
 * and shared across every avatar.
 *
 * drawImage from a WebGL canvas applies the same Y-flip the browser uses for
 * display (handled by sharedGL's blit), so poses appear correctly oriented.
 *
 * Recovery from a blank avatar is layered, because every layer has been the one
 * that failed at some point:
 *  - a restored 2D display context invalidates its retained frame in sharedGL,
 *    so an idle avatar is repainted even when its pose has not changed;
 *  - a context loss invalidates this module's cached context (see the effect's
 *    `onLost`) so the next `setup` rebuilds the programs, the VAO and every
 *    texture rather than drawing with dead handles;
 *  - while the context is down, subscribers are told (`subscribeContextState`)
 *    so AvatarCanvas puts a plain <img> up instead of a canvas that cannot
 *    repaint;
 *  - a texture that never loads calls back through `onTextureError`, which
 *    drops to the same <img>.
 * The avatar must never be left blank, so none of these may fail silently.
 */

import { AVATAR_EFFECT_REGISTRY } from '../../types/avatarEffects';
import {
  registerSharedGLEffect,
  SharedGLEffect,
  SharedGLRegistration,
} from '../contexts/vfx/sharedGL';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TextureEntry {
  texture: WebGLTexture;
  aspect: number;
  refCount: number;
}

interface ProgramUniforms {
  uMix: WebGLUniformLocation | null;
  uAspectA: WebGLUniformLocation | null;
  uAspectB: WebGLUniformLocation | null;
  uCanvasAspect: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
}

interface CachedProgram {
  program: WebGLProgram;
  fragSrc: string;
  uniforms: ProgramUniforms;
}

export interface CanvasRegistration {
  setImage: (url: string, fadeDurationMs: number) => void;
  setEffect: (effectId: string | null) => void;
  /** Optional presentation clock. Unset consumers keep their wall-time animation. */
  setTime: (seconds: number | undefined) => void;
  isReady: () => boolean;
  resize: (w: number, h: number) => void;
  dispose: () => void;
}

interface CanvasInstance {
  displayCanvas: HTMLCanvasElement;
  width: number;
  height: number;
  activeUrl: string;
  targetUrl: string | null;
  mix: number;
  fadeStart: number;
  fadeDuration: number;
  effectId: string | null;
  effectStartTime: number;
  presentationTime?: number;
  painted: boolean;
  ownedUrls: Set<string>;
  disposed: boolean;
  onFirstFrame?: () => void;
  // Invoked when the active pose's texture cannot be loaded after all retries,
  // so the consumer can fall back to a plain <img> instead of a blank.
  onTextureError?: () => void;
}

// ---------------------------------------------------------------------------
// Shaders
// ---------------------------------------------------------------------------

const VERT_SRC = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

// The avatar renders at the source texture resolution (AvatarCanvas sizes the
// backing store to the texture cap, not the on-screen size) and the browser
// downscales the canvas element to its displayed size. So the shader only ever
// samples at ~1:1 and a plain LINEAR tap is a crisp copy; all quality scaling is
// delegated to the browser's compositor, which resamples the canvas exactly as it
// resamples the vfx-off <img>, so the two render identically.
const BASE_FRAG_SRC = `#version 300 es
precision mediump float;
in vec2 v_uv;
uniform sampler2D u_texA;
uniform sampler2D u_texB;
uniform float u_mix;
uniform float u_aspectA;
uniform float u_aspectB;
uniform float u_canvasAspect;
out vec4 fragColor;

vec4 sampleContain(sampler2D tex, vec2 uv, float texAspect) {
  float rel = texAspect / u_canvasAspect;
  vec2 scale;
  if (rel > 1.0) {
    scale = vec2(1.0, 1.0 / rel);
  } else {
    scale = vec2(rel, 1.0);
  }
  vec2 offset = (1.0 - scale) * 0.5;
  vec2 mapped = (uv - offset) / scale;
  if (mapped.x < 0.0 || mapped.x > 1.0 || mapped.y < 0.0 || mapped.y > 1.0) {
    return vec4(0.0);
  }
  return texture(tex, mapped);
}

void main() {
  vec4 a = sampleContain(u_texA, v_uv, u_aspectA);
  vec4 b = sampleContain(u_texB, v_uv, u_aspectB);
  fragColor = mix(a, b, u_mix);
}`;

// ---------------------------------------------------------------------------
// Shared GL state (one set per shared GL context)
// ---------------------------------------------------------------------------

let avatarGl: WebGL2RenderingContext | null = null;
let quadVao: WebGLVertexArrayObject | null = null;
let sharedVs: WebGLShader | null = null;
let baseCache: CachedProgram | null = null;
const effectCache = new Map<string, CachedProgram>();
const textureCache = new Map<string, TextureEntry>();
let preloadedTextureUrls = new Set<string>();
interface PendingCallback {
  onReady: (e: TextureEntry) => void;
  onError?: () => void;
}
const pendingLoads = new Map<string, PendingCallback[]>();
const liveInstances = new Set<CanvasInstance>();
const MAX_TEXTURE_LOAD_ATTEMPTS = 5;
// Backoff (ms) between texture load attempts, indexed by the just-failed attempt
// number minus one. A transient decode/IO hiccup usually clears within a few
// hundred ms; immediate back-to-back retries would just hit the same hiccup.
const TEXTURE_RETRY_DELAYS_MS = [120, 300, 700, 1500];

// Consumers (AvatarCanvas) that need to know when the shared context dies.
// While it is down no canvas repaints, so the display canvas keeps whatever the
// driver last left in it, which for an avatar mid-combat is nothing at all. The
// subscriber's job is to put its static <img> up until the context is back.
interface ContextStateListener {
  onLost: () => void;
  onRestored: () => void;
}
const contextStateListeners = new Set<ContextStateListener>();
let contextLost = false;

export function subscribeContextState(listener: ContextStateListener): () => void {
  contextStateListeners.add(listener);
  return () => {
    contextStateListeners.delete(listener);
  };
}

// Both broadcasts iterate a snapshot: a subscriber typically re-renders (and can
// unsubscribe) synchronously from inside its own callback.
function notifyContextLost(): void {
  if (contextLost) return;
  contextLost = true;
  for (const listener of [...contextStateListeners]) listener.onLost();
}

function notifyContextRestored(): void {
  if (!contextLost) return;
  contextLost = false;
  for (const listener of [...contextStateListeners]) listener.onRestored();
}

// ---------------------------------------------------------------------------
// GL helpers
// ---------------------------------------------------------------------------

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('WebGLRenderer shader error:', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function buildProgram(
  gl: WebGL2RenderingContext,
  vs: WebGLShader,
  fragSrc: string,
): CachedProgram | null {
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!fs) return null;

  const p = gl.createProgram();
  if (!p) {
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  // Force a_position to location 0 for a consistent attrib layout across the
  // base and every effect program, so the single shared VAO works for all.
  gl.bindAttribLocation(p, 0, 'a_position');
  gl.linkProgram(p);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error('WebGLRenderer link error:', gl.getProgramInfoLog(p));
    gl.deleteProgram(p);
    return null;
  }

  gl.useProgram(p);
  gl.uniform1i(gl.getUniformLocation(p, 'u_texA'), 0);
  gl.uniform1i(gl.getUniformLocation(p, 'u_texB'), 1);

  return {
    program: p,
    fragSrc,
    uniforms: {
      uMix: gl.getUniformLocation(p, 'u_mix'),
      uAspectA: gl.getUniformLocation(p, 'u_aspectA'),
      uAspectB: gl.getUniformLocation(p, 'u_aspectB'),
      uCanvasAspect: gl.getUniformLocation(p, 'u_canvasAspect'),
      uTime: gl.getUniformLocation(p, 'u_time'),
    },
  };
}

/**
 * Ensure the shared programs / VAO exist on `gl`. Called from every avatar's
 * setup; rebuilds (and drops the now-invalid texture cache) whenever the GL
 * context changes, i.e. on first use and after a context restore.
 */
function ensureAvatarGL(gl: WebGL2RenderingContext): boolean {
  if (avatarGl === gl && baseCache && quadVao) return true;

  avatarGl = gl;
  effectCache.clear();
  textureCache.clear();
  // Texture ownership was recorded against the cache that just went away, so it
  // has to restart with it. Otherwise acquireTexture sees a url the instance
  // already "owns", skips the refCount++ on the freshly loaded entry, and the
  // first avatar to unmount drives the shared count below zero and deletes a
  // texture every surviving avatar is still drawing with, blanking all of them.
  for (const inst of liveInstances) inst.ownedUrls.clear();
  // pendingLoads is deliberately NOT cleared. Those callbacks are the only handle
  // their waiters have: dropping them strands each one with neither an image nor
  // the error that would trigger AvatarCanvas's <img> fallback, so a pose caught
  // mid-load never arrives and never reports why. The load itself is
  // context-agnostic (it uploads against whatever avatarGl holds when it
  // completes, which by then is this context), so it is safe to let it finish.
  baseCache = null;
  quadVao = null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  if (!vs) return false;
  const base = buildProgram(gl, vs, BASE_FRAG_SRC);
  if (!base) {
    gl.deleteShader(vs);
    return false;
  }
  const vao = gl.createVertexArray();
  const buf = gl.createBuffer();
  if (!vao || !buf) {
    gl.deleteShader(vs);
    gl.deleteProgram(base.program);
    return false;
  }
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  sharedVs = vs;
  baseCache = base;
  quadVao = vao;
  for (const url of preloadedTextureUrls) getOrLoadTexture(url, () => {});
  return true;
}

// ---------------------------------------------------------------------------
// Texture management
// ---------------------------------------------------------------------------

interface AvatarTextureSource {
  image: HTMLImageElement | ImageBitmap;
  aspect: number;
  close: () => void;
}

async function loadAvatarTextureSource(url: string): Promise<AvatarTextureSource> {
  if (typeof createImageBitmap === 'function') {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Avatar texture request failed: ${response.status}`);
    // Uploading an HTMLImageElement can synchronously decode/convert its pixels
    // inside texImage2D. Decode from the encoded bytes off the main thread first.
    // ImageBitmap ignores WebGL's unpack flags, so specify premultiplication and
    // orientation here to match the existing avatar shader's texture convention.
    const image = await createImageBitmap(await response.blob(), {
      premultiplyAlpha: 'premultiply',
      imageOrientation: 'none',
    });
    return { image, aspect: image.width / image.height, close: () => image.close() };
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () =>
      resolve({ image, aspect: image.naturalWidth / image.naturalHeight, close: () => {} });
    image.onerror = () => reject(new Error('Avatar texture image failed'));
    image.src = url;
  });
}

function getOrLoadTexture(
  url: string,
  onReady: (e: TextureEntry) => void,
  onError?: () => void,
): void {
  const existing = textureCache.get(url);
  if (existing) {
    onReady(existing);
    return;
  }
  const pending = pendingLoads.get(url);
  if (pending) {
    pending.push({ onReady, onError });
    return;
  }
  pendingLoads.set(url, [{ onReady, onError }]);

  function flush(apply: (cb: PendingCallback) => void): void {
    const cbs = pendingLoads.get(url) ?? [];
    pendingLoads.delete(url);
    for (const cb of cbs) apply(cb);
  }

  function retryOrFail(attempt: number, reason: string): void {
    if (attempt < MAX_TEXTURE_LOAD_ATTEMPTS) {
      const delay = TEXTURE_RETRY_DELAYS_MS[attempt - 1] ?? 1500;
      console.warn(
        `WebGLRenderer: retrying texture load (attempt ${attempt + 1}, ${reason}) for ${url}`,
      );
      setTimeout(() => loadAttempt(attempt + 1), delay);
      return;
    }
    console.error(
      `WebGLRenderer: failed to load texture after ${attempt} attempts (${reason}): ${url}`,
    );
    flush((cb) => cb.onError?.());
  }

  function loadAttempt(attempt: number): void {
    const cached = textureCache.get(url);
    if (cached) {
      flush((cb) => cb.onReady(cached));
      return;
    }
    void loadAvatarTextureSource(url).then(
      ({ image, aspect, close }) => {
        try {
          const gl = avatarGl;
          if (!gl) {
            retryOrFail(attempt, 'no-gl-context');
            return;
          }
          const tex = gl.createTexture();
          if (!tex) {
            retryOrFail(attempt, 'createTexture-failed');
            return;
          }
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
          // pixelStorei is global state on the shared GL context. Another effect can
          // leave UNPACK_FLIP_Y set to true (e.g. SpeciesUnveilShader); since the
          // vertex shader already flips Y in UV space, an upload flip would double it
          // and render the avatar upside down. Set it explicitly rather than relying
          // on the context default.
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          // The 1024px source is rendered down to the avatar's on-screen size, which is
          // usually smaller. A plain LINEAR minification samples only one texel level and
          // undersamples fine detail (hair, ornament edges), so the sprite aliases as it
          // shrinks. Trilinear filtering over a full mip chain averages the discarded
          // detail instead, giving a clean anti-aliased downscale. WebGL2 supports
          // mipmaps for any texture size, so no power-of-two constraint applies here.
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
          const entry: TextureEntry = {
            texture: tex,
            aspect,
            refCount: 0,
          };
          textureCache.set(url, entry);
          flush((cb) => cb.onReady(entry));
          // Every requester may have unmounted while the image was loading.
          // Such a texture has no owner left to release it during disposal.
          if (
            entry.refCount === 0 &&
            !preloadedTextureUrls.has(url) &&
            textureCache.get(url) === entry
          ) {
            gl.deleteTexture(entry.texture);
            textureCache.delete(url);
          }
        } finally {
          close();
        }
      },
      () => {
        retryOrFail(attempt, 'image-error');
      },
    );
  }

  loadAttempt(1);
}

function acquireTexture(
  inst: CanvasInstance,
  url: string,
  onReady: (e: TextureEntry) => void,
  onError?: () => void,
): void {
  getOrLoadTexture(
    url,
    (entry) => {
      if (inst.disposed) return;
      if (!inst.ownedUrls.has(url)) {
        inst.ownedUrls.add(url);
        entry.refCount++;
      }
      onReady(entry);
    },
    onError,
  );
}

function releaseInstanceTextures(inst: CanvasInstance): void {
  const gl = avatarGl;
  for (const url of inst.ownedUrls) {
    const entry = textureCache.get(url);
    if (!entry) continue;
    entry.refCount--;
    if (entry.refCount <= 0 && !preloadedTextureUrls.has(url)) {
      gl?.deleteTexture(entry.texture);
      textureCache.delete(url);
    }
  }
  inst.ownedUrls.clear();
}

// ---------------------------------------------------------------------------
// Effect programs
// ---------------------------------------------------------------------------

function getEffectProgram(effectId: string): CachedProgram | null {
  const cached = effectCache.get(effectId);

  const gl = avatarGl;
  const vs = sharedVs;
  if (!gl || !vs) return null;

  const def = AVATAR_EFFECT_REGISTRY[effectId];
  if (!def) {
    console.warn(`WebGLRenderer: unknown effect "${effectId}"`);
    return null;
  }
  if (cached?.fragSrc === def.fragSrc) return cached;

  const prog = buildProgram(gl, vs, def.fragSrc);
  if (!prog) return null;
  if (cached) gl.deleteProgram(cached.program);
  effectCache.set(effectId, prog);
  return prog;
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function drawInstance(
  gl: WebGL2RenderingContext,
  inst: CanvasInstance,
  width: number,
  height: number,
  now: number,
): void {
  // Advance any in-flight cross-fade.
  if (inst.targetUrl) {
    const t = Math.min((now - inst.fadeStart) / Math.max(inst.fadeDuration, 1), 1);
    inst.mix = t * (2 - t);
    if (t >= 1) {
      inst.activeUrl = inst.targetUrl;
      inst.targetUrl = null;
      inst.mix = 0;
    }
  }

  const texA = textureCache.get(inst.activeUrl);
  const texB = inst.targetUrl ? textureCache.get(inst.targetUrl) : null;
  if (!texA && !texB) return;
  if (!baseCache) return;

  const cached = inst.effectId ? (getEffectProgram(inst.effectId) ?? baseCache) : baseCache;
  const u = cached.uniforms;

  gl.useProgram(cached.program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texA?.texture ?? texB!.texture);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, texB?.texture ?? texA!.texture);

  gl.uniform1f(u.uMix, Math.max(0, Math.min(1, inst.mix)));
  gl.uniform1f(u.uAspectA, texA?.aspect ?? texB!.aspect);
  gl.uniform1f(u.uAspectB, texB?.aspect ?? texA!.aspect);
  gl.uniform1f(u.uCanvasAspect, width / height);
  if (u.uTime !== null && inst.effectId) {
    gl.uniform1f(u.uTime, inst.presentationTime ?? (now - inst.effectStartTime) / 1000.0);
  }

  // Premultiplied textures; the shared master is already cleared for us.
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindVertexArray(quadVao);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  inst.painted = true;
  gl.bindVertexArray(null);
  // The shared renderer copies this draw to the display canvas before yielding.
  const onFirstFrame = inst.onFirstFrame;
  inst.onFirstFrame = undefined;
  onFirstFrame?.();
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Keep the current player's textures alive across avatar and screen unmounts. */
export function setPreloadedAvatarTextures(urls: string[]): void {
  const previousUrls = preloadedTextureUrls;
  preloadedTextureUrls = new Set(urls);
  for (const url of previousUrls) {
    const entry = textureCache.get(url);
    if (entry?.refCount === 0 && !preloadedTextureUrls.has(url)) {
      avatarGl?.deleteTexture(entry.texture);
      textureCache.delete(url);
    }
  }
  // A preload can precede the first avatar. Its setup will warm these textures
  // once a GL context exists, and repeat that work after context restoration.
  if (avatarGl && !avatarGl.isContextLost()) {
    for (const url of preloadedTextureUrls) getOrLoadTexture(url, () => {});
  }
}

export function registerShaderCanvas(
  displayCanvas: HTMLCanvasElement,
  initialUrl: string,
  allUrls: string[],
  onTextureError?: () => void,
  options?: { offscreen?: boolean },
  onFirstFrame?: () => void,
): CanvasRegistration | null {
  const inst: CanvasInstance = {
    displayCanvas,
    width: Math.max(displayCanvas.width, 4),
    height: Math.max(displayCanvas.height, 4),
    activeUrl: initialUrl,
    targetUrl: null,
    mix: 0,
    fadeStart: 0,
    fadeDuration: 300,
    effectId: null,
    effectStartTime: 0,
    painted: false,
    ownedUrls: new Set(),
    disposed: false,
    onTextureError,
    onFirstFrame,
  };
  displayCanvas.width = inst.width;
  displayCanvas.height = inst.height;

  let sharedRegistration: SharedGLRegistration<CanvasInstance> | null = null;

  const acquireInstanceTextures = (urls: Iterable<string>): void => {
    for (const url of new Set(urls)) {
      acquireTexture(
        inst,
        url,
        () => {
          // Loading an active/target pose makes a previously static canvas dirty.
          if (url === inst.activeUrl || url === inst.targetUrl) {
            sharedRegistration?.invalidate();
          }
        },
        () => {
          if (!inst.disposed && url === inst.activeUrl) inst.onTextureError?.();
        },
      );
    }
  };

  const effect: SharedGLEffect<CanvasInstance> = {
    key: 'avatar',
    trackVisibility: !options?.offscreen,
    vertSrc: VERT_SRC,
    fragSrc: BASE_FRAG_SRC,
    setup: (gl) => {
      if (ensureAvatarGL(gl)) notifyContextRestored();
      // Acquire the preload set plus whatever pose is currently active/target
      // (re-acquires after a context restore wiped the cache).
      const urls = [...allUrls, inst.activeUrl];
      if (inst.targetUrl) urls.push(inst.targetUrl);
      acquireInstanceTextures(urls);
      return inst;
    },
    render: (gl, _program, state, frame) => {
      drawInstance(gl, state, frame.width, frame.height, performance.now());
    },
    shouldRenderContinuously: (state) =>
      state.targetUrl !== null || (state.effectId !== null && state.presentationTime === undefined),
    canBatch: (state) => state.effectId === null,
    onLost: () => {
      inst.painted = false;
      // Everything cached against the shared context (the programs, the VAO,
      // every texture) died with it. A webglcontextrestored hands back the SAME
      // context object, so ensureAvatarGL's identity check cannot tell that a
      // rebuild is due and would keep drawing with dead texture handles, leaving
      // every avatar blank for the rest of the session. Forgetting the context
      // here is what makes the next setup take the full rebuild path.
      avatarGl = null;
      notifyContextLost();
    },
    teardown: (_gl, state) => {
      releaseInstanceTextures(state);
    },
  };

  liveInstances.add(inst);
  const registration: SharedGLRegistration<CanvasInstance> | null = registerSharedGLEffect(
    displayCanvas,
    effect,
  );
  sharedRegistration = registration;
  if (!registration) {
    liveInstances.delete(inst);
    return null;
  }

  return {
    isReady: () => inst.painted && !inst.disposed,
    setImage(url: string, fadeDurationMs: number) {
      if (inst.disposed) return;
      if (url === inst.activeUrl && !inst.targetUrl) return;
      if (url === inst.targetUrl) return;

      if (inst.targetUrl) inst.activeUrl = inst.targetUrl;

      acquireTexture(inst, url, () => {
        if (inst.disposed) return;
        inst.targetUrl = url;
        inst.fadeDuration = fadeDurationMs;
        inst.fadeStart = performance.now();
        inst.mix = 0;
        sharedRegistration?.invalidate();
      });
    },

    setEffect(effectId: string | null) {
      if (inst.disposed || effectId === inst.effectId) return;
      inst.effectId = effectId;
      inst.effectStartTime = effectId ? performance.now() : 0;
      sharedRegistration?.invalidate();
    },

    setTime(seconds: number | undefined) {
      if (inst.disposed || seconds === inst.presentationTime) return;
      inst.presentationTime = seconds;
      sharedRegistration?.invalidate();
    },

    resize(w: number, h: number) {
      if (inst.disposed || (inst.width === w && inst.height === h)) return;
      inst.width = w;
      inst.height = h;
      if (displayCanvas.width !== w || displayCanvas.height !== h) {
        displayCanvas.width = w;
        displayCanvas.height = h;
      }
      sharedRegistration?.invalidate();
    },

    dispose() {
      if (inst.disposed) return;
      inst.disposed = true;
      liveInstances.delete(inst);
      registration.dispose();
    },
  };
}
