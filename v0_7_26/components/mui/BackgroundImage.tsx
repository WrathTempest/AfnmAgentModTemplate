import { Box } from '@mui/material';
import React, { useContext, useEffect, useState, useRef } from 'react';
import { BackgroundContext } from './BackgroundContextProps';
import ScreenEffect from '../effects/ScreenEffect';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { BackgroundImageFC, MemoBackgroundImageFC } from '../../types/components';
import type { ScreenEffectType } from '../../types/ScreenEffectType';
import { BG_SCALE, BG_SIZE, BG_OFFSET, BG_MAX_DRIFT } from '../../util/backgroundConstants';

interface BackgroundImageVisualProps {
  image: string;
  screenEffect: ScreenEffectType | undefined;
}

// The last background image that was actually painted on screen, tracked at
// module scope so it survives component unmounts. When a standalone screen
// (main menu / save loader) mounts a fresh BackgroundImageVisual after a
// different tree unmounted, it seeds its crossfade "from" image with this so
// the transition from the previous screen's background is a smooth crossfade
// rather than a hard cut through black. The previous image was on screen a
// moment ago, so it is still decoded and paints instantly, covering the gap
// while the new background decodes and fades in beneath it.
let lastPaintedBackground = '';

// The actual painted background: crossfades between the previous and current
// image, applies the parallax drift, and renders the ambient screen effect.
// This is rendered once by whoever owns the persistent background (the root
// AppRouter in-game, or a standalone screen like the main menu / save loader).
const BackgroundImageVisualInner: React.FC<BackgroundImageVisualProps> = ({
  image,
  screenEffect,
}) => {
  const vfxContext = useContext(VfxContext);

  // Seed the crossfade "from" image with the last background painted anywhere
  // in the app (see lastPaintedBackground). On a fresh mount this makes the
  // very first frame crossfade from the previous screen's background instead
  // of cutting in. Falls back to the incoming image (no fade) on the very
  // first paint of the whole app, when nothing was painted yet.
  const [lastBg, setLastBg] = useState<string>(() => lastPaintedBackground || image);
  const bgRef = useRef<HTMLImageElement>(null);
  const lastBgRef = useRef<HTMLImageElement>(null);
  const wakeDrift = useRef(() => {});

  useEffect(() => {
    lastPaintedBackground = image;
    const timeout = setTimeout(() => {
      setLastBg(image);
    }, 500);
    return () => clearTimeout(timeout);
  }, [image]);

  useEffect(() => {
    if (vfxContext.accessibilityMode) return;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animationFrame = 0;
    let previousTime = 0;

    const animate = (time: number) => {
      animationFrame = 0;
      const elapsed = previousTime ? Math.min(time - previousTime, 64) : 1000 / 60;
      previousTime = time;
      const easing = 1 - Math.pow(0.98, elapsed / (1000 / 60));
      currentX += (targetX - currentX) * easing;
      currentY += (targetY - currentY) * easing;
      const moving = Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01;
      if (!moving) {
        currentX = targetX;
        currentY = targetY;
        previousTime = 0;
      }

      if (bgRef.current) {
        bgRef.current.style.transform = `translate(${currentX}px, ${currentY}px) scale(${BG_SCALE})`;
      }

      if (lastBgRef.current) {
        lastBgRef.current.style.transform = `translate(${currentX}px, ${currentY}px) scale(${BG_SCALE})`;
      }

      if (moving) animationFrame = requestAnimationFrame(animate);
    };

    const schedule = () => {
      if (!animationFrame) animationFrame = requestAnimationFrame(animate);
    };
    wakeDrift.current = schedule;

    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = -x * BG_MAX_DRIFT;
      targetY = -y * BG_MAX_DRIFT;
      schedule();
    };

    schedule();
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrame);
      wakeDrift.current = () => {};
    };
  }, [vfxContext.accessibilityMode]);

  useEffect(() => {
    // A newly mounted crossfade layer needs the settled transform too.
    wakeDrift.current();
  }, [image, lastBg]);

  if (vfxContext.accessibilityMode) {
    return null;
  }

  return (
    <>
      <Box
        ref={bgRef}
        aria-hidden="true"
        id="backgroundImage"
        component="img"
        src={image}
        style={{
          transform: `scale(${BG_SCALE})`,
        }}
        sx={{
          position: 'absolute',
          width: BG_SIZE,
          height: BG_SIZE,
          left: BG_OFFSET,
          top: BG_OFFSET,
          objectFit: 'cover',
          willChange: 'transform',
        }}
      />
      <ScreenEffect type={screenEffect} />
      {lastBg !== image && (
        <Box
          ref={lastBgRef}
          aria-hidden="true"
          id="lastBg"
          component="img"
          src={lastBg}
          style={{
            transform: `scale(${BG_SCALE})`,
          }}
          sx={{
            position: 'absolute',
            width: BG_SIZE,
            height: BG_SIZE,
            left: BG_OFFSET,
            top: BG_OFFSET,
            objectFit: 'cover',
            animation: '500ms bgFade linear forwards',
            opacity: 1,
            willChange: 'transform',

            '@keyframes bgFade': {
              '0%': {
                opacity: 1,
              },
              '100%': {
                opacity: 0,
              },
            },
          }}
        />
      )}
    </>
  );
};

export const BackgroundImageVisual = React.memo(BackgroundImageVisualInner);

// Registrar. Screens keep rendering <BackgroundImage image screenEffect /> exactly
// as before. When a persistent owner exists (setBackground in context, i.e. in-game
// under AppRouter) this paints nothing and simply hands the image + effect up so the
// root can render a single background that survives screen swaps. When there is no
// owner (standalone main menu / save loader) it paints the background itself.
const BackgroundImage: BackgroundImageFC = ({ image, screenEffect }) => {
  const backgroundContext = useContext(BackgroundContext);
  backgroundContext.currentBackground.current = image;

  const setBackground = backgroundContext.setBackground;
  useEffect(() => {
    if (image) {
      setBackground?.(image, screenEffect);
    }
  }, [image, screenEffect, setBackground]);

  if (setBackground) {
    return null;
  }

  return <BackgroundImageVisual image={image} screenEffect={screenEffect} />;
};

const MemoBackgroundImage: MemoBackgroundImageFC = React.memo(BackgroundImage);
export default MemoBackgroundImage;
