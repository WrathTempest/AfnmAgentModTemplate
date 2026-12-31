import { DrinkElixirRow } from '../../components/game/DrinkElixirRow';
import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { QiBar } from '../../components/game/QiBar';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { formatNumber } from '../../util/formatNumber';
import { useDispatch, useSelector, useStore } from 'react-redux';
import type { RootState } from '../../store';
import { getMaxQi } from '../../util/getMaxQi';
import { planPillarExpansion } from '../../store/pillarBoardAction';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import {
  getMaxAffordablePillarExpansion,
  getPillarTilePool,
  getPillarExpansionCost,
  isPillarAtMaxSize,
} from './pillarUtils';
import { t } from '../../util/translation';
import { getPillarBonusTileCount, MAX_PILLAR_BONUS_TILES } from '../../util/pillarTileLimits';

interface PillarExpansionDialogProps {
  open: boolean;
  onClose: () => void;
}

export const PillarExpansionDialog: React.FC<PillarExpansionDialogProps> = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const store = useStore<RootState>();
  const flags = useSelector((state: RootState) => state.gameData.flags);
  const player = useSelector((state: RootState) => state.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const grid = breakthrough.pillarCreation?.grid ?? [];
  const tilePool = getPillarTilePool(breakthrough.pillarCreation, flags);

  const bonusTileCount = getPillarBonusTileCount(flags);
  const expandCost = getPillarExpansionCost(grid.length, tilePool, flags);
  const maxQi = getMaxQi(player.player.realm, player.player.realmProgress);
  const isMaxSize = isPillarAtMaxSize(grid.length, tilePool, flags);
  const canExpand = player.player.qi >= expandCost && !isMaxSize;

  const [preview, setPreview] = React.useState<'one' | 'max'>();
  if (!open) return null;

  const max = getMaxAffordablePillarExpansion(grid.length, tilePool, flags, player.player.qi);
  const one = { tiles: 1, cost: expandCost };
  const purchase = canExpand && preview ? (preview === 'one' ? one : max) : undefined;

  const renderPurchase = (mode: 'one' | 'max') => {
    const { tiles, cost } = mode === 'one' ? one : max;
    return (
      <GameButton
        disabled={!canExpand}
        onMouseEnter={() => setPreview(mode)}
        onMouseLeave={() => setPreview(undefined)}
        onFocus={() => setPreview(mode)}
        onBlur={() => setPreview(undefined)}
        onClick={() => {
          const state = store.getState();
          const pillar = state.breakthrough.pillarCreation;
          if (!pillar) return;
          const purchaseAction = planPillarExpansion(
            pillar,
            state.gameData.flags,
            state.player.player.qi,
            mode,
          );
          if (!purchaseAction) return;
          setPreview(undefined);
          dispatch(purchaseAction);
          playSfx('Confirm');
        }}
        sx={{
          flex: '1 1 180px',
          minWidth: 0,
          py: 1,
          flexDirection: 'column',
          '&&:disabled': { color: '#b7afa0' },
        }}
      >
        <Typography>
          {mode === 'one'
            ? t('Add 1 Tile')
            : tiles
              ? t('Add Max ({count})', { count: tiles })
              : t('Add Max')}
        </Typography>
        <Typography
          sx={{ fontSize: '90%', color: !canExpand && mode === 'one' ? '#ff8080' : 'inherit' }}
        >
          {tiles ? t('{cost} Qi', { cost: formatNumber(cost) }) : t('0 Tiles')}
        </Typography>
      </GameButton>
    );
  };

  const qiBar = (
    <QiBar
      currentQi={player.player.qi}
      maxQi={maxQi}
      previewQi={purchase && player.player.qi - purchase.cost}
      transitionDuration="180ms"
      rounded={false}
      width="100%"
      height="24px"
    />
  );

  return (
    <GameDialog
      id="pillar-expansion"
      onClose={onClose}
      showBackdrop
      width="sm"
      height="auto"
      title={t('Pillar Expansion')}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          pt: 5,
          pb: 3,
          color: 'pillar.parchment',
        }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', textAlign: 'center' }}>
          <Box sx={{ borderRight: '1px solid', borderColor: 'pillar.leaderLine' }}>
            <Typography>{t('Available Tiles')}</Typography>
            <Typography sx={{ fontSize: '180%', color: 'pillar.gold' }}>
              {tilePool}
              {purchase && (
                <Box component="span" sx={{ color: 'pillar.jade' }}>
                  {' '}
                  → {tilePool + purchase.tiles}
                </Box>
              )}
            </Typography>
          </Box>
          <Box>
            <Typography>{t('Grid Size')}</Typography>
            <Typography sx={{ fontSize: '180%', color: 'pillar.gold' }}>{grid.length}</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography>{t('Bonus Pillar Tiles')}</Typography>
          <Box sx={{ flex: 1, borderBottom: '1px dotted', borderColor: 'pillar.leaderLine' }} />
          <Typography sx={{ color: 'pillar.gold' }}>
            {bonusTileCount} / {MAX_PILLAR_BONUS_TILES}
          </Typography>
        </Box>
        <Box>
          <Typography sx={{ mb: 0.5 }}>{t('Qi', undefined, 'qi')}</Typography>
          {!canExpand && !isMaxSize ? <DrinkElixirRow fallback={qiBar} /> : qiBar}
        </Box>
        <Divider />
        {isMaxSize ? (
          <Typography align="center">{t('Pillar at maximum size')}</Typography>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            {renderPurchase('one')}
            {renderPurchase('max')}
          </Box>
        )}
      </Box>
    </GameDialog>
  );
};
