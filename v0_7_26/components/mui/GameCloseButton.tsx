import { Close } from '@mui/icons-material';
import React from 'react';
import { GameIconButton } from './GameIconButton';
import { GameCloseButtonFC } from '../../types/components';
import { t } from '../../util/translation';

const GameCloseButtonComponent: GameCloseButtonFC = (
  { onClose, onClick, sx, ...buttonProps },
  ref,
) => {
  return (
    <GameIconButton
      data-controller-close
      ref={ref}
      {...buttonProps}
      sx={sx}
      mcpAction={onClick ? undefined : onClose}
      clickSfx={
        buttonProps.clickSfx === undefined ? 'DialogClose' : (buttonProps.clickSfx ?? undefined)
      }
      onClick={(e) => {
        e.stopPropagation();
        if (onClick) {
          onClick(e);
        } else if (onClose) {
          onClose();
        }
      }}
      aria-label={t('Close')}
    >
      <Close />
    </GameIconButton>
  );
};

export const GameCloseButton = React.forwardRef(GameCloseButtonComponent);
