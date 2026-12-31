import { PopoverOrigin, ButtonProps, IconButton, Button, Popover } from '@mui/material';
import { useState, useCallback } from 'react';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { TooltipLine } from '../tooltip/TooltipLine';

export interface PopoverButtonProps {
  buttonContent: React.ReactNode;
  toggleButton?: boolean;
  tooltip?: React.ReactNode;
  minimal?: boolean;
  buttonStyle?: 'icon' | 'button';
}

const origin: PopoverOrigin = {
  vertical: 'bottom',
  horizontal: 'left',
};

export const PopoverButton: React.FC<React.PropsWithChildren<PopoverButtonProps & ButtonProps>> = ({
  buttonContent,
  toggleButton,
  tooltip,
  minimal,
  buttonStyle,
  ...others
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const toggleAnchor = useCallback((e: React.MouseEvent<HTMLElement>) => {
    if (anchorEl) {
      setAnchorEl(null);
    } else if (e.currentTarget instanceof HTMLButtonElement) {
      setAnchorEl(e.currentTarget);
    }
  }, []);

  const clearAnchor = useCallback(() => {
    setAnchorEl(null);
  }, []);

  const createButton = () => {
    if (minimal) {
      return (
        <div
          role="button"
          tabIndex={0} id={others.id} onClick={toggleAnchor}>
          {buttonContent}
        </div>
      );
    }

    if (buttonStyle === 'icon') {
      let size: 'small' | 'large' = 'large';
      if (others.size === 'small') {
        size = 'small';
      }

      return (
        <IconButton
          id={others.id}
          style={others.style}
          size={size}
          disabled={others.disabled}
          onClick={toggleAnchor}
        >
          {buttonContent}
        </IconButton>
      );
    }

    return (
      <Button {...others} onClick={toggleAnchor}>
        {buttonContent}
      </Button>
    );
  };

  return (
    <>
      {tooltip ? (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>{tooltip}</TooltipLine>
            </GameTooltipBox>
          )}
        >
          {createButton()}
        </GameTooltip>
      ) : (
        createButton()
      )}
      {anchorEl ? (
        <Popover
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={toggleButton ? undefined : clearAnchor}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          anchorOrigin={origin}
          style={{
            pointerEvents: toggleButton ? 'none' : undefined,
          }}
        >
          {others.children}
        </Popover>
      ) : null}
    </>
  );
};
