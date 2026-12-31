import { useTheme } from '@mui/material/styles';
import React, { useCallback, useContext, useMemo } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameDialogDepthContext } from '../../components/game/GameDialogDepthContext';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { t } from '../../util/translation';
import type { Translatable } from '../../types/translatable';
import type { TournamentActionChoice, TournamentPillId } from '../../types/tournament';
import { TOURNAMENT_PILLS, pillEffectLine } from '../../data/tournament/tournamentPills';
import { TournamentPillIcon } from './TournamentPillIcon';
import type { ActionPromptState } from './useBracketPlayback';

const ICON_SIZE = 72;

/** A clickable option: a pill, its name, and what it is worth, laid out exactly as the bench
 *  tray lays out the pill the player crafts. The two are the same choice in two places, so
 *  they read the same way.
 *
 *  The action callback handles the selection sound for both clicks and number keys. */
const PillColumn: React.FC<{
  label: Translatable;
  effect: string;
  autoFocus?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, effect, autoFocus, onClick, children }) => {
  const dynamicStyleTheme = useTheme();

  const playSfx = usePlaySfx();
  return (
    <ButtonBase
      component="button"
      type="button"
      disableRipple
      autoFocus={autoFocus}
      aria-label={`${t(label)}. ${effect}`}
      onClick={() => {
        onClick();
      }}
      onMouseEnter={() => playSfx('Hover')}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        px: 1.5,
        py: 1.5,
      }}
    >
      {children}
      <Typography
        sx={{
          mt: 1.5,
          fontFamily: 'fancyFont',
          fontSize: '95%',
          letterSpacing: '1px',
          textAlign: 'center',
          lineHeight: 1.15,
          whiteSpace: 'nowrap',
        }}
        style={{
          color: dynamicStyleTheme.palette.mode === 'dark' ? '#e6dab2' : '#3E2723',
        }}
      >
        {t(label)}
      </Typography>
      <Typography
        sx={{
          mt: 0.25,
          fontSize: '90%',
          textAlign: 'center',
          lineHeight: 1.15,
          whiteSpace: 'nowrap',
        }}
        style={{
          color: dynamicStyleTheme.palette.mode === 'dark' ? '#a3906a' : '#5D4037',
        }}
      >
        {effect}
      </Typography>
    </ButtonBase>
  );
};

/** A labelled hairline divider separating the immediate pill from the lasting ones. */
const RowDivider: React.FC<{ label: string }> = ({ label }) => (
  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', width: 420, my: 3 }}>
    <Box
      sx={{
        flex: 1,
        height: '2px',
        background: 'linear-gradient(to right, transparent, rgba(220,180,100,0.45))',
      }}
    />
    <Typography
      sx={{
        fontFamily: 'fancyFont',
        fontSize: '100%',
        color: (theme) => (theme.palette.mode === 'dark' ? '#c9a86a' : '#5D4037'),
        letterSpacing: '3px',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Typography>
    <Box
      sx={{
        flex: 1,
        height: '2px',
        background: 'linear-gradient(to left, transparent, rgba(220,180,100,0.45))',
      }}
    />
  </Box>
);

const TournamentActionChoices: React.FC<{
  prompt: ActionPromptState;
  onPick: (choice: TournamentActionChoice) => void;
}> = ({ prompt, onPick }) => {
  const dynamicStyleTheme = useTheme();

  const dialogContext = useContext(GameDialogDepthContext);
  const hpPct =
    prompt.maxHp > 0 ? Math.round(Math.max(0, Math.min(1, prompt.hp / prompt.maxHp)) * 100) : 100;

  const immediate = useMemo(
    () => prompt.offered.filter((id) => TOURNAMENT_PILLS[id].effect.kind === 'recover'),
    [prompt.offered],
  );
  const lasting = useMemo(
    () => prompt.offered.filter((id) => TOURNAMENT_PILLS[id].effect.kind !== 'recover'),
    [prompt.offered],
  );
  const orderedPills = useMemo(() => [...immediate, ...lasting], [immediate, lasting]);

  const selectPill = useCallback((pill: TournamentPillId) => onPick({ pill }), [onPick]);

  const shortcutBindings = useMemo(() => {
    const bindings: Record<string, () => void> = {};
    orderedPills.slice(0, 9).forEach((pill, index) => {
      bindings[String(index + 1)] = () => selectPill(pill);
    });
    return bindings;
  }, [orderedPills, selectPill]);

  // Digits already map to combat stance actions, so use that semantic context for the tray.
  useKeybinding(dialogContext?.priority ?? 0, shortcutBindings, false, 'combat');

  const column = (id: TournamentPillId) => {
    const pillIndex = orderedPills.indexOf(id);
    return (
      <PillColumn
        key={id}
        label={TOURNAMENT_PILLS[id].name}
        effect={pillEffectLine(id, prompt.stacks)}
        autoFocus={prompt.offered[0] === id}
        onClick={() => selectPill(id)}
      >
        <TournamentPillIcon
          pill={id}
          stacks={prompt.playerPills[id] ?? 0}
          size={ICON_SIZE}
          shortcutNumber={pillIndex < 9 ? pillIndex + 1 : undefined}
          badgeText={TOURNAMENT_PILLS[id].effect.kind === 'recover' ? `${hpPct}%` : undefined}
        />
      </PillColumn>
    );
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "center",
        overflow: "auto",
        pointerEvents: 'all'
      }}>
      <Typography
        sx={{
          fontSize: '110%',
          mb: 4,
          maxWidth: 720,
          textAlign: 'center',
        }}
        style={{
          color: dynamicStyleTheme.palette.mode === 'dark' ? '#c9a86a' : '#5D4037',
        }}
      >
        {t(
          'An attendant brings the tray round. Choose a pill and take it now. What you swallow here has to last you the rest of the tournament.',
        )}
      </Typography>
      {immediate.length > 0 && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
            {immediate.map(column)}
          </Box>
          {lasting.length > 0 && <RowDivider label={t('or carry it forward')} />}
        </>
      )}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 4,
          maxWidth: 760,
        }}
      >
        {lasting.map(column)}
      </Box>
    </Box>
  );
};

/**
 * The tray of pills carried out between rounds. The recovery pill is spent on the spot and
 * sits on its own row, separated from the pills whose effect lasts the rest of the card.
 * Which pills are offered follows what the bracket has left to contest, so a card with
 * cauldrons still to come puts crafting pills on the tray beside the fighting ones. Taking
 * one closes the tray, and there is no way out of it: the choice has to be spent.
 */
export const TournamentActionOverlay: React.FC<{
  prompt: ActionPromptState;
  onPick: (choice: TournamentActionChoice) => void;
}> = ({ prompt, onPick }) => {
  return (
    <GameDialog
      id="tournament-between-rounds"
      width="md"
      height="65vh"
      showBackdrop
      title={t('Between Rounds')}
    >
      <TournamentActionChoices prompt={prompt} onPick={onPick} />
    </GameDialog>
  );
};
