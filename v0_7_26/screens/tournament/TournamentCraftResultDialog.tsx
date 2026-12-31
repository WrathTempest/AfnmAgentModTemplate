import { cssVariableStyle } from '../../util/inlineStyles';
import { useTheme } from '@mui/material/styles';
import React, { useRef, useState } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { BarChart, List } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { AnimatedStars } from '../../components/tooltip/AnimatedStars';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { finishCrafting } from '../../store/slices/crafting/craftingSlice';
import { markCraftRoundResolved } from '../../store/slices/tournamentSlice';
import { harmonyConfigs } from '../../harmony';
import { t } from '../../util/translation';
import { starsMade, starsToBeat } from '../../data/tournament/tournamentCraftRound';
import { pillStacksFromQuality } from '../../data/tournament/tournamentPills';
import { entrant } from '../../data/tournament/tournamentEntrants';
import { StarRow } from './StarRow';
import { StarSentence } from './StarSentence';
import { TournamentPillIcon } from './TournamentPillIcon';
import { useTournamentConfig, useTournamentEntrants } from './useTournament';
import { futureRoundKinds, roundCountOf } from '../../data/tournament/tournamentRoundKinds';
import { availablePills } from '../../data/tournament/tournamentPills';
import { CraftCompleteStatsDialog } from '../crafting/CraftCompleteStatsDialog';
import ItemComponent from '../../components/game/ItemComponent';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { addItem } from '../../store/slices/inventorySlice';
import { getFullItem } from '../../util/getFullItem';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';


interface TournamentCraftResultDialogProps {
  onShowCraftingLog?: () => void;
}

/** Height of the player's own stars, the largest thing on the dialog. */
const STAR_PX = 44;
/** Height of the pill standing in the line that says what was won. */
const PILL_PX = 44;

/**
 * The judges' call on the player's own craft.
 *
 * A contest craft never enters the inventory, so none of the ordinary completion bookkeeping
 * applies: what matters is the quality it came out at and whether that beat what the opponent
 * already put up. The pill comes off the same fire, so its strength is read off the same
 * quality, which is why a player who has already won keeps working.
 *
 * Closing this hands the bracket back, exactly as walking off the platform does after a bout.
 */
export const TournamentCraftResultDialog: React.FC<TournamentCraftResultDialogProps> = ({
  onShowCraftingLog,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const dynamicStyleTheme = useTheme();

  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const crafting = useSelector((state: RootState) => state.crafting);
  const tournament = useSelector((state: RootState) => state.tournament);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const challenge = tournament.craftChallenge;
  const entrants = useTournamentEntrants();
  const config = useTournamentConfig();
  const exitedRef = useRef(false);

  // The tournament craft runs on the same CraftingScreen as a normal craft, so the crafting
  // slice already holds recipe, stats, entity and progress by the time this dialog opens.
  // Mirroring the regular craft-complete dialog's top-right buttons (Stats + Log) keeps the
  // player from losing access to them just because the result is contested.
  const [showStats, setShowStats] = useState<boolean>(false);

  if (!challenge || !crafting.craftResult) return null;

  const opponent = entrant(entrants, challenge.opponentKey);
  // A real entrant's name is already the name it should be shown as. Pushing it through t()
  // looks it up as a translation key and misses on every one of them.
  const opponentName = opponent?.displayName ?? opponent?.name ?? t('your opponent');

  // The stars stamped on the piece are the same measure any sublime craft produces, so a
  // contest piece is graded by exactly the rule the player already knows. A material pill
  // worked in Formless Way clears the mark yet never carries a `harmonyAugment`, so the
  // result's `qualityTiers` is the source that survives that stamp being skipped.
  const quality =
    crafting.craftResult.qualityTiers ?? crafting.craftResult.item?.harmonyAugment?.quality ?? 0;
  const replicatedPills = crafting.craftResult.replicatedPills ?? [];
  const neededStars = starsToBeat(challenge.opponent);
  const won = crafting.craftResult.state !== 'failed' && quality >= neededStars;
  const pillStacks = pillStacksFromQuality(quality);
  // A pill holds for the rounds after this one, so it is only worth saying when the player has
  // rounds left to hold it through. Losing ends the run, and the line promising a buff for the
  // rest of the tournament used to render directly under "You are out."
  const totalRounds = roundCountOf(tournament.previousRounds, tournament.currentRound);
  const keepsPill =
    won &&
    availablePills(futureRoundKinds(config, challenge.roundIndex + 1, totalRounds)).length > 0;

  const finish = () => {
    if (exitedRef.current) return;
    exitedRef.current = true;
    replicatedPills.forEach((item) => {
      dispatch(
        addItem({
          name: item.name,
          stacks: item.stacks ?? 1,
        }),
      );
    });
    dispatch(
      markCraftRoundResolved({
        playerWon: won,
        player: { harmony: challenge.harmony, quality },
        opponent: challenge.opponent,
        pill: challenge.pill,
        pillStacks,
      }),
    );
    dispatch(finishCrafting());
    playSfx('Gong');
  };

  return (
    <GameDialog
      id="tournament-craft-result"
      width="sm"
      height="50vh"
      showBackdrop
      removePad
      title={won ? t('Round Won') : t('Round Lost')}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'auto',
          py: 3,
          position: 'relative',
          pointerEvents: 'all',
        }}
      >
        <StarSentence
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '140%',
            color: 'var(--afnm-theme-tournamentcraftresultdialog-3-0)',
            mt: 1,
          }}
          text={t('You made {stars} in {harmony}', {
            harmony: t(harmonyConfigs[challenge.harmony].name),
          })}
          parts={{
            // Sized in pixels rather than as a percentage: AnimatedStars measures its own
            // footprint against a fixed 16px parent, so a percentage here draws stars larger
            // than the box it reserves for them. They then hang below it, and centring the box
            // leaves the words sitting above the stars instead of level with them.
            stars: (
              <AnimatedStars starCount={Math.max(0, quality)} potentialCount={0} size={STAR_PX} />
            ),
          }}
          style={cssVariableStyle({
            '--afnm-theme-tournamentcraftresultdialog-3-0':
              dynamicStyleTheme.palette.mode === 'dark' ? '#e6dab2' : '#3E2723',
          })}
        />

        <Box
          sx={{
            width: 420,
            height: '2px',
            my: 1,
            background:
              'linear-gradient(to right, transparent, rgba(220,180,100,0.45), transparent)',
          }}
        />

        <StarSentence
          sx={{
            fontSize: '115%',
            color: 'var(--afnm-theme-tournamentcraftresultdialog-6-0)',
          }}
          text={t('{opponent} made {stars} in {harmony}. The judges required {needed}.', {
            opponent: opponentName,
            harmony: t(harmonyConfigs[challenge.opponent.harmony].name),
          })}
          parts={{
            stars: <StarRow count={starsMade(challenge.opponent)} size={26} />,
            needed: <StarRow count={neededStars} size={26} />,
          }}
          style={cssVariableStyle({
            '--afnm-theme-tournamentcraftresultdialog-6-0':
              dynamicStyleTheme.palette.mode === 'dark' ? '#e6dab2' : '#3E2723',
          })}
        />

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        <Typography
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '160%',
            mt: 2,
          }}
          style={{
            color:
              dynamicStyleTheme.palette.mode === 'dark'
                ? won
                  ? '#f3e3b8'
                  : '#a08a6a'
                : won
                  ? '#3E2723'
                  : '#5D4037',
          }}
        >
          {won ? t('You advance.') : t('You are out.')}
        </Typography>

        {replicatedPills.length > 0 && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mt: 2,
            }}
          >
            <Typography sx={{ fontSize: '110%' }}>
              {t('Pill Replication', {}, 'craftingStat')}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 1 }}>
              {replicatedPills.map((item) => (
                <GameTooltip
                  key={item.name}
                  provider={() => (
                    <ItemTooltip
                      item={getFullItem(item)}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={crafting.player!}
                      player={player}
                    />
                  )}
                >
                  <Box>
                    <ItemComponent item={getFullItem(item)} equipped={false} />
                  </Box>
                </GameTooltip>
              ))}
            </Box>
          </Box>
        )}

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        {keepsPill && (
          <Box
            sx={{
              mt: 4,
            }}
          >
            <StarSentence
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '110%',
                color: 'var(--afnm-theme-tournamentcraftresultdialog-12-0)',
              }}
              text={t('You gain {buff} for the rest of the tournament.')}
              parts={{
                buff: (
                  <TournamentPillIcon pill={challenge.pill} stacks={pillStacks} size={PILL_PX} />
                ),
              }}
              style={cssVariableStyle({
                '--afnm-theme-tournamentcraftresultdialog-12-0':
                  dynamicStyleTheme.palette.mode === 'dark' ? '#e6dab2' : '#3E2723',
              })}
            />
          </Box>
        )}

        <Box
          sx={{
            mt: 4,
          }}
        >
          <GameButton autoFocus keybinding="Enter" fancyBorder onClick={finish}>
            {t('Continue')}
          </GameButton>
        </Box>

        <Box
          sx={{
            position: 'absolute',
            top: '10px',
            right: 20,
            display: 'flex',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('Show Crafting Stats')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onMouseEnter={() => {
                playSfx('Hover');
              }}
              onClick={() => {
                setShowStats(true);
                playSfx('ChangeTab');
              }}
            >
              <BarChart />
            </IconButton>
          </GameTooltip>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('Show Crafting Log')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onMouseEnter={() => {
                playSfx('Hover');
              }}
              onClick={() => {
                if (onShowCraftingLog) {
                  onShowCraftingLog();
                  playSfx('ChangeTab');
                }
              }}
            >
              <List />
            </IconButton>
          </GameTooltip>
        </Box>
      </Box>
      {showStats &&
        crafting.recipe &&
        crafting.recipeStats &&
        crafting.player &&
        crafting.progressState && (
          <CraftCompleteStatsDialog
            craftState={crafting.craftResult.state ?? 'basic'}
            recipeStats={crafting.recipeStats}
            recipe={crafting.recipe}
            player={player}
            breakthrough={breakthrough}
            entity={crafting.player}
            progress={crafting.progressState}
            onClose={() => setShowStats(false)}
          />
        )}
    </GameDialog>
  );
};
