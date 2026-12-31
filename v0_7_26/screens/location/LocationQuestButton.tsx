import React from 'react';
import { Box, Typography } from '@mui/material';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { t } from '../../util/translation';
import { questButtonPulseSx } from '../../components/game/questHighlightSx';

interface LocationQuestButtonProps {
  /** Text shown on the button, already translated. */
  name: string;
  /** True when the player is too injured to start this quest's combat. */
  injuredBlock: boolean;
  /** Numeric shortcut used while the LocationScreen quest menu is open. */
  keybinding?: string;
  highlighted?: boolean;
  onClick: () => void;
}

/**
 * One quest entry in the LocationScreen's "Quests and Events" column.
 *
 * The column is a flex column, so every button stretches to the width of the
 * widest one. A disabled MUI button fires no mouse events, so the
 * "(Too Injured)" tooltip has to hang off a wrapper element rather than off
 * the button itself. That wrapper sits between the column and the button, so
 * it has to pass the stretch on: it stretches itself as a flex item of the
 * column, and it is itself a flex column so the button stretches to its width.
 *
 * A bare inline `<span>` broke that chain. The span stretched, but the
 * inline-flex button inside it shrank to the width of its own text, so an
 * injured player saw the blocked quest button render narrower than every
 * other button in the list. See issue #8341.
 */
export const LocationQuestButton: React.FC<LocationQuestButtonProps> = ({
  name,
  injuredBlock,
  keybinding,
  highlighted = false,
  onClick,
}) => {
  const button = (
    <GameButton
      disabled={injuredBlock}
      keybinding={keybinding}
      keyContext="dialog"
      onClick={onClick}
      sx={highlighted ? questButtonPulseSx : undefined}
    >
      {name}
    </GameButton>
  );

  if (!injuredBlock) {
    return button;
  }

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography>{t('(Too Injured)')}</Typography>
        </GameTooltipBox>
      )}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>{button}</Box>
    </GameTooltip>
  );
};
