import { addMetric } from '../../util/playerMetrics';
import { recordItemUse } from '../../util/activityMetrics';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { removeItem } from '../../store/slices/inventorySlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { recordAddQi } from '../../store/slices/monthSlice';
import { attemptAddQi, getMaxQi } from '../../util/getMaxQi';
import { getQiAbsorptionMultiplier } from '../../util/getQiAbsorptionMultiplier';
import { usePlaySfx } from '../audio/usePlaySfx';
import { GameDialog } from './GameDialog';
import { ItemPicker } from './ItemPicker';
import ItemComponent from './ItemComponent';
import { Item } from '../../types';
import { t } from '../../util/translation';
import { Box } from '@mui/material';
import { GameButton } from '../mui/GameButton';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { TooltipLine } from '../tooltip/TooltipLine';
import { useSelectedElixir } from '../hooks/useSelectedElixir';
import { LocalDrink } from '@mui/icons-material';
import { GameIconButton } from '../mui/GameIconButton';
import { QiBar } from './QiBar';
import { formatNumber } from '../../util/formatNumber';

export const DrinkElixirRow: React.FC<{ fallback?: React.ReactNode }> = ({ fallback }) => {
  const { live: elixir, set: setSelectedElixir } = useSelectedElixir();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const [showPicker, setShowPicker] = useState<boolean>(false);

  const [previewAction, setPreviewAction] = useState<'one' | 'max'>('one');

  if (!elixir) return fallback ?? null;

  const openPicker = () => {
    setShowPicker(true);
    playSfx('Select');
  };

  const maxQi = getMaxQi(player.realm, player.realmProgress);
  const atMax = player.qi >= maxQi;
  const qiPerElixir = elixir
    ? Math.floor(elixir.qi * getQiAbsorptionMultiplier(player, breakthrough))
    : 0;
  const qiNeeded = Math.max(0, maxQi - player.qi);
  const maxCount =
    elixir && qiPerElixir > 0 ? Math.min(elixir.stacks, Math.ceil(qiNeeded / qiPerElixir)) : 0;

  const previewGain = Math.min(
    qiNeeded,
    Math.max(0, qiPerElixir) * (previewAction === 'max' ? maxCount : elixir ? 1 : 0),
  );

  const handleDrink = (count: number) => {
    if (!elixir || atMax || qiPerElixir <= 0 || count <= 0 || count > elixir.stacks) {
      return;
    }
    playSfx('Drink');
    const newPlayer = { ...player };
    const qi = qiPerElixir * count;
    const qiChangeResult = attemptAddQi(qi, newPlayer);
    dispatch(recordAddQi(qiChangeResult.added));
    dispatch(updatePlayer(newPlayer));
    dispatch(removeItem({ ...elixir, stacks: count }));
    recordItemUse(elixir, count);
    addMetric('qiOverflowed', qiChangeResult.lost);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        minWidth: 0,
        width: '100%',
        flexShrink: 0,
        p: 0.75,
        border: '1px solid rgba(196, 165, 104, 0.2)',
        borderRadius: 1,
        background: 'rgba(0, 0, 0, 0.18)',
        '& [data-game-button]': {
          height: 36,
          minWidth: 0,
          px: 1.25,
          fontFamily: (theme) => theme.typography.fontFamily,
          fontSize: '95%',
          textTransform: 'none',
          whiteSpace: 'nowrap',
          border: '1px solid rgba(196, 165, 104, 0.4)',
          borderRadius: 0.75,
          background: 'rgba(196, 165, 104, 0.08)',
          boxShadow: 'none',
          textShadow: 'none',
          '&::before, &::after': { display: 'none' },
          '&:hover': {
            background: 'rgba(196, 165, 104, 0.17)',
            borderColor: '#c4a568',
            boxShadow: 'none',
            textShadow: 'none',
          },
          '&:focus-visible': { outline: '2px solid #c4a568', outlineOffset: 2 },
          '&:disabled': { background: 'transparent', boxShadow: 'none', textShadow: 'none' },
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {elixir
                  ? t('Click to change elixir ({qi} qi each)', {
                      qi: qiPerElixir,
                    })
                  : t('Select an elixir to drink')}
              </TooltipLine>
            </GameTooltipBox>
          )}
        >
          <Box sx={{ flexShrink: 0, display: 'flex' }}>
            {elixir ? (
              <ItemComponent
                item={elixir}
                equipped={false}
                size="36px"
                borderThickness="1px"
                onClick={openPicker}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openPicker();
                  }
                }}
              />
            ) : (
              <GameIconButton aria-label={t('Select Elixir')} onClick={openPicker}>
                <LocalDrink fontSize="small" />
              </GameIconButton>
            )}
          </Box>
        </GameTooltip>
        <GameButton
          size="small"
          disabled={maxCount <= 0}
          onMouseEnter={() => setPreviewAction('one')}
          onFocus={() => setPreviewAction('one')}
          onClick={() => handleDrink(1)}
          sx={{ flex: 1, fontSize: '95%' }}
        >
          {t('Drink')}
        </GameButton>
        <GameButton
          size="small"
          disabled={maxCount <= 0}
          onMouseEnter={() => setPreviewAction('max')}
          onFocus={() => setPreviewAction('max')}
          onMouseLeave={() => setPreviewAction('one')}
          onBlur={() => setPreviewAction('one')}
          onClick={() => handleDrink(maxCount)}
          sx={{ flex: 1, fontSize: '95%' }}
        >
          {t('Drink Until Max ({count})', { count: formatNumber(maxCount) })}
        </GameButton>
      </Box>
      <QiBar
        currentQi={player.qi}
        maxQi={maxQi}
        previewQi={player.qi + previewGain}
        transitionDuration="400ms"
        rounded={false}
        width="100%"
        height="22px"
      />
      {showPicker && (
        <GameDialog
          id="drink-elixir-picker"
          onClose={() => setShowPicker(false)}
          title={t('Select Elixir')}
          showBackdrop
        >
          <ItemPicker
            isValid={(e: Item) => e.kind === 'elixir' && e.stacks > 0}
            onClick={(item: Item) => {
              if (item.kind !== 'elixir') {
                return;
              }
              setSelectedElixir(item);
              setShowPicker(false);
              playSfx('Select');
            }}
            noValidMessage={t('You have no elixirs to drink.')}
          />
        </GameDialog>
      )}
    </Box>
  );
};
