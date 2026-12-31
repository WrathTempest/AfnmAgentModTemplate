import { cssVariableStyle } from '../../util/inlineStyles';
import React, { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import Prando from 'prando';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useRewardAnimationSpeed } from '../../components/contexts/gameSettings/useRewardAnimationSpeed';
import { Item } from '../../types/item';
import { itemMap } from '../../data/items/items';
import { t } from '../../util/translation';

interface ExtractAnimationEffectProps {
  onComplete: () => void;
  resultItem: Item;
}

// "Severance" — the enchantment is drawn out of the item.
// Rings expand OUTWARD (opposite of the converging reforge animation).
// Color palette: cold silver-white. No warm tones.

const TIMING = {
  DRAW: 1.6, // rings and particles expand outward
  CUT: 0.35, // the severance moment — horizontal sweep
  SETTLE: 1.5, // result crystallises
};

export const ExtractAnimationEffect: React.FC<ExtractAnimationEffectProps> = ({
  onComplete,
  resultItem,
}) => {
  const playSfx = usePlaySfx();
  const animationSpeed = useRewardAnimationSpeed();
  const [phase, setPhase] = useState<'draw' | 'cut' | 'settle'>('draw');
  const finished = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    setTimeout(() => playSfx('Confirm'), 80 * animationSpeed);

    const t1 = setTimeout(
      () => {
        setPhase('cut');
        playSfx('BreakthroughLightning');
      },
      TIMING.DRAW * animationSpeed * 1000,
    );

    const t2 = setTimeout(
      () => {
        setPhase('settle');
        playSfx('TakeItem');
      },
      (TIMING.DRAW * animationSpeed + TIMING.CUT * animationSpeed) * 1000,
    );

    const t3 = setTimeout(
      () => {
        finish();
      },
      (TIMING.DRAW * animationSpeed +
        TIMING.CUT * animationSpeed +
        TIMING.SETTLE * animationSpeed) *
        1000,
    );

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  // Rings expand outward — opposite direction to the reforge animation
  const createExpandingRings = (): ReactNode[] => {
    const output: ReactNode[] = [];
    for (let i = 0; i < 5; i++) {
      const delay = i * 0.22;
      const thickness = 2 + (i % 2);
      output.push(
        <Box
          key={`ring-${i}`}
          style={{
            border: `${thickness}px solid rgba(210, 225, 245, 0.8)`,
            animationDelay: `${delay * animationSpeed}s`,
            animation: `afnm-extractanimationeffect-0-animation-0 ${TIMING.DRAW * animationSpeed}s ease-out forwards`,
          }}
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: 0,

            '@keyframes afnm-extractanimationeffect-0-animation-0': {
              '0%': {
                width: '60px',
                height: '60px',
                opacity: 0.9,
                borderColor: 'rgba(210, 225, 245, 0.9)',
              },
              '70%': {
                borderColor: 'rgba(180, 200, 230, 0.5)',
              },
              '100%': {
                width: '900px',
                height: '900px',
                opacity: 0,
                borderColor: 'rgba(160, 185, 220, 0.0)',
              },
            },
          }}
        />,
      );
    }
    return output;
  };

  // Particles radiate outward and fade — not gathering inward
  const createRadiatingParticles = (): ReactNode[] => {
    const output: ReactNode[] = [];
    const rnd = new Prando('sev-particles');
    const count = 45;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 360 + rnd.next(-10, 10);
      const distance = rnd.next(200, 480);
      const size = rnd.nextInt(1, 4);
      const delay = rnd.next(0, 0.6);
      const dur = rnd.next(0.9 * animationSpeed, TIMING.DRAW * animationSpeed);
      output.push(
        <Box
          key={`rp-${i}`}
          style={cssVariableStyle({
            '--afnm-extractanimationeffect-1-0': `translate(-50%, -50%) rotate(${angle}deg) translateX(0px)`,
            '--afnm-extractanimationeffect-1-1': `translate(-50%, -50%) rotate(${angle}deg) translateX(${distance}px)`,
            animation: `afnm-extractanimationeffect-1-animation-0 ${dur}s ease-out forwards`,
            animationDelay: `${delay * animationSpeed}s`,
            width: `${size}px`,
            height: `${size}px`,
          })}
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            backgroundColor: 'rgba(210, 225, 245, 0.9)',
            borderRadius: '50%',
            boxShadow: '0 0 4px rgba(210, 225, 245, 0.6)',

            '@keyframes afnm-extractanimationeffect-1-animation-0': {
              '0%': {
                transform: 'var(--afnm-extractanimationeffect-1-0)',
                opacity: 1,
              },
              '100%': {
                transform: 'var(--afnm-extractanimationeffect-1-1)',
                opacity: 0,
              },
            },
          }}
        />,
      );
    }
    return output;
  };

  // Horizontal sweep — the severance moment
  const createCutSweep = (): ReactNode => (
    <Box
      style={{
        animation: `sev_sweep ${TIMING.CUT * animationSpeed}s ease-in-out forwards`,
      }}
      sx={{
        position: 'absolute',
        width: '100%',
        height: '4px',
        left: '0',
        top: '50%',

        background:
          'linear-gradient(90deg, transparent 0%, rgba(230, 240, 255, 0.95) 30%, rgba(255,255,255,1) 50%, rgba(230, 240, 255, 0.95) 70%, transparent 100%)',

        boxShadow: '0 0 30px 12px rgba(210, 225, 245, 0.8)',

        '@keyframes sev_sweep': {
          '0%': { opacity: 0, transform: 'scaleX(0)' },
          '30%': { opacity: 1 },
          '70%': { opacity: 1 },
          '100%': { opacity: 0, transform: 'scaleX(1)' },
        },
      }}
    />
  );

  // Settling dust after the cut
  const createSettleDust = (): ReactNode[] => {
    const output: ReactNode[] = [];
    const rnd = new Prando('sev-dust');
    for (let i = 0; i < 20; i++) {
      const x = rnd.next(-250, 250);
      const yStart = rnd.next(-50, 50);
      const size = rnd.nextInt(1, 3);
      const delay = rnd.next(0, 0.3);
      output.push(
        <Box
          key={`dust-${i}`}
          style={cssVariableStyle({
            '--afnm-extractanimationeffect-3-0': `translateY(${rnd.next(30, 90)}px)`,
            animation: `afnm-extractanimationeffect-3-animation-0 ${TIMING.SETTLE * animationSpeed * 0.7}s ease-out forwards`,
            animationDelay: `${delay * animationSpeed}s`,
            width: `${size}px`,
            height: `${size}px`,
            left: `calc(50% + ${x}px)`,
            top: `calc(50% + ${yStart}px)`,
          })}
          sx={{
            position: 'absolute',
            backgroundColor: 'rgba(200, 218, 240, 0.7)',
            borderRadius: '50%',

            '@keyframes afnm-extractanimationeffect-3-animation-0': {
              '0%': { opacity: 0.8, transform: 'translateY(0px)' },
              '100%': {
                opacity: 0,
                transform: 'var(--afnm-extractanimationeffect-3-0)',
              },
            },
          }}
        />,
      );
    }
    return output;
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        width: '100vw',
        height: '100vh',
        top: 0,
        left: 0,
        zIndex: 99999,
        background: 'rgba(0, 0, 0, 0.94)',
        pointerEvents: 'auto',
        cursor: 'pointer',
      }}
      role="presentation"
      onClick={finish}
    >
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Central result item container */}
        <Box
          sx={{
            width: '280px',
            height: '280px',
            position: 'relative',
          }}
        >
          {/* Ambient glow behind the item — dims during draw, brightens on settle */}
          <Box
            style={{
              animation:
                phase === 'settle'
                  ? `sev_glowSettle ${TIMING.SETTLE * animationSpeed}s ease-out forwards`
                  : `sev_glowDraw ${TIMING.DRAW * animationSpeed}s ease-in-out infinite`,
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(190, 210, 235, 0.35)',
              borderRadius: '50%',
              filter: 'blur(40px)',

              '@keyframes sev_glowDraw': {
                '0%, 100%': { opacity: 0.35, transform: 'scale(1)' },
                '50%': { opacity: 0.55, transform: 'scale(1.2)' },
              },

              '@keyframes sev_glowSettle': {
                '0%': { opacity: 0.55, transform: 'scale(1)' },
                '40%': {
                  opacity: 0.85,
                  transform: 'scale(1.5)',
                  filter: 'blur(40px) brightness(1.6)',
                },
                '100%': {
                  opacity: 0.35,
                  transform: 'scale(1)',
                  filter: 'blur(40px) brightness(1)',
                },
              },
            }}
          />

          {/* Result item: dim during draw, revealed on settle */}
          <Box
            style={{
              animation:
                phase === 'settle'
                  ? `sev_itemReveal ${TIMING.SETTLE * animationSpeed}s ease-out forwards`
                  : `sev_itemBuild ${TIMING.DRAW * animationSpeed}s ease-out forwards`,
            }}
            sx={{
              position: 'absolute',
              width: '130px',
              height: '130px',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              overflow: 'hidden',
              background: 'rgba(0, 0, 0, 0.7)',
              border: '3px solid rgba(180, 200, 225, 0.4)',

              '@keyframes sev_itemBuild': {
                '0%': {
                  borderColor: 'rgba(180, 200, 225, 0.25)',
                  boxShadow: 'none',
                },
                '100%': {
                  borderColor: 'rgba(210, 228, 248, 0.9)',
                  boxShadow: '0 0 60px rgba(200, 220, 245, 0.7)',
                },
              },

              '@keyframes sev_itemReveal': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(1)',
                  opacity: 1,
                },
                '40%': {
                  transform: 'translate(-50%, -50%) scale(1.25)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(1)',
                  opacity: 1,
                },
              },
            }}
          >
            {itemMap[resultItem.name]?.icon && (
              <Box
                component="img"
                src={itemMap[resultItem.name].icon}
                sx={{
                  width: '80px',
                  height: '80px',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  objectFit: 'contain',
                  zIndex: 2,
                  transition: 'opacity 0.3s, filter 0.3s',
                }}
                style={{
                  opacity: phase === 'draw' ? 0.15 : 1,
                  filter:
                    phase === 'settle'
                      ? 'drop-shadow(0 0 30px rgba(210, 228, 248, 0.9)) brightness(1.4)'
                      : 'drop-shadow(0 0 8px rgba(190, 210, 235, 0.5))',
                }}
              />
            )}
          </Box>
        </Box>
      </Box>

      {phase === 'draw' && (
        <>
          {createExpandingRings()}
          {createRadiatingParticles()}
        </>
      )}

      {phase === 'cut' && createCutSweep()}

      {phase === 'settle' && createSettleDust()}

      {phase === 'settle' && (
        <Box
          style={{
            animation: `sev_text ${TIMING.SETTLE * animationSpeed * 0.75}s ease-out forwards`,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            top: '22%',
            animationDelay: `${0.2 * animationSpeed}s`,
            opacity: 0,

            '@keyframes sev_text': {
              '0%': { transform: 'translateY(-20px)', opacity: 0 },
              '100%': { transform: 'translateY(0)', opacity: 1 },
            },
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '46px',
              fontWeight: 'bold',
              color: '#d8e8f8',
              textShadow: '0 0 28px rgba(200, 220, 245, 0.7)',
            }}
          >
            {t('Extraction Complete!')}
          </Typography>
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '24px',
              color: 'rgba(190, 210, 235, 0.85)',
              mt: 1.5,
            }}
          >
            {resultItem.name}
          </Typography>
        </Box>
      )}
    </Box>
  );
};
