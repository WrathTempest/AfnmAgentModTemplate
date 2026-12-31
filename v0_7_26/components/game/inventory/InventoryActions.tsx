import { Box, Typography } from '@mui/material';
import React from 'react';
import { GameButton } from '../../mui/GameButton';
import { GameIconButton } from '../../mui/GameIconButton';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import type { InventoryActionButton, InventoryActionGroup } from '../../../types/inventoryActions';

const renderButton = (button: InventoryActionButton, groupId: string): React.ReactNode => {
  const variant = button.variant ?? 'button';
  const reactKey = button.key ?? `${groupId}-${String(button.label)}`;

  let node: React.ReactNode;
  if (variant === 'icon') {
    node = (
      <GameIconButton
        onClick={button.onClick}
        disabled={button.disabled}
        tooltip={button.tooltip ?? button.label}
        fancyBorder
      >
        {button.icon ?? button.label}
      </GameIconButton>
    );
  } else {
    node = (
      <GameButton onClick={button.onClick} disabled={button.disabled} sx={{ whiteSpace: 'nowrap' }}>
        {button.label}
      </GameButton>
    );
  }

  if (button.subtitle) {
    node = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {node}
        <Typography
          component="div"
          sx={{ fontSize: '85%', color: 'text.secondary', textAlign: 'center' }}
        >
          {button.subtitle}
        </Typography>
      </Box>
    );
  }

  if (button.tutorialId) {
    return (
      <TutorialWrapper key={reactKey} elementId={button.tutorialId}>
        {node as React.ReactElement}
      </TutorialWrapper>
    );
  }

  return <React.Fragment key={reactKey}>{node}</React.Fragment>;
};

export interface InventoryActionsProps {
  groups: InventoryActionGroup[];
}

/**
 * Renders a row of buttons that share the available width equally, so every
 * button is the same size regardless of label length.
 */
const EqualWidthButtonRow: React.FC<{
  buttons: InventoryActionButton[];
  groupId: string;
}> = ({ buttons, groupId }) => {
  return (
    <Box
      style={{
        gridTemplateColumns: `repeat(${buttons.length}, 1fr)`,
      }}
      sx={{
        display: 'grid',
        alignItems: 'stretch',
        gap: 1,
        '& > * > *': { width: '100%' },
      }}
    >
      {buttons.map((button, index) => (
        <Box key={index}>{renderButton(button, groupId)}</Box>
      ))}
    </Box>
  );
};

/**
 * Renders the inventory action popover body. Each group is rendered in turn,
 * with a header (when present) and a layout-controlled container of buttons.
 * Groups are visually separated so the player can scan related actions.
 */
export const InventoryActions: React.FC<InventoryActionsProps> = ({ groups }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
      }}
    >
      {groups.map((group) => {
        return (
          <Box
            key={group.id}
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {group.title && (
              <Typography
                sx={{
                  fontSize: '90%',
                  fontWeight: 600,
                  color: 'text.secondary',
                  textAlign: 'center',
                  mt: 1,
                }}
              >
                {group.title}
              </Typography>
            )}
            {group.content}
            {group.renderButtons ? (
              group.renderButtons(group.buttons)
            ) : group.buttons.length > 1 ? (
              <EqualWidthButtonRow buttons={group.buttons} groupId={group.id} />
            ) : group.buttons.length === 1 ? (
              renderButton(group.buttons[0], group.id)
            ) : null}
          </Box>
        );
      })}
    </Box>
  );
};
