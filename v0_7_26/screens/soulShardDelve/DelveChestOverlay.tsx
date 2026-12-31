import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { z } from 'zod';
import { Box } from '@mui/material';
import React, { useCallback, useState } from 'react';
import { GameButton } from '../../components/mui/GameButton';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { PendingReward } from '../../types/soulShardDelve';
import { getRemnantGlowColour } from './remnantGlow';
import { getDelveScatterBounds, getDelveScatterPositions } from './delveScatterLayout';
import { shouldEnableCollectAllKeybinding, shouldShowTakeAllButton } from './delveChestCollect';
import { t } from '../../util/translation';

import stepReward from '../../assets/screens/soulShard/remnant.png';

export interface ChestEntry {
  id: number;
  reward: PendingReward;
  onCollect: () => void;
}

interface Props {
  chests: ChestEntry[];
  onCollectAll: () => void;
}

const CHEST_SIZE = 110;

export const DelveChestOverlay: React.FC<Props> = ({ chests, onCollectAll }) => {
  const [flying, setFlying] = useState(false);

  const collectAll = useCallback(() => {
    if (flying) return;
    setFlying(true);
    setTimeout(() => {
      onCollectAll();
    }, 450);
  }, [flying, onCollectAll]);

  // Arm the collect-all keybinding (Space/Enter) whenever a remnant is pending, not
  // just when the visible "Take All" button is shown. With a single remnant the
  // button is hidden so it doesn't cover the remnant, but the player should still be
  // able to press Space/Enter to collect instead of being forced to click it.
  // Register at the dive encounter's intended depth (depth+1 of the first
  // GameDialog) so the strict-priority filter blocks it cleanly when settings opens.
  useKeybinding(
    1,
    shouldEnableCollectAllKeybinding(chests.length) && !flying ? { Enter: collectAll } : undefined,
  );

  // Remnants are all the same type, so they can pile up and overlap freely. Scatter
  // them inside a fixed-size box with the Take All button centred on top; the box
  // never grows past its radius cap, so a room dropping dozens of remnants can't
  // overflow the screen the way the old flex-wrap row did.
  const positions = getDelveScatterPositions(chests.length);
  const { width, height } = getDelveScatterBounds(positions, CHEST_SIZE);

  // With a single remnant the Take All button would sit directly on top of it and
  // hide it. Instead drop the button and let the player click the remnant itself.
  const single = chests.length === 1;

  return (
    <Box
      sx={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        inset: 0,
        zIndex: 10,
        pointerEvents: 'none'
      }}>
      <GameFlowBinding flow={() => defineGameFlow(z.object({}).strict(), {
        name: 'collect_delve_rewards', description: 'Collect all pending remnants through the normal collection animation.', priority: 0,
        state: { flying, count: chests.length }, options: chests.map(chest => ({ id: chest.id, reward: chest.reward })),
        plan() {
          if (flying || !chests.length) throw new Error('Collection unavailable.');
          return { summary: { collect: chests.length }, commit: collectAll };
        },
      })} />
      <Box
        style={{
          width: `${width}px`,
          height: `${height}px`,
        }}
        sx={{
          position: "relative"
        }}
      >
        {chests.map((chest, idx) => {
          const [cx, cy] = positions[idx] ?? [0, 0];
          const color = getRemnantGlowColour(chest.reward.increasedRarity);
          const floatDuration = 5 + ((idx * 2.3) % 7);
          const floatDelay = (idx * 7.7) % 30;
          const spinDuration = 200 + ((idx * 6.7) % 20);
          const spinDelay = (idx * 31.3) % 120;
          return (
            <Box
              role="button"
              tabIndex={0}
              key={chest.id}
              onClick={single ? collectAll : undefined}
              style={{
                pointerEvents: single ? 'auto' : 'none',
                cursor: single ? 'pointer' : 'default',
                animation: flying
                  ? 'delveChestFly 0.45s ease-in forwards'
                  : `delveChestPop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) ${Math.min(idx, 12) * 0.05}s backwards`,
                left: `${width / 2 + cx}px`,
                top: `${height / 2 + cy}px`,
              }}
              sx={{
                position: "absolute",
                width: `${CHEST_SIZE}px`,
                height: `${CHEST_SIZE}px`,
                transform: 'translate(-50%, -50%)',

                '@keyframes delveChestPop': {
                  '0%': {
                    transform: 'translate(-50%, -50%) scale(0)',
                    opacity: 0,
                  },
                  '100%': {
                    transform: 'translate(-50%, -50%) scale(1)',
                    opacity: 1,
                  },
                },

                '@keyframes delveChestFly': {
                  '0%': {
                    transform: 'translate(-50%, -50%) scale(1)',
                    opacity: 1,
                  },
                  '60%': { opacity: 0.8 },
                  '100%': {
                    transform: 'translate(calc(-50% + 22vw), calc(-50% + 38vh)) scale(0.1)',
                    opacity: 0,
                  },
                }
              }}>
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  '@keyframes afnm-delvechestoverlay-3-animation-0': {
                    '0%, 100%': { transform: 'translate3d(0px, 0px, 0)' },
                    '50%': { transform: 'translate3d(0px, -3px, 0)' },
                  },
                }}
                style={{
                  animation: `afnm-delvechestoverlay-3-animation-0 ${floatDuration}s linear infinite`,
                  animationDelay: `-${floatDelay}s`,
                }}
              >
                <Box
                  component="img"
                  src={stepReward}
                  alt=""
                  style={{
                    filter: `drop-shadow(0 0 12px ${color})`,
                    animation: `afnm-delvechestoverlay-4-animation-0 ${spinDuration}s linear infinite`,
                    animationDelay: `-${spinDelay}s`,
                  }}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: 'contain',

                    '@keyframes afnm-delvechestoverlay-4-animation-0': {
                      '0%': { transform: 'rotate3d(0,0,1,0turn)' },
                      '100%': { transform: 'rotate3d(0,0,1,1turn)' },
                    }
                  }} />
              </Box>
            </Box>
          );
        })}

        {shouldShowTakeAllButton(chests.length) && (
          <Box
            sx={{
              position: "absolute",
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1,
              pointerEvents: 'auto'
            }}>
            <GameButton onClick={collectAll} disabled={flying}>
              {t('Take All')}
            </GameButton>
          </Box>
        )}
      </Box>
    </Box>
  );
};
