import { Box, Typography } from '@mui/material';
import { Lock } from '@mui/icons-material';
import { CharacterInteraction } from './types';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { ResponsiveTypography } from '../../mui/ResponsiveTypography';
import { CharacterInteractionButton } from './CharacterInteractionButton';

export const useInteractionCreator = (interactions: CharacterInteraction[]) => {
  const createInteraction = (index: number, sourceInteractions = interactions) => {
    if (index >= sourceInteractions.length) {
      return <Box />;
    }

    const interaction = sourceInteractions[index];
    const Icon = interaction.icon;

    return (
      <GameTooltip provider={() => interaction.tooltip}>
        <Box sx={{ transform: 'translate(-50%, -50%)', pointerEvents: 'all' }}>
          <CharacterInteractionButton
            disabled={interaction.disabled}
            onClick={interaction.onClick}
            sx={{
              position: 'relative',
              display: 'flex',
            }}
            style={{
              flexDirection: index < 5 ? 'row' : 'row-reverse',
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
                height: '100%',
                position: 'relative',
              }}
            >
              <ResponsiveTypography>{interaction.name}</ResponsiveTypography>
            </Box>
            {interaction.disabled ? (
              <Lock
                sx={{
                  color: 'white',
                  opacity: 0.5,
                }}
              />
            ) : (
              <Icon
                sx={{
                  color: 'white',
                  opacity: 0.5,
                }}
              />
            )}
            {interaction.notify && (
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                }}
              >
                <Typography sx={{ color: 'red', fontSize: '150%', lineHeight: '10px' }}>
                  !
                </Typography>
              </Box>
            )}
          </CharacterInteractionButton>
        </Box>
      </GameTooltip>
    );
  };

  return { createInteraction };
};
