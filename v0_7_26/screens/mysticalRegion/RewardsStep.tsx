import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';
import { Typography, Box, Portal } from '@mui/material';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { FlyingItem, type FlyingItemDesc } from '../event/FlyingItem';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { vesselTrophy } from '../../data/items/trophies/vesselTrophy';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';
import { PortalComponent } from './PortalComponent';
import { trophyRewardPool } from './trophyRewardPool';
import { MysticalKeyItem, RewardPool, RootState } from '../../types';
import Prando from 'prando';

import rewardPortal from '../../assets/screens/mysticalRegion/rewardPortal.png';
import stepReward from '../../assets/screens/mysticalRegion/stepReward.png';

import { useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { OpenRewardComponent } from './OpenRewardComponent';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';

interface RewardsStepProps {
  rng: Prando;
  regionComplete: boolean;
  leave: () => void;
  rewardAnimSpeed: number;
  mysticalKey: MysticalKeyItem;
  rewardPools: RewardPool[];
}

export const RewardsStep: React.FC<RewardsStepProps> = ({
  rng,
  regionComplete,
  leave,
  rewardAnimSpeed,
  mysticalKey,
  rewardPools,
}) => {
  const playSfx = usePlaySfx();
  const region = useSelector((state: RootState) => state.mysticalRegion);

  const [openingReward, setOpeningReward] = useState<number | undefined>(undefined);
  const [flyingRewards, setFlyingRewards] = useState<FlyingItemDesc[]>([]);
  const flightId = useRef(0);

  useEffect(() => {
    setOpeningReward(undefined);
  }, []);

  useKeybinding(1.2, regionComplete ? { Escape: leave } : undefined);

  const openChest = (i: number) => {
    setOpeningReward(i);

    playSfx('SelectItem');
    setTimeout(() => {
      playSfx('RemoveItem');
    }, 500 * rewardAnimSpeed);
    setTimeout(() => {
      playSfx('SelectItem');
    }, 1000 * rewardAnimSpeed);
    setTimeout(() => {
      playSfx('SelectItem');
    }, 1500 * rewardAnimSpeed);

    for (let i = 0; i < 10; i++) {
      setTimeout(
        () => {
          playSfx('PerfectCraft');
        },
        (1500 + i * 20) * rewardAnimSpeed,
      );
    }
  };

  const output: ReactNode[] = [];
  output.push(<GameFlowBinding key="reward-flow" flow={() => openingReward === undefined ? choiceFlow('open_region_reward', '', region.rewards.flatMap((name, index) => region.openedRewards[index] ? [] : [{ id: String(index), label: name, select: () => openChest(index) }])) : undefined} />);


  if (regionComplete) {
    output.push(
      <PortalComponent
        img={rewardPortal}
        ariaLabel={t('Leave the mystical region and return')}
        onClick={() => {
          leave();
        }}
        rng={rng}
        footer={
          <Typography sx={{ color: 'white', textAlign: 'center', alignSelf: 'center' }}>
            {t('Leave')}
          </Typography>
        }
        tooltip={<TooltipLine>{t('Leave the mystical region')}</TooltipLine>}
      />,
    );
  } else {
    for (let i = 0; i < region.rewards.length; i++) {
      const rewardName = region.rewards[i];
      const reward =
        rewardName === vesselTrophy.name
          ? trophyRewardPool
          : rewardPools.find((e) => e.name === rewardName);
      const opened = region.openedRewards[i];

      if (!reward) {
        continue;
      }

      if (openingReward === i) {
        output.push(
          <Box
            sx={{
              width: '200px',
              height: '200px',
            }}
          />,
        );
      } else if (opened) {
        output.push(
          <Box
            sx={{
              position: 'relative',
              alignSelf: 'center',
              opacity: 0.3,
            }}
          >
            <Box
              sx={{
                position: 'relative',
              }}
            >
              <Box
                component="img"
                src={stepReward}
                sx={{
                  width: '200px',
                  height: '200px',
                  objectFit: 'contain',
                }}
              />
              <Box
                component="img"
                src={getFullItem(reward.rewards[0].item)?.icon}
                sx={{
                  width: '100px',
                  height: '100px',
                  position: 'absolute',
                  bottom: '50px',
                  right: 0,
                  objectFit: 'contain',
                }}
              />
            </Box>
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                left: 0,
                bottom: 25,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  background: 'rgb(20,20,20)',
                  border: '5px outset goldenrod',
                  px: 2,
                  py: 1,
                }}
              >
                <Typography
                  sx={{
                    color: 'white',
                    textAlign: 'center',
                    alignSelf: 'center',
                  }}
                >
                  {t('Reward Opened')}
                </Typography>
              </Box>
            </Box>
          </Box>,
        );
      } else {
        output.push(
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                {parseTooltipLine(
                  t('Gain a {name}', { name: t(reward.displayName ?? reward.name) }),
                )}
              </GameTooltipBox>
            )}
          >
            <Box
              role="button"
              tabIndex={0}
              aria-label={t('Open reward chest: {name}', {
                name: t(reward.displayName ?? reward.name),
              })}
              onClick={() => openChest(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setOpeningReward(i);

                  playSfx('SelectItem');
                  setTimeout(() => {
                    playSfx('RemoveItem');
                  }, 500 * rewardAnimSpeed);
                  setTimeout(() => {
                    playSfx('SelectItem');
                  }, 1000 * rewardAnimSpeed);
                  setTimeout(() => {
                    playSfx('SelectItem');
                  }, 1500 * rewardAnimSpeed);

                  for (let i = 0; i < 10; i++) {
                    setTimeout(
                      () => {
                        playSfx('PerfectCraft');
                      },
                      (1500 + i * 20) * rewardAnimSpeed,
                    );
                  }
                }
              }}
              onMouseEnter={() => {
                playSfx('Hover');
              }}
              sx={{
                alignSelf: 'center',
                position: 'relative',
                cursor: 'pointer',

                '&:hover': {
                  transform: 'scale3d(1.1, 1.1, 1)',
                },
              }}
            >
              <Box
                style={{
                  animation: `float ${rng.next(5, 12)}s linear infinite`,
                  animationDelay: `-${rng.next(0, 30)}s`,
                }}
                sx={{
                  position: 'relative',

                  '@keyframes float': {
                    '0%, 100%': {
                      transform: 'translate3d(0px, 0px, 0)',
                    },
                    '50%': {
                      transform: 'translate3d(0px, -5px, 0)',
                    },
                  },
                }}
              >
                <Box
                  component="img"
                  src={stepReward}
                  alt=""
                  sx={{
                    width: '200px',
                    height: '200px',
                    objectFit: 'contain',
                  }}
                />
                <Box
                  component="img"
                  src={getFullItem(reward.rewards[0].item)?.icon}
                  alt=""
                  sx={{
                    width: '100px',
                    height: '100px',
                    position: 'absolute',
                    bottom: '50px',
                    right: 0,
                    objectFit: 'contain',
                  }}
                />
              </Box>
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  left: 0,
                  bottom: 25,
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    background: 'rgb(20,20,20)',
                    border: '5px outset goldenrod',
                    px: 2,
                    py: 1,
                  }}
                >
                  <Typography
                    sx={{
                      color: 'white',
                      textAlign: 'center',
                      alignSelf: 'center',
                    }}
                  >
                    {parseTooltipLine(t(reward.displayName ?? reward.name))}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </GameTooltip>,
        );
      }
    }
  }

  return (
    <>
      <Box sx={{ display: 'contents' }} inert={openingReward !== undefined}>
        {output}
      </Box>
      <OpenRewardComponent
        openingReward={openingReward}
        setOpeningReward={setOpeningReward}
        rewardAnimSpeed={rewardAnimSpeed}
        mysticalKey={mysticalKey}
        rewardPools={rewardPools}
        onRewardSelected={(itemDesc, source) => {
          const bounds = source.getBoundingClientRect();
          const startX = bounds.left + bounds.width / 2;
          const startY = bounds.top + bounds.height / 2;
          // Match the event reward's inventory anchor, curve and single-item timing.
          const targetX = 60;
          const targetY = window.innerHeight - 60;
          const dx = targetX - startX;
          const dy = targetY - startY;
          const distance = Math.hypot(dx, dy) || 1;
          const r1 = Math.random();
          const r2 = Math.random();
          const amplitude = (0.08 + r1 * 0.18) * distance;
          const flight: FlyingItemDesc = {
            id: `mystical-reward-${flightId.current++}`,
            itemDesc,
            startX,
            startY,
            targetX,
            targetY,
            controlX: (startX + targetX) / 2 + (-dy / distance) * amplitude,
            controlY:
              (startY + targetY) / 2 + (dx / distance) * amplitude - distance * (0.02 + r2 * 0.06),
            duration: 220 + r1 * 80,
            rotation: 20 + r2 * 50,
          };
          setFlyingRewards((previous) => [...previous, flight]);
        }}
      />
      <Portal>
        <Box
          sx={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: (theme) => theme.zIndex.modal - 1,
          }}
        >
          {flyingRewards.map((desc) => (
            <FlyingItem
              key={desc.id}
              desc={desc}
              size={96}
              onDone={() =>
                setFlyingRewards((previous) => previous.filter((item) => item.id !== desc.id))
              }
            />
          ))}
        </Box>
      </Portal>
    </>
  );
};
