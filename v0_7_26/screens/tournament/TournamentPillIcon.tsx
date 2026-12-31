import { inlineDimension } from '../../util/inlineStyles';
import React from 'react';
import { Avatar, Badge, Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { CraftingBuffTooltip } from '../../components/tooltip/CraftingBuffTooltip';
import {
  defaultRecipeStats,
  defaultProgressState,
} from '../../components/tooltip/defaultCraftingState';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { t } from '../../util/translation';
import type { TournamentPillId } from '../../types/tournament';
import {
  TOURNAMENT_PILLS,
  buildTournamentCraftPillBuff,
  buildTournamentPillBuff,
  pillEffectLine,
} from '../../data/tournament/tournamentPills';

interface TournamentPillIconProps {
  pill: TournamentPillId;
  /** Stacks already held, shown on the badge. Zero renders the pill as untaken. */
  stacks: number;
  /** Number key for selecting this pill from the between-rounds tray. */
  shortcutNumber?: number;
  size?: number;
  /** Percentage shown on the badge instead of a stack count (the recovery pill's health). */
  badgeText?: string;
}

/**
 * One pill on the tray.
 *
 * Every pill is drawn the same way, whichever kind it is: its own bottle on the same gold
 * rimmed avatar, with the stacks held on the badge. A combat pill used to go through BuffIcon,
 * which paints the buff's colour behind it as a filled disc, so the fighting half of the tray
 * sat on coloured circles while the crafting half sat on the bottles themselves.
 *
 * The recovery pill is spent rather than stacked, so it shows the health it would restore you
 * to instead of a stack count.
 */
export const TournamentPillIcon: React.FC<TournamentPillIconProps> = ({
  pill,
  stacks,
  shortcutNumber,
  size = 72,
  badgeText,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const meta = TOURNAMENT_PILLS[pill];

  const combatEntity = getPlayerCombatEntity();
  const craftingEntity = getPlayerCraftingEntity();

  const badge = badgeText ?? (meta.effect.kind === 'recover' ? undefined : String(stacks));

  return (
    <GameTooltip
      provider={() => (
        <>
          {meta.effect.kind === 'craft' ? (
            <CraftingBuffTooltip
              buff={buildTournamentCraftPillBuff(pill, Math.max(1, stacks))}
              entity={craftingEntity}
              recipe={defaultRecipeStats}
              progressState={defaultProgressState}
            />
          ) : meta.effect.kind === 'combat' ? (
            <BuffTooltip
              buff={buildTournamentPillBuff(pill, Math.max(1, stacks))}
              entity={combatEntity}
            />
          ) : (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '130%',
                  fontFamily: 'fancyFont',
                  color: '#f3e3b8',
                }}
              >
                {t(meta.name)}
              </Typography>
              <Typography
                sx={{
                  fontSize: '110%',
                }}
              >
                {pillEffectLine(pill)}
              </Typography>
            </GameTooltipBox>
          )}
          {shortcutNumber !== undefined && (
            <GameTooltipBox isAux>
              <TooltipLine>
                {t('Press {key} to select this pill', {
                  key: String(shortcutNumber),
                })}
              </TooltipLine>
            </GameTooltipBox>
          )}
        </>
      )}
    >
      <Badge
        overlap="circular"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        badgeContent={
          badge === undefined ? undefined : (
            <Box
              sx={{
                background: 'black',
                color: 'white',
                borderRadius: '999px',
                px: 0.5,
                minWidth: '20px',
                height: '18px',
                border: '1px outset gold',
                fontFamily: 'fancyFont',
                fontSize: '78%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {badge}
            </Box>
          )
        }
      >
        <Avatar
          src={meta.icon}
          sx={{
            border: '1px outset gold',
            background: 'rgb(50,50,50)',
          }}
          style={{
            width: inlineDimension(size),
            height: inlineDimension(size),
          }}
        />
      </Badge>
    </GameTooltip>
  );
};
