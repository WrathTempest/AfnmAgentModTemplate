import { DrinkElixirRow } from './DrinkElixirRow';
import React from 'react';
import { GameDialog } from './GameDialog';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { getFullItem } from '../../util/getFullItem';
import ItemComponent from './ItemComponent';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { GameTooltip } from '../tooltip/GameTooltip';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import { GameButton } from '../mui/GameButton';
import { getMaxQiDroplets } from '../../util/getMaxQiDroplets';
import { usePlaySfx } from '../audio/usePlaySfx';
import { formatNumber } from '../../util/formatNumber';
import {
  canCondense,
  doCondense,
  doCondenseAll,
  getCondensationCost,
  getMaxCondensation,
} from '../../util/condensationUtils';
import { t } from '../../util/translation';

interface CondensationComponentProps {
  onClose: () => void;
}

export const CondensationComponent: React.FC<CondensationComponentProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const artDef = breakthrough.qiCondensation?.art;
  const art = artDef ? getFullItem(artDef) : undefined;
  const player = useSelector((state: RootState) => state.player.player);

  if (art?.kind !== 'condensation_art') {
    return null;
  }

  const { qi: qiCost } = getCondensationCost(player, breakthrough);

  const maxDroplets = getMaxQiDroplets(player, breakthrough);
  const producedDroplets = 1;

  const condenseEnabled = canCondense(player, breakthrough);
  const maxCondensation = getMaxCondensation(player, breakthrough);

  return (
    <>
      <GameDialog
        id="condensation"
        showBackdrop
        onClose={props.onClose}
        width="sm"
        height="50vh"
        removePad
        title={t('Condensation')}
      >
        <Box
          sx={{
            display: 'flex',
            flexGrow: 1,
            flexDirection: 'column',
            p: 3,
            mt: 2,
            overflowY: 'auto',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              ml: 5,
            }}
          >
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={art}
                  equipped={undefined}
                  entity={getPlayerCombatEntity()}
                  craftingEntity={getPlayerCraftingEntity()}
                  player={player}
                />
              )}
            >
              <Box>
                <ItemComponent item={art} equipped={false} />
              </Box>
            </GameTooltip>
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
                alignSelf: 'center',
                ml: 3,
                whiteSpace: 'nowrap',
              }}
            >
              {t(art.name)}
            </Typography>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '150%',
              mt: 2,
            }}
          >
            {t('Cost')}:{' '}
            <span
              style={{
                color: 'gold',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {formatNumber(qiCost)}
            </span>{' '}
            {t('Qi', undefined, 'qi')} (
            <span
              style={{
                color: 'gold',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {formatNumber(player.qi)}
            </span>{' '}
            {t('held')})
          </Typography>
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '150%',
              mt: 2,
            }}
          >
            {t('Produces')}:{' '}
            <span
              style={{
                color: 'gold',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {producedDroplets}
            </span>{' '}
            {producedDroplets > 1 ? t('Qi Droplets', {}, 'stat') : t('Qi Droplet')}
          </Typography>
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '150%',
              mt: 2,
            }}
          >
            {t('Droplet Capacity')}:{' '}
            <span
              style={{
                color: 'gold',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {Math.min(player.qiDroplets ?? 0, maxDroplets)}
            </span>
            /
            <span
              style={{
                color: 'gold',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {maxDroplets}
            </span>
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          {player.qi < qiCost && <DrinkElixirRow />}

          <Box sx={{ display: 'flex', gap: 2, mt: 2, mx: 5 }}>
            <GameButton
              onClick={() => {
                doCondenseAll(player, breakthrough, dispatch);

                playSfx('Confirm');
              }}
              sx={{ flex: 1, minWidth: 0 }}
              disabled={maxCondensation.droplets === 0}
            >
              <Typography>{t('Condense All')}</Typography>
            </GameButton>

            <GameButton
              onClick={() => {
                doCondense(player, breakthrough, dispatch);

                playSfx('Confirm');
              }}
              sx={{ flex: 1, minWidth: 0 }}
              disabled={!condenseEnabled}
            >
              <Typography>{t('Condense')}</Typography>
            </GameButton>
          </Box>
        </Box>
      </GameDialog>
    </>
  );
};
