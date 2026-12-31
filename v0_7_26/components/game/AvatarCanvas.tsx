import React, { useEffect, useRef, useState } from 'react';
import { CanvasRegistration, registerShaderCanvas, subscribeContextState } from './WebGLRenderer';
import { shouldResizeCanvas } from './canvasResize';

/**
 * AvatarCanvas: WebGL shader-based crossfade between character pose textures,
 * with optional pluggable visual effects.
 *
 * Rendering is delegated to the singleton WebGLAvatarRenderer, which shares one
 * WebGL context across all avatar instances. Each frame the renderer blits each
 * avatar's rendered output to this component's 2D display canvas.
 */

// Render the avatar into a backing store sized to exactly 2x its on-screen device
// pixels, then let the browser downscale the canvas element to its displayed size.
// A 2x downscale is the one ratio the browser's canvas scaler resolves cleanly: it
// collapses to a 2x2 box average, so every source pixel contributes and nothing is
// skipped. That gives supersampled anti-aliasing (2x SSAA) which is crisp AND stable
// under the breathing animation, unlike a larger fixed backing (a ~3x downscale the
// bilinear scaler undersamples, so it aliases and shimmers as it moves) or an exactly
// on-screen-sized buffer (which pushes the quality scaling back into the shader).
//
// AVATAR_MAX_BACKING bounds memory/fill on very large avatars; past it the effective
// supersample ratio drops below 2x, which only softens slightly and never aliases.
const AVATAR_SUPERSAMPLE = 2;
const AVATAR_MAX_BACKING = 2048;

function avatarBackingStore(displayWidth: number, displayHeight: number): { w: number; h: number } {
  const dpr = window.devicePixelRatio || 1;
  const dw = Math.max(displayWidth, 1) * dpr * AVATAR_SUPERSAMPLE;
  const dh = Math.max(displayHeight, 1) * dpr * AVATAR_SUPERSAMPLE;
  // Scale both axes by one factor so a capped longest axis keeps the aspect ratio.
  const longest = Math.max(dw, dh);
  const scale = longest > AVATAR_MAX_BACKING ? AVATAR_MAX_BACKING / longest : 1;
  return {
    w: Math.max(1, Math.round(dw * scale)),
    h: Math.max(1, Math.round(dh * scale)),
  };
}

interface AvatarCanvasProps {
  currentImage: string;
  allImages: string[];
  fadeDurationMs: number;
  /** Visual shader effect to apply to the avatar. Pass null/undefined for none. */
  effect?: string | null;
  /** Extra CSS to merge onto the canvas element (e.g. positioning offsets). */
  canvasStyle?: React.CSSProperties;
  /** When true, skip WebGL entirely and render a plain static image (vfx quality 'off'). */
  staticImage?: boolean;
  /** Keep the artwork visible while its texture and shader prepare their first frame. */
  showImageUntilReady?: boolean;
}

export const AvatarCanvas: React.FC<AvatarCanvasProps> = ({
  currentImage,
  allImages,
  fadeDurationMs,
  effect,
  canvasStyle,
  staticImage,
  showImageUntilReady = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const regRef = useRef<CanvasRegistration | null>(null);
  const currentImageRef = useRef(currentImage);
  currentImageRef.current = currentImage;
  const [glFailed, setGlFailed] = useState(false);
  const [glLost, setGlLost] = useState(false);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const glLostRef = useRef(false);

  // While the shared WebGL context is lost (e.g. the browser reclaimed it under
  // memory or context-count pressure) the canvas stops repainting and would show
  // nothing. Fall back to a static image until the context is restored, at which
  // point the renderer re-acquires this instance's textures and the canvas resumes.
  useEffect(() => {
    if (staticImage) return;
    return subscribeContextState({
      onLost: () => {
        glLostRef.current = true;
        setGlLost(true);
      },
      onRestored: () => {
        glLostRef.current = false;
        setGlLost(false);
      },
    });
  }, [staticImage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    setFirstFrameReady(false);
    if (!canvas || staticImage) return;

    // getBoundingClientRect reports the visual box after every ancestor transform,
    // i.e. the true on-screen size the compositor samples the canvas at. Fall back
    // to 512 when the box has no laid-out size yet (mount before layout); the
    // ResizeObserver corrects it once the box measures.
    const rect = canvas.getBoundingClientRect();
    const { w, h } = avatarBackingStore(rect.width || 512, rect.height || 512);
    canvas.width = w;
    canvas.height = h;

    const reg = registerShaderCanvas(
      canvas,
      currentImageRef.current,
      allImages,
      () => {
        // The active pose's texture could not be loaded after all retries. Drop the
        // WebGL instance and render a plain <img> so the avatar is never left blank.
        console.error(
          'AvatarCanvas: texture failed to load in WebGL, falling back to static image',
        );
        regRef.current?.dispose();
        regRef.current = null;
        setGlFailed(true);
      },
      undefined,
      () => setFirstFrameReady(true),
    );
    if (!reg) {
      console.error('WebGL init failed, cannot render avatar effects');
      setGlFailed(true);
      return;
    }
    regRef.current = reg;

    const observer = new ResizeObserver(() => {
      // entry.contentRect is the untransformed layout box; read getBoundingClientRect
      // to recover the true displayed size (ancestor scale included). The observer
      // fires on layout changes (window/mobile-layout resize), not on the breathing
      // transform, so this never churns per frame.
      const r = canvas.getBoundingClientRect();
      const { w: pw, h: ph } = avatarBackingStore(r.width || 512, r.height || 512);
      // Reassigning canvas.width/height clears the canvas even when the value is
      // unchanged; only do so on a genuine size change, otherwise the observer's
      // initial callback can wipe an already-rendered frame that resize() then
      // refuses to repaint (dims unchanged), leaving the avatar blank.
      if (shouldResizeCanvas(canvas.width, canvas.height, pw, ph) && !glLostRef.current) {
        canvas.width = pw;
        canvas.height = ph;
        regRef.current?.resize(pw, ph);
      }
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      regRef.current?.dispose();
      regRef.current = null;
    };
  }, [staticImage]);

  useEffect(() => {
    regRef.current?.setImage(currentImage, fadeDurationMs);
  }, [currentImage, fadeDurationMs]);

  useEffect(() => {
    regRef.current?.setEffect(effect ?? null);
  }, [effect]);

  return (
    <>
      {!glFailed && !staticImage && (
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '10px',
            imageRendering: 'smooth',
            ...canvasStyle,
          }}
        />
      )}
      {(glFailed || staticImage || glLost || showImageUntilReady) && (
        <img
          src={currentImage}
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            borderRadius: '10px',
            imageRendering: 'smooth',
            ...canvasStyle,
            visibility:
              glFailed || staticImage || glLost || !firstFrameReady ? 'visible' : 'hidden',
          }}
        />
      )}
    </>
  );
};
