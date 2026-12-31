import { Box, Typography } from '@mui/material';
import { useState } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../store';
import { removeItem } from '../../../../store/slices/inventorySlice';
import { updatePlayer } from '../../../../store/slices/playerSlice';
import type { StatRedistributionPillItem } from '../../../../types/item';
import {
  baseStatNumber,
  physicalStatistics,
  physicalStatToName,
  type PhysicalStatistic,
} from '../../../../types/stat';
import { recordItemUse } from '../../../../util/activityMetrics';
import { getEffectivePhysicalStats } from '../../../../util/getEffectivePhysicalStats';
import { getLifeSpan } from '../../../../util/getLifespan';
import { getCurrentForgedStatName } from '../../../../util/getMeridianEffects';
import { findMatchingItem } from '../../../../util/itemMatching';
import { getOutOfCombatMaxHp } from '../../../../util/resetPlayerHp';
import { t } from '../../../../util/translation';
import creationMaterial from '../../../../screens/newGame/creationMaterial.svg';
import { usePlaySfx } from '../../../audio/usePlaySfx';
import { GameButton } from '../../../mui/GameButton';
import { GameDialog } from '../../GameDialog';
import { PhysicalStatPicker } from '../../PhysicalStatPicker';
import { PhysicalStatTooltip } from '../../PhysicalStatTooltip';
import { selectInventoryUsageRestricted } from '../inventoryActionState';

type Stats = Record<PhysicalStatistic, number>;
const total = (stats: Stats) => physicalStatistics.reduce((sum, stat) => sum + stats[stat], 0);

interface StatRedistributionDialogProps {
  item: StatRedistributionPillItem;
  onClose: () => void;
}

export function StatRedistributionDialog({ item, onClose }: StatRedistributionDialogProps) {
  const store = useStore<RootState>();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const restricted = useSelector(selectInventoryUsageRestricted);
  const held = useSelector((state: RootState) => findMatchingItem(item, state.inventory.items));
  const [opening] = useState(player.physicalStats);
  const [stats, setStats] = useState(opening);
  const [editing, setEditing] = useState<{ stat: PhysicalStatistic; text: string }>();

  const minima = { ...opening };
  for (const stat of physicalStatistics) minima[stat] = Math.min(baseStatNumber, opening[stat]);
  const budget = total(opening) - total(minima);
  const points = total(opening) - total(stats);
  const changed = physicalStatistics.some((stat) => stats[stat] !== opening[stat]);
  const stale = physicalStatistics.some((stat) => player.physicalStats[stat] !== opening[stat]);
  const effective = getEffectivePhysicalStats(stats, breakthrough);
  const lifespan = getLifeSpan(player, breakthrough);
  const canPay = lifespan - player.socialStats.age >= item.lifespanCost;
  const invalidInput =
    editing && (editing.text === '' || Number(editing.text) !== stats[editing.stat]);
  const canConfirm =
    changed && !invalidInput && !stale && !restricted && held && canPay && points === 0;

  const assign = (stat: PhysicalStatistic, value: number) => {
    if (!Number.isSafeInteger(value) || value < minima[stat] || value > stats[stat] + points)
      return;
    setStats({ ...stats, [stat]: value });
  };

  const confirm = () => {
    const state = store.getState();
    if (
      !canConfirm ||
      state.player.player !== player ||
      state.breakthrough !== breakthrough ||
      selectInventoryUsageRestricted(state) ||
      !findMatchingItem(item, state.inventory.items)
    )
      return;

    const updated = {
      ...player,
      physicalStats: stats,
      socialStats: {
        ...player.socialStats,
        lifespan: player.socialStats.lifespan - item.lifespanCost,
      },
    };
    updated.hp = Math.min(updated.hp, getOutOfCombatMaxHp(updated, state.characters, breakthrough));
    dispatch(updatePlayer(updated));
    dispatch(removeItem({ ...item, stacks: 1 }));
    recordItemUse(item);
    playSfx('Eat');
    onClose();
  };

  return (
    <GameDialog
      id="stat-redistribution"
      title={t(item.name)}
      onClose={onClose}
      width="md"
      height="auto"
      showBackdrop
    >
      <Typography sx={{ textAlign: 'center', mt: 2, fontSize: '110%' }}>
        {t('Lower a stat to free points. Type a value or use the buttons to reassign them.')}
      </Typography>
      <Box
        sx={{
          '--creation-gold': '#e0ba57',
          '--creation-muted': '#c4bba8',
          '--creation-material': `url("${creationMaterial}")`,
          color: '#f1dfb4',
          fontSize: '20px',
          containerType: 'inline-size',
          px: 1,
          py: 2,
          '& .MuiButton-root': { textTransform: 'none', textShadow: 'none' },
          '& .MuiButton-root::before, & .MuiButton-root::after': { display: 'none' },
          '& .MuiIconButton-root.Mui-disabled': {
            color: '#928c7c',
            borderColor: '#484a40',
            background: '#20231f',
          },
        }}
      >
        <PhysicalStatPicker
          points={points}
          budget={budget}
          resetDisabled={!changed}
          onReset={() => setStats(opening)}
          headerAction={
            <GameButton disabled={points === budget} onClick={() => setStats(minima)}>
              {t('Free All Points')}
            </GameButton>
          }
          onAdjust={(stat, change) => assign(stat, stats[stat] + change)}
          getRow={(stat) => {
            const highlighted = breakthrough.bodyForging?.forging?.forgedStats[stat];
            const name = highlighted
              ? t(getCurrentForgedStatName(breakthrough, stat, effective[stat]))
              : t(physicalStatToName[stat], {}, 'physicalStat');
            return {
              name,
              highlighted,
              value: stats[stat],
              minimum: minima[stat],
              canIncrease: points > 0,
              hint: t('Original {value} · Minimum {minimum}', {
                value: opening[stat],
                minimum: minima[stat],
              }),
              tooltip: (
                <PhysicalStatTooltip
                  stat={stat}
                  player={{ ...player, physicalStats: stats }}
                  breakthrough={breakthrough}
                />
              ),
              input: (
                <Box
                  component="input"
                  aria-label={name}
                  aria-invalid={editing?.stat === stat && invalidInput}
                  inputMode="numeric"
                  value={editing?.stat === stat ? editing.text : stats[stat]}
                  onFocus={(event) => event.currentTarget.select()}
                  onChange={(event) => {
                    const text = event.currentTarget.value;
                    if (!/^\d*$/.test(text)) return;
                    setEditing({ stat, text });
                    if (text) assign(stat, Number(text));
                  }}
                  onBlur={() => setEditing(undefined)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') event.currentTarget.blur();
                  }}
                  sx={{
                    font: 'inherit',
                    fontSize: '155%',
                    textAlign: 'center',
                    fontVariantNumeric: 'tabular-nums',
                    width: '3ch',
                    p: 0,
                    color: '#ffe7a2',
                    background: 'transparent',
                    border: 0,
                    borderBottom: '1px solid #796346',
                    '&:focus': { outline: '1px solid #d4af37' },
                    '&[aria-invalid="true"]': { color: '#ff9e8f', outlineColor: '#ff9e8f' },
                  }}
                />
              ),
            };
          }}
        />
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 0.75,
          pb: 1,
        }}
      >
        <Typography sx={{ fontSize: '100%', fontWeight: 600 }}>
          {stale || !held || restricted
            ? t('Reopen the picker from your inventory.')
            : !budget
              ? t('All stats are already at their minimum.')
              : !canPay
                ? t('You need {years} years of lifespan remaining.', { years: item.lifespanCost })
                : t('Lifespan {before} → {after} years', {
                    before: lifespan,
                    after: lifespan - item.lifespanCost,
                  })}
        </Typography>
        <GameButton disabled={!canConfirm} onClick={confirm} sx={{ fontSize: '100%' }}>
          {t('Consume for {years} years of lifespan', { years: item.lifespanCost })}
        </GameButton>
      </Box>
    </GameDialog>
  );
}
