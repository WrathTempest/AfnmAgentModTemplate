import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';
import { Box } from '@mui/material';
import { useMemo, useRef } from 'react';
import { ItemShineGlow } from '../event/ItemShineGlow';
import { rarityToColour } from '../../types/rarity';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { vesselTrophy } from '../../data/items/trophies/vesselTrophy';
import { addItem } from '../../store/slices/inventorySlice';
import { openReward } from '../../store/slices/mysticalRegionSlice';
import { ItemDesc, MysticalKeyItem, rarities, RewardPool, RootState } from '../../types';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';
import { trophyRewardPool } from './trophyRewardPool';
import { chooseWithCombatBias } from '../../util/combatUsageBias';
import { getGemPoolScore, rollAttunementGemChoices, rollAttunementGemDrop, selectGemUsage } from '../../util/attunementGems';
import { mysticalRegionKeys } from '../../data/mysticalRegion/keys/keys';
import Prando from 'prando';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { AppDispatch } from '../../store';

import stepReward from '../../assets/screens/mysticalRegion/stepReward.png';

const mysticalRegionKeyOrder = new Map(
  mysticalRegionKeys.map((key, index): [string, number] => [key.name, index]),
);

interface OpenRewardComponentProps {
  openingReward: number | undefined;
  setOpeningReward: (reward: number | undefined) => void;
  rewardAnimSpeed: number;
  mysticalKey: MysticalKeyItem;
  rewardPools: RewardPool[];
  onRewardSelected: (item: ItemDesc, source: HTMLElement) => void;
}

export const OpenRewardComponent: React.FC<OpenRewardComponentProps> = ({
  openingReward,
  rewardAnimSpeed,
  mysticalKey,
  setOpeningReward,
  rewardPools,
  onRewardSelected,
}) => {
  const rewardSurface = useRef<HTMLDivElement>(null);
  const claimedRewardRef = useRef<number | undefined>(undefined);
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const playSfx = usePlaySfx();
  const region = useSelector((state: RootState) => state.mysticalRegion);
  const inventory = useSelector((state: RootState) => state.inventory);
  const calendar = useSelector((state: RootState) => state.calendar);
  const usage = useSelector(selectGemUsage);

  const rewardName = openingReward === undefined ? undefined : region.rewards[openingReward];

  const rewardPool =
    rewardName === vesselTrophy.name
      ? trophyRewardPool
      : rewardName
        ? rewardPools.find((e) => e.name === rewardName)
        : undefined;

  const createShakeAnimation = () => {
    const output = {};

    let peaks = [30, 60, 90, 100];

    let sign = true;
    for (let i = 0; i <= 100; i += 3) {
      let magnitude = 0;
      for (const peak of peaks) {
        const d = Math.abs(peak - i);
        if (d > 10) {
          continue;
        }

        const m = (10 - d) / 10;
        if (m > magnitude) {
          magnitude = m;
        }
      }

      output[`${i}%`] = {
        transform: `rotate3d(0,0,1,${sign ? '' : '-'}${magnitude * 0.05 * (i / 100)}turn)`,
      };

      sign = !sign;
    }

    return output;
  };

  const selectedRewards = useMemo(() => {
    if (openingReward === undefined || !rewardPool) return [];

    // Keep this chest's options stable across rerenders. The parent also uses its
    // seeded RNG for layout animation, so consuming it here during render can
    // otherwise reshuffle the choices as the UI updates.
    const selectionRng = new Prando(
      `${calendar.year}:${calendar.month}:${calendar.day}:${region.key}:${region.progressIndex}:${openingReward}`,
    );
    const random = () => selectionRng.next();
    // Older saves and core pedestals can award an unfocused cache.
    if (rewardPool.attunementPools) {
      const pools = [...rewardPool.attunementPools];
      const options: ItemDesc[] = [];
      while (options.length < 5 && pools.length) {
        const pool = chooseWithCombatBias(pools, (entry) => getGemPoolScore(entry, usage), random);
        if (!pool) break;
        pools.splice(pools.indexOf(pool), 1);
        options.push(...rollAttunementGemChoices(pool.rewards[0].item, 1, usage, random, options));
      }
      return options;
    }
    const template = rewardPool.rewards[0]?.item;
    if (rewardPool.rewards.length === 1 && template?.dropAttunements) {
      return rollAttunementGemChoices(template, 5, usage, random);
    }
    const allowedRarities = new Set(mysticalKey.rewardRarities);

    const selected: ItemDesc[] = [];
    for (let i = 0; i < 5; i++) {
      const weightedRewards: ItemDesc[] = [];
      for (const reward of rewardPool.rewards) {
        if (
          selected.includes(reward.item) ||
          (reward.item.name !== vesselTrophy.name &&
            !allowedRarities.has(getFullItem(reward.item).rarity))
        ) {
          continue;
        }
        // Check whether you have the item and assign its count if you do.
        const invItem = inventory.items.find((inv) => inv.name === reward.item.name);
        const stacks = invItem?.stacks ?? 0;

        let weight = rarities.length - rarities.indexOf(reward.rarity);
        if (stacks === 0) {
          weight = weight * 2; // This is the standard from before weight.
        } else if (stacks === 1) {
          weight = weight * 1.5; // Marginal decrease if you got one.
        }
        // Skip two because it has half the previous weight.
        else if (stacks === 3) {
          weight = weight / 1.5; // Exponentially less likely as you get more.
        } else if (stacks === 4) {
          weight = weight / 3;
        } else if (stacks === 5) {
          weight = weight / 6;
        } else {
          weight = 0.5; // Six or more, very rare chance to appear.
        }

        for (let i = 0; i < weight; i += 0.5) {
          weightedRewards.push(reward.item);
        }
      }

      if (weightedRewards.length === 0) {
        break;
      }

      selected.push(weightedRewards[selectionRng.nextInt(0, weightedRewards.length - 1)]);
    }

    while (selected.length < 3) {
      const notAddedRewards = rewardPool.rewards
        .map((e) => e.item)
        .filter((e) => !selected.includes(e));
      if (notAddedRewards.length === 0) {
        break;
      }
      selected.push(notAddedRewards[selectionRng.nextInt(0, notAddedRewards.length - 1)]);
    }

    if (selected.every((reward) => getFullItem(reward).kind === 'mystical_key')) {
      selected.sort((a, b) => {
        const aOrder = mysticalRegionKeyOrder.get(a.name) ?? Number.MAX_SAFE_INTEGER;
        const bOrder = mysticalRegionKeyOrder.get(b.name) ?? Number.MAX_SAFE_INTEGER;
        return aOrder - bOrder || a.name.localeCompare(b.name);
      });
    }

    return selected.map((item, index) => {
      if (!item.dropAttunements) return item;
      const gemRng = new Prando(
        `${calendar.year}:${calendar.month}:${calendar.day}:${region.key}:${region.progressIndex}:${openingReward}:${index}:${item.name}`,
      );
      return rollAttunementGemDrop(item, usage, () => gemRng.next());
    });
  }, [
    usage,
    calendar.day,
    calendar.month,
    calendar.year,
    inventory.items,
    mysticalKey.rewardRarities,
    openingReward,
    region.key,
    region.progressIndex,
    rewardPool,
  ]);

  if (openingReward === undefined || !rewardPool) {
    return null;
  }

  return (
    <Box
      id="openingReward"
      ref={rewardSurface}
      role="dialog"
      aria-label={t('Choose your reward')}
      aria-modal="false"
      data-controller-modal="true"
      sx={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.75)',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Box
          style={{
            animation: `rewardBulge ${2 * rewardAnimSpeed}s linear forwards`,
          }}
          sx={{
            width: '160px',
            height: '160px',
            alignSelf: 'center',
            transformOrigin: 'center bottom',

            '@keyframes rewardBulge': {
              '0%': {
                transform: 'scale3d(1,1,1)',
              },
              '30%': {
                transform: 'scale3d(1,1.02,1)',
              },
              '45%': {
                transform: 'scale3d(1,1,1)',
              },
              '60%': {
                transform: 'scale3d(1,1.04,1)',
              },
              '75%': {
                transform: 'scale3d(1,1,1)',
              },
              '90%, 99%': {
                transform: 'scale3d(1,1.1,1)',
                opacity: 1,
              },
              '100%': {
                transform: 'scale3d(1,1.1,1)',
                opacity: 0,
              },
            },
          }}
        >
          <Box
            component="img"
            src={stepReward}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              '@keyframes rewardShake': createShakeAnimation(),
            }}
            style={{
              animation: `rewardShake ${2 * rewardAnimSpeed}s linear forwards`,
            }}
          />
        </Box>
      </Box>

      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Box
          style={{
            animation: `shockwave ${3 * rewardAnimSpeed}s linear forwards`,
          }}
          sx={{
            width: '250px',
            height: '250px',
            alignSelf: 'center',
            opacity: 0,
            border: '40px solid white',
            borderRadius: '50%',
            filter: 'blur(1px)',

            '@keyframes shockwave': {
              '0%, 60%': { opacity: 0 },
              '61%': { opacity: 0.5, transform: 'scale3d(0.2,0.2,1)' },
              '66%': { opacity: 0.5, transform: 'scale3d(7,0.9,1)' },
              '75%': { opacity: 0, transform: 'scale3d(10,1,1)' },
            },
          }}
        />
      </Box>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'stretch',
          alignSelf: 'center',
          width: '100%',
          maxWidth: '720px',
          gap: 4,
          flexWrap: 'wrap',
        }}
      >
        {selectedRewards.map((e, index) => {
          const item = getFullItem(e);
          const claimReward = (source: HTMLElement) => {
            if (claimedRewardRef.current === openingReward) return;
            claimedRewardRef.current = openingReward;
            onRewardSelected(item, source);
            dispatch(addItem(item));
            setOpeningReward(undefined);
            dispatch(openReward(openingReward));
            playSfx('TakeItem');
          };
          return (
            <span key={`${e.name}:${e.stacks}:${index}`} style={{ display: 'contents' }}>
            <GameFlowBinding flow={() => choiceFlow('claim_region_reward_' + index, '', [{ id: String(index), label: t(item.displayName ?? item.name) + ' x' + item.stacks, select: () => {
              const source = rewardSurface.current;
              if (source) claimReward(source);
            } }])} />
            <GameTooltip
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
                sx={{
                  display: 'flex',
                  '@keyframes rewardappear': {
                    '0%, 60%': { opacity: 0, pointerEvents: 'none' },
                    '61%': { opacity: 0, transform: 'scale3d(0.2,0.2,1)' },
                    '75%': { opacity: 1, transform: 'none' },
                    '100%': {
                      transform: 'none',
                      pointerEvents: 'all',
                    },
                  },
                }}
                style={{
                  animation: `rewardappear ${3 * rewardAnimSpeed}s linear forwards`,
                }}
              >
                <Box
                  role="button"
                  tabIndex={0}
                  data-controller-default={index === 0 ? 'true' : undefined}
                  aria-label={t('Select {name}{stacksText}', {
                    name: t(item.displayName ?? item.name),
                    stacksText: item.stacks > 1 ? t(' x{stacks}', { stacks: item.stacks }) : '',
                  })}
                  onMouseEnter={() => {
                    playSfx('Hover');
                  }}
                  onClick={(event) => claimReward(event.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      claimReward(e.currentTarget);
                    }
                  }}
                  sx={{
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'transform 150ms',

                    '&:hover, &:focus-visible': {
                      transform: 'translateY(-4px)',
                    },
                  }}
                >
                  <ItemShineGlow
                    itemSize={112}
                    padding={55}
                    rarityColor={rarityToColour[item.rarity]}
                  />
                  <Box sx={{ position: 'relative', zIndex: 1 }}>
                    <ItemComponent item={item} equipped={false} size="112px" />
                  </Box>
                </Box>
              </Box>
            </GameTooltip>
            </span>
          );
        })}
      </Box>
    </Box>
  );
};
