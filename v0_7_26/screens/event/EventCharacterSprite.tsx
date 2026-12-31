import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface EventCharacterSpriteProps {
  image: string;
  active: boolean;
  scale?: number;
}

export const EventCharacterSprite = ({ image, active, scale = 1 }: EventCharacterSpriteProps) => {
  const [visible, setVisible] = useState(image);
  const layers = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (image === visible) return;

    // Keep the previous pose visible until the incoming image is ready. A skipped
    // line must never replace a newer pose when its image finishes loading.
    const next = new Image();
    next.onload = () => {
      setVisible(image);
      if (active && !reducedMotion) {
        layers.current?.animate(
          [
            { transform: 'translateY(0)', easing: 'ease-out' },
            { transform: 'translateY(-0.8vh)', offset: 0.35, easing: 'ease-in-out' },
            { transform: 'translateY(0.12vh)', offset: 0.78, easing: 'ease-out' },
            { transform: 'translateY(0)' },
          ],
          { duration: 300 },
        );
      }
    };
    next.src = image;
    return () => {
      next.onload = null;
    };
  }, [image, visible, active, reducedMotion]);

  return (
    <div style={{ transform: `scale(${scale})` }}>
      <Box
        sx={{
          width: '100vh',
          height: '100vh',
          animation: reducedMotion ? 'none' : 'breathing 7.5s infinite normal',
          transformOrigin: 'bottom center',
          '@keyframes breathing': {
            '0%, 60%, 100%': { transform: 'scale3d(1,1,1)' },
            '25%, 30%': { transform: 'scale3d(1.01,1.01,1)' },
          },
        }}
      >
        {/* Blend only the two sprites so opaque areas stay solid throughout the fade. */}
        <div ref={layers} style={{ position: 'relative', height: '100%', isolation: 'isolate' }}>
          <AnimatePresence initial={false}>
            <motion.img
              key={visible}
              src={visible}
              alt=""
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.22, ease: 'easeInOut' }}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                mixBlendMode: 'plus-lighter',
              }}
            />
          </AnimatePresence>
        </div>
      </Box>
    </div>
  );
};
