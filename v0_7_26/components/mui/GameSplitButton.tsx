import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';
import { ArrowDropDown } from '@mui/icons-material';
import { Box, Menu, MenuItem } from '@mui/material';
import React, { useRef, useState } from 'react';
import { GameButton } from './GameButton';

export interface GameSplitButtonOption {
  label: string;
  onClick: () => void;
}

interface GameSplitButtonProps {
  label: string;
  options: GameSplitButtonOption[];
  appendSingleOptionLabel?: boolean;
  sx?: object;
}

export const GameSplitButton: React.FC<GameSplitButtonProps> = ({
  label,
  options,
  appendSingleOptionLabel = true,
  sx,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const flow = () =>
    choiceFlow(
      'choose_' + label,
      '',
      options.map((option, index) => ({
        id: String(index),
        label: option.label,
        select: () => {
          setMenuOpen(false);
          option.onClick();
        },
      })),
    );
  if (options.length === 1) {
    return (
      <GameButton sx={sx} onClick={options[0].onClick}>
        {label}
        {appendSingleOptionLabel && ` ${options[0].label}`}
      </GameButton>
    );
  }

  return (
    <>
      <GameFlowBinding flow={flow} />
      <GameButton ref={anchorRef} sx={sx} onClick={() => setMenuOpen(true)}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
          }}
        >
          {label}
          <ArrowDropDown fontSize="small" />
        </Box>
      </GameButton>
      <Menu
        anchorEl={anchorRef.current}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        <GameFlowBinding flow={flow} />
        {options.map((option, index) => (
          <MenuItem
            key={`${option.label}-${index}`}
            onClick={() => {
              setMenuOpen(false);
              option.onClick();
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
