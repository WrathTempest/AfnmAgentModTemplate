import { inlineDimension } from '../../util/inlineStyles';
import React, { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import type { ItemDesc } from '../../types/item';
import { getFullItem } from '../../util/getFullItem';
import { rarityToColour } from '../../types/rarity';
import { formatNumber } from '../../util/formatNumber';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { SpiritStoneTooltip } from '../../components/tooltip/SpiritStoneTooltip';
import { useTournamentConfig } from './useTournament';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import spiritStoneIcon from '../../assets/item/treasure/spiritStone.png';
import sectFavourIcon from '../../assets/item/treasure/sectFavour.png';
import { t } from '../../util/translation';

/* ------------------------------------------------------------------------- *
 * A compact row of reward chips (a spirit-stone purse, then item icons), read
 * straight from a tournament reward tier. Shared by the entry dialog, the
 * final-standings boxes, and the fight-bar current-placement rewards, so every
 * surface draws the same prizes the payout hands over.
 * ------------------------------------------------------------------------- */

/** The bottom-right number an icon carries, drawn the way an inventory item shows its stacks. */
const CornerCount: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Typography
    sx={{
      color: 'white',
      fontSize: '70%',
      position: 'absolute',
      right: '2px',
      bottom: '0px',
      lineHeight: 1,
      textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
    }}
  >
    {children}
  </Typography>
);

/** A single icon in a rarity-tinted gold frame with a small count/amount below the corner.
 *  `rawTooltip` is for content that already renders its own GameTooltipBox (the full
 *  ItemTooltip does), which would otherwise end up double-boxed. */
const Chip: React.FC<{
  icon: string;
  border: string;
  count?: number;
  size: number;
  dim?: boolean;
  tooltip: React.ReactNode;
  rawTooltip?: boolean;
}> = ({ icon, border, count, size, dim, tooltip, rawTooltip }) => (
  <GameTooltip
    provider={() => (rawTooltip ? <>{tooltip}</> : <GameTooltipBox>{tooltip}</GameTooltipBox>)}
  >
    <Box
      sx={{
        borderRadius: '6px',
        position: 'relative',
      }}
      style={{
        width: inlineDimension(size),
        height: inlineDimension(size),
        border: `1px outset ${border}`,
        background: `radial-gradient(circle, ${border}55 0%, rgba(12,9,4,.9) 100%)`,
        opacity: dim ? 0.5 : 1,
        filter: dim ? 'grayscale(0.55)' : undefined,
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
        style={{
          backgroundImage: `url(${icon})`,
        }}
      />
      {count !== undefined && count > 1 && <CornerCount>{count}</CornerCount>}
    </Box>
  </GameTooltip>
);

/** The spirit-stone purse. The purse is realm-scaled, so the raw figure carries no sense of
 *  whether the run paid; it reads instead as a multiple of the tournament's own entry fee,
 *  overlaid on the stone the way an inventory item carries its stacks. A tournament with no fee
 *  (the story bouts) has nothing to measure against, so it shows the stones themselves. Carries
 *  the same tooltip the event reward pile uses, with the multiple spelled out. */
const MoneyChip: React.FC<{ amount: number; size: number; dim?: boolean }> = ({
  amount,
  size,
  dim,
}) => {
  const entryFee = useTournamentConfig()?.entryFee;
  const multiple = entryFee ? amount / entryFee : undefined;
  return (
    <GameTooltip provider={() => <SpiritStoneTooltip entryFeeMultiple={multiple} />}>
      <Box
        sx={{ position: 'relative' }}
        style={{
          width: inlineDimension(size),
          height: inlineDimension(size),
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
          style={{
            backgroundImage: `url(${spiritStoneIcon})`,
            opacity: dim ? 0.5 : 1,
            filter: dim ? 'grayscale(0.55)' : 'drop-shadow(0 0 4px rgba(255,210,120,.4))',
          }}
        />
        <CornerCount>
          {multiple !== undefined ? `×${formatNumber(multiple)}` : formatNumber(amount)}
        </CornerCount>
      </Box>
    </GameTooltip>
  );
};

const FavourChip: React.FC<{ amount: number; size: number; dim?: boolean }> = ({
  amount,
  size,
  dim,
}) => (
  <Chip
    icon={sectFavourIcon}
    border="rgba(116, 190, 225, .9)"
    count={amount}
    size={size}
    dim={dim}
    tooltip={
      <Typography>
        {formatNumber(amount)} {t('Sect Favour')}
      </Typography>
    }
  />
);

/** A prize item, carrying the game's full item tooltip so a reward reads exactly as it
 *  would in the inventory. The player entities are built inside the tooltip provider, which
 *  only runs on hover, so a row of chips does not pay for them up front. */
const ItemChip: React.FC<{ desc: ItemDesc; size: number; dim?: boolean }> = ({
  desc,
  size,
  dim,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const item = useMemo(() => getFullItem({ name: desc.name }), [desc.name]);
  const border = rarityToColour[item.rarity] ?? 'rgba(220,180,100,.8)';
  return (
    <Chip
      icon={item.icon}
      border={border}
      count={desc.stacks}
      size={size}
      dim={dim}
      rawTooltip
      tooltip={
        <ItemTooltip
          item={item}
          equipped={undefined}
          entity={getPlayerCombatEntity()}
          craftingEntity={getPlayerCraftingEntity()}
          player={player}
        />
      }
    />
  );
};

export const TournamentRewardIcons: React.FC<{
  money?: number;
  favour?: number;
  items: ItemDesc[];
  size?: number;
  dim?: boolean;
  /** Keep the whole haul on one line instead of wrapping it, for surfaces with the width to spare. */
  singleRow?: boolean;
}> = ({ money, favour, items, size = 32, dim, singleRow }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
    }}
    style={{
      flexWrap: singleRow ? 'nowrap' : 'wrap',
    }}
  >
    {money !== undefined && money > 0 && <MoneyChip amount={money} size={size} dim={dim} />}
    {favour !== undefined && favour > 0 && <FavourChip amount={favour} size={size} dim={dim} />}
    {items.map((desc, i) => (
      <ItemChip key={`${desc.name}-${i}`} desc={desc} size={size} dim={dim} />
    ))}
  </Box>
);
