/**
 * Central gate for all WebGL usage.
 *
 * When the player selects the 'off' VFX quality (minimal mode) no WebGL
 * context is handed out anywhere in the app. Every call site already guards
 * `if (!gl) return;`, so returning null here disables WebGL across all screens
 * while leaving each component's static / no-op fallback intact.
 *
 * The flag is kept in sync by VfxContextProvider.
 */

let webglEnabled = true;

export const setWebGLEnabled = (enabled: boolean): void => {
  webglEnabled = enabled;
};

export const isWebGLEnabled = (): boolean => webglEnabled;

type AnyGL = WebGLRenderingContext | WebGL2RenderingContext;

/**
 * Drop-in replacement for `canvas.getContext('webgl' | 'webgl2', options)` that
 * returns null when minimal mode is active, so no WebGL context is ever created.
 */
export function acquireGLContext(
  canvas: HTMLCanvasElement,
  contextId: 'webgl',
  options?: WebGLContextAttributes,
): WebGLRenderingContext | null;
export function acquireGLContext(
  canvas: HTMLCanvasElement,
  contextId: 'webgl2',
  options?: WebGLContextAttributes,
): WebGL2RenderingContext | null;
export function acquireGLContext(
  canvas: HTMLCanvasElement,
  contextId: 'webgl' | 'webgl2',
  options?: WebGLContextAttributes,
): WebGLRenderingContext | WebGL2RenderingContext | null {
  if (!webglEnabled) {
    return null;
  }
  return contextId === 'webgl2'
    ? canvas.getContext('webgl2', options)
    : canvas.getContext('webgl', options);
}

/**
 * Explicitly release a WebGL context so it stops holding GPU memory and counting
 * against the browser's per-page context limit immediately, rather than lingering
 * on a detached canvas until garbage collection.
 *
 * Short-lived per-component contexts (burst/glow effects) that are never released
 * accumulate across a session; once the browser's per-page cap (~16 in Chromium)
 * is reached it force-loses the OLDEST live context, which tends to be a
 * long-lived shared renderer. Call this in the cleanup of any component that
 * acquired its own context.
 */
export function releaseGLContext(gl: AnyGL | null | undefined): void {
  if (!gl) return;
  // Hide the canvas before losing the context. loseContext() fires synchronously
  // and clears the canvas surface; if the element is still in the DOM (e.g. fixed
  // full-screen overlays like LootBurst), that cleared surface is briefly visible
  // as a white flash before React finishes unmounting.
  const canvas = gl.canvas;
  if (canvas instanceof HTMLCanvasElement) {
    canvas.style.display = 'none';
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext();
}
