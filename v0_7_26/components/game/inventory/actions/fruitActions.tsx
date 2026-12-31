import { recordItemUse } from '../../../../util/activityMetrics';
import { Box, Typography } from '@mui/material';
import React from 'react';
import { elementToName, techniqueElements } from '../../../../types/element';
import { removeItem } from '../../../../store/slices/inventorySlice';
import { updatePlayer } from '../../../../store/slices/playerSlice';
import { advanceTutorial } from '../../../../store/slices/tutorialSlice';
import { eatFruitOption } from '../../../../data/tutorial/tutorialIds';
import { parseTooltipLine } from '../../../tooltip/tooltipUtils';
import type { ItemActionContext, ItemActionResult } from '../itemAction';
import type { InventoryActionButton } from '../../../../types/inventoryActions';
import { t } from '../../../../util/translation';
import { AffinityFruitItem } from '../../../../types/item';
import { getFullItem } from '../../../../util/getFullItem';
import { calcAffinityFruitsNeeded } from '../../../../util/calcAffinityFruitsNeeded';
import { computeConsumeAllAffinityFruits } from '../../../../util/consumeAffinityFruits';

export const handleAffinityFruitActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, inventory, dispatch, setResult, setClicked, playSfx } = context;

  if (item.kind !== 'fruit' || item.subKind !== 'affinity') {
    return { groups: [] };
  }

  const consumeOneDisabled =
    techniqueElements.filter((e) => item.amounts[e]).filter((e) => player.affinities[e] < item.max)
      .length === 0;

  const consumeOneButton: InventoryActionButton = {
    key: 'consume-1',
    label: t('Consume 1'),
    icon: (
      <Box component="span" sx={{ fontSize: '110%' }}>
        1
      </Box>
    ),
    tooltip: t('Consume one Spirit Fruit to gain its affinities'),
    disabled: consumeOneDisabled,
    tutorialId: eatFruitOption,
    onClick: () => {
      const newPlayer = { ...player };
      newPlayer.affinities = { ...newPlayer.affinities };

      const statLines: React.ReactNode[] = [];

      for (const element of techniqueElements) {
        let amount = item.amounts[element];
        if (!amount) {
          continue;
        }

        const max = Math.max(item.max, newPlayer.affinities[element]);
        newPlayer.affinities[element] += amount;

        let lostAmount = 0;
        if (newPlayer.affinities[element] > max) {
          lostAmount = newPlayer.affinities[element] - max;
          amount -= lostAmount;
          newPlayer.affinities[element] = max;
        }

        statLines.push(
          <Typography
            sx={{
              fontSize: '150%',
            }}
          >
            {lostAmount > 0
              ? t(`${elementToName[element]}: +{amount} ({lost} Lost)`, {
                  amount,
                  lost: lostAmount,
                })
              : t(`${elementToName[element]}: +{amount}`, {
                  amount,
                })}
          </Typography>,
        );
      }

      dispatch(updatePlayer(newPlayer));
      dispatch(removeItem({ ...item, stacks: 1 }));
      recordItemUse(item);
      dispatch(advanceTutorial(eatFruitOption));
      setResult(
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {statLines}
        </Box>,
      );
      playSfx('Eat');
      setClicked(false);
    },
  };

  const buttons: InventoryActionButton[] = [consumeOneButton];

  if (item.stacks > 1) {
    // Calculate how many fruits are needed to max out all affinities
    const { needed: fruitsNeededMap } = calcAffinityFruitsNeeded([item], player.affinities);
    const fruitsToConsume = fruitsNeededMap.get(item) ?? 0;

    buttons.push({
      key: 'consume-all-type',
      label: t('Consume All of Type'),
      icon: (
        <Box component="span" sx={{ fontSize: '110%' }}>
          Σ
        </Box>
      ),
      tooltip: t('Consume this stack until affinities are maxed'),
      disabled: fruitsToConsume === 0,
      onClick: () => {
        const newPlayer = { ...player };
        newPlayer.affinities = { ...newPlayer.affinities };

        const statLines: React.ReactNode[] = [];
        for (const element of techniqueElements) {
          let amount = item.amounts[element];
          if (!amount) {
            continue;
          }
          amount *= fruitsToConsume;

          const max = Math.max(item.max, newPlayer.affinities[element]);
          newPlayer.affinities[element] += amount;

          let lostAmount = 0;
          if (newPlayer.affinities[element] > max) {
            lostAmount = newPlayer.affinities[element] - max;
            amount -= lostAmount;
            newPlayer.affinities[element] = max;
          }

          statLines.push(
            <Typography
              sx={{
                fontSize: '150%',
              }}
            >
              {lostAmount > 0
                ? t(`${elementToName[element]}: +{amount} ({lost} Lost)`, {
                    amount,
                    lost: lostAmount,
                  })
                : t(`${elementToName[element]}: +{amount}`, {
                    amount,
                  })}
            </Typography>,
          );
        }

        dispatch(updatePlayer(newPlayer));
        dispatch(removeItem({ ...item, stacks: fruitsToConsume }));
        recordItemUse(item, fruitsToConsume);
        setResult(
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {statLines}
          </Box>,
        );
        playSfx('Eat');
        setClicked(false);
      },
    });
  }

  const allAffinityFruits = inventory.items
    .map(getFullItem)
    .filter((e): e is AffinityFruitItem => e.kind === 'fruit' && e.subKind === 'affinity')
    .filter((fruit) =>
      techniqueElements
        .filter((e) => fruit.amounts[e])
        .some((e) => player.affinities[e] < fruit.max),
    )
    .sort((a, b) => a.max - b.max);

  const groups: ItemActionResult['groups'] = [
    {
      id: 'consume-type',
      title: t('Consume'),
      buttons,
    },
  ];

  if (allAffinityFruits.length > 1) {
    groups.push({
      id: 'consume-all',
      title: t('Consume All'),
      buttons: [
        {
          key: 'consume-all-fruits',
          label: t('Consume All Spirit Fruits'),
          icon: (
            <Box component="span" sx={{ fontSize: '110%' }}>
              ⛨
            </Box>
          ),
          tooltip: t('Consume every Spirit Fruit in your ring to max all affinities'),
          onClick: () => {
            const result = computeConsumeAllAffinityFruits(allAffinityFruits, player.affinities);

            const statLines: React.ReactNode[] = [];
            for (const element of techniqueElements) {
              const gain = result.gainedAffinities[element];
              if (!gain) continue;
              statLines.push(
                <Typography
                  sx={{
                    fontSize: '150%',
                  }}
                >
                  {t(`${elementToName[element]}: +{amount}`, {
                    amount: gain,
                  })}
                </Typography>,
              );
            }

            for (const { fruit, stacks } of result.fruitsToRemove) {
              dispatch(removeItem({ ...fruit, stacks }));
              recordItemUse(fruit, stacks);
            }

            dispatch(updatePlayer({ ...player, affinities: result.newAffinities }));
            setResult(
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {statLines}
              </Box>,
            );
            playSfx('Eat');
            setClicked(false);
          },
        },
      ],
    });
  }

  return { groups };
};

export const handleLifespanFruitActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, dispatch, setResult, setClicked, playSfx } = context;

  if (item.kind !== 'fruit' || item.subKind !== 'lifespan') {
    return { groups: [] };
  }

  const buttons: InventoryActionButton[] = [
    {
      key: 'consume-1',
      label: t('Consume 1'),
      icon: (
        <Box component="span" sx={{ fontSize: '110%' }}>
          1
        </Box>
      ),
      tooltip: t('Consume one Lifespan Fruit to add years to your lifespan'),
      onClick: () => {
        const newPlayer = { ...player };
        newPlayer.socialStats = { ...newPlayer.socialStats };
        newPlayer.socialStats.lifespan += item.years;

        const statLines: React.ReactNode[] = [];

        statLines.push(
          <Typography
            sx={{
              fontSize: '150%',
            }}
          >
            {parseTooltipLine(
              t('Lifespan: <num>+{years}</num> [[{years} | 1 : year | years]]', {
                years: item.years,
              }),
            )}
          </Typography>,
        );

        dispatch(updatePlayer(newPlayer));
        dispatch(removeItem({ ...item, stacks: 1 }));
        recordItemUse(item);
        setResult(
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {statLines}
          </Box>,
        );
        playSfx('Eat');
        setClicked(false);
      },
    },
  ];

  if (item.stacks > 1) {
    buttons.push({
      key: 'consume-all',
      label: t('Consume All'),
      icon: (
        <Box component="span" sx={{ fontSize: '110%' }}>
          Σ
        </Box>
      ),
      tooltip: t('Consume every Lifespan Fruit in this stack'),
      onClick: () => {
        const newPlayer = { ...player };
        newPlayer.socialStats = { ...newPlayer.socialStats };
        newPlayer.socialStats.lifespan += item.years * item.stacks;

        const statLines: React.ReactNode[] = [];

        statLines.push(
          <Typography
            sx={{
              fontSize: '150%',
            }}
          >
            {parseTooltipLine(
              t('Lifespan: <num>+{years}</num> years', { years: item.years * item.stacks }),
            )}
          </Typography>,
        );

        dispatch(updatePlayer(newPlayer));
        dispatch(removeItem(item));
        recordItemUse(item, item.stacks);
        setResult(
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {statLines}
          </Box>,
        );
        playSfx('Eat');
        setClicked(false);
      },
    });
  }

  return {
    groups: [
      {
        id: 'consume',
        title: t('Consume'),
        buttons,
      },
    ],
  };
};
