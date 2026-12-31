import { useTheme } from '@mui/material/styles';
import { cssVariableStyle, inlineDimension } from '../util/inlineStyles';
import { Box, Modal, Typography } from '@mui/material';
import { useContext, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { useRewardAnimationSpeed } from '../components/contexts/gameSettings/useRewardAnimationSpeed';
import { VfxContext } from '../components/contexts/vfx/vfxContext';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import type { RootState } from '../store';
import type { Item } from '../types/item';
import type { VaultOffering } from '../types/location';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../components/hooks/usePlayerCraftingEntities';
import { t } from '../util/translation';

interface TreasureVaultRewardRevealProps {
  offering: VaultOffering;
  items: Item[];
  onClose: () => void;
}

const gold = '#f4d48d';
export const TreasureVaultRewardReveal = ({
  offering,
  items,
  onClose,
}: TreasureVaultRewardRevealProps) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const inlineStyleTheme = useTheme();

  const player = useSelector((state: RootState) => state.player.player);
  const { quality, accessibilityMode } = useContext(VfxContext);
  const playSfx = usePlaySfx();
  const animationSpeed = useRewardAnimationSpeed();
  const playedStart = useRef(false);
  const playedFinish = useRef(false);
  const reducedMotion =
    quality === 'off' ||
    accessibilityMode ||
    (typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false));
  const [ready, setReady] = useState(reducedMotion);
  const particleCount = reducedMotion ? 0 : quality === 'low' ? 12 : quality === 'medium' ? 24 : 40;
  const single = items.length === 1;
  const revealDelay = (1850 + (items.length - 1) * 100) * animationSpeed;

  useEffect(() => {
    if (!playedStart.current) {
      playSfx('Destiny');
      playedStart.current = true;
    }

    const finish = () => {
      setReady(true);
      if (!playedFinish.current) {
        playSfx('TakeItem');
        playedFinish.current = true;
      }
    };

    if (reducedMotion) {
      finish();
      return;
    }

    const timer = window.setTimeout(finish, revealDelay);
    return () => window.clearTimeout(timer);
  }, [playSfx, reducedMotion, revealDelay]);

  return (
    <Modal open onClose={onClose} aria-labelledby="vault-reward-title" sx={{ zIndex: 1500 }}>
      <Box
        tabIndex={-1}
        onClick={onClose}
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          outline: 'none',
          color: '#fff1d3',
          background: 'rgba(5, 4, 7, .9)',
          backdropFilter: 'blur(5px)',
          '@keyframes vaultSparkFlight': {
            '0%': { opacity: 0, transform: 'translateX(280px) scale(.2)' },
            '12%': { opacity: 1 },
            '38%': { opacity: 0.8, transform: 'translateX(0) scale(.5)' },
            '46%': { opacity: 1, transform: 'translateX(0) scale(1.4)' },
            '100%': { opacity: 0, transform: 'translateX(240px) scale(0)' },
          },
          '@keyframes vaultRing': {
            '0%': { opacity: 0, transform: 'translate(-50%, -50%) scale(.25)' },
            '20%': { opacity: 0.8 },
            '100%': { opacity: 0, transform: 'translate(-50%, -50%) scale(4)' },
          },
          '@keyframes vaultFlash': {
            '0%, 35%': { opacity: 0, transform: 'translate(-50%, -50%) scale(.3)' },
            '55%': { opacity: 0.95, transform: 'translate(-50%, -50%) scale(1)' },
            '100%': { opacity: 0, transform: 'translate(-50%, -50%) scale(2.8)' },
          },
          '@keyframes vaultItemRise': {
            '0%': { opacity: 0, transform: 'translateY(45px) scale(.65)', filter: 'brightness(2)' },
            '65%': {
              opacity: 1,
              transform: 'translateY(-12px) scale(1.07)',
              filter: 'brightness(1.4)',
            },
            '100%': { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'brightness(1)' },
          },
          '@keyframes vaultHalo': {
            '0%': { opacity: 0.3, transform: 'translate(-50%, -50%) scale(.65)' },
            '50%': { opacity: 0.85, transform: 'translate(-50%, -50%) scale(1.1)' },
            '100%': { opacity: 0.3, transform: 'translate(-50%, -50%) scale(.65)' },
          },
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(circle at 50% 50%, #b8873b32 0%, #4b341c18 22%, transparent 55%)',
          }}
        />
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: 'min(50vw, 600px)',
            aspectRatio: '1',
            borderRadius: '50%',
            pointerEvents: 'none',
            background: 'radial-gradient(circle, #ffe8aa44 0%, #d9a23a18 36%, transparent 68%)',
            filter: 'blur(28px)',
            transform: 'translate(-50%, -50%)',
          }}
          style={{
            animation: reducedMotion
              ? undefined
              : `vaultHalo ${3.2 * animationSpeed}s ease-in-out infinite`,
          }}
        />

        {particleCount > 0 && (
          <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {Array.from({ length: particleCount }, (_, index) => {
              const angle = (index * 360) / particleCount;
              return (
                <Box
                  key={index}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                  }}
                  style={{
                    transform: `rotate(${angle}deg) scale(${0.7 + (index % 4) * 0.14})`,
                  }}
                >
                  <Box
                    sx={{
                      borderRadius: '50%',
                      boxShadow: '0 0 12px 3px #f8c767aa',
                    }}
                    style={{
                      width: inlineDimension(index % 5 === 0 ? 7 : 4),
                      height: inlineDimension(index % 5 === 0 ? 7 : 4),
                      background: index % 3 === 0 ? '#fff7d5' : gold,
                      animation: `vaultSparkFlight ${1.75 * animationSpeed}s ease-in-out ${(index % 6) * 0.035 * animationSpeed}s both`,
                    }}
                  />
                </Box>
              );
            })}
            {[0, 1, 2].map((index) => (
              <Box
                key={`ring-${index}`}
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: 150,
                  height: 150,
                  border: '2px solid #ffe3a0aa',
                  borderRadius: '50%',
                  boxShadow: '0 0 18px #edb95899, inset 0 0 16px #edb95866',
                }}
                style={{
                  animation: `vaultRing ${1.2 * animationSpeed}s ease-out ${(0.7 + index * 0.16) * animationSpeed}s both`,
                }}
              />
            ))}
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: 280,
                height: 280,
                borderRadius: '50%',
                background: 'radial-gradient(circle, #fffbe9 0%, #ffe5a5aa 28%, transparent 70%)',
                filter: 'blur(9px)',
                animation: `vaultFlash ${1.45 * animationSpeed}s ease-out both`,
              }}
            />
          </Box>
        )}

        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            maxHeight: '100%',
            px: 4,
            py: 5,
          }}
        >
          <Typography
            id="vault-reward-title"
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '175%',
              letterSpacing: 3,
              color: '#fff0c9',
              textShadow: '0 0 18px #d6a350, 0 3px 6px #000',
              textAlign: 'center',
            }}
          >
            {t('Treasure Claimed')}
          </Typography>
          {!single && (
            <Typography
              sx={{
                mt: 1,
                fontSize: '125%',
                textAlign: 'center',
              }}
              style={{
                color: gold,
              }}
            >
              {t(offering.displayName)}
            </Typography>
          )}

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              maxWidth: 1120,
              overflow: 'visible',
              my: 3,
              p: 3,
            }}
            style={{
              gap: inlineStyleTheme.spacing(single ? 0 : 3),
            }}
          >
            {items.map((item, index) => (
              <GameTooltip
                key={`${item.name}-${index}`}
                disabled={!ready}
                provider={() => (
                  <ItemTooltip
                    item={item}
                    equipped={undefined}
                    entity={getPlayerCombatEntity()}
                    craftingEntity={getPlayerCraftingEntity()}
                    player={player}
                  />
                )}
              >
                <Box
                  tabIndex={ready ? 0 : -1}
                  role="img"
                  aria-label={t(item.displayName ?? item.name)}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    outline: 'none',
                    '&:hover .vault-reward-image, &:focus-visible .vault-reward-image': {
                      transform: 'scale(1.1)',
                      filter: 'drop-shadow(0 12px 15px #000c) drop-shadow(0 0 28px #f6d084)',
                    },
                    '&:focus-visible': {
                      outline: 'var(--afnm-treasurevaultrewardreveal-15-0)',
                      outlineOffset: 4,
                    },
                  }}
                  style={cssVariableStyle({
                    '--afnm-treasurevaultrewardreveal-15-0': `2px solid ${gold}`,
                    width: inlineDimension(single ? 320 : 155),
                    cursor: ready ? 'pointer' : 'default',
                    animation: reducedMotion
                      ? undefined
                      : `vaultItemRise ${0.85 * animationSpeed}s cubic-bezier(.2,.8,.2,1) ${(0.82 + index * 0.1) * animationSpeed}s both`,
                  })}
                >
                  <Box
                    className="vault-reward-image"
                    component="img"
                    src={item.icon}
                    alt=""
                    sx={{
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 12px 15px #000c) drop-shadow(0 0 18px #ffd477aa)',
                      transition: 'transform .25s ease, filter .25s ease',
                    }}
                    style={{
                      width: inlineDimension(single ? 280 : 145),
                      height: inlineDimension(single ? 280 : 145),
                    }}
                  />
                  <Typography
                    sx={{
                      mt: 1,
                      maxWidth: '100%',
                      fontFamily: 'fancyFont',
                      lineHeight: 1.2,
                      color: '#ffe8b6',
                      textAlign: 'center',
                      textShadow: '0 2px 4px #000, 0 0 12px #dba65488',
                    }}
                    style={{
                      fontSize: single ? '150%' : '110%',
                    }}
                  >
                    {t(item.displayName ?? item.name)}
                  </Typography>
                </Box>
              </GameTooltip>
            ))}
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};
