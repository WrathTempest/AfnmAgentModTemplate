import { cssVariableStyle } from '../../../util/inlineStyles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { Character, CharacterRelationshipDefinition } from '../../../types/character';
import { CharacterState } from '../../../types/character';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';

interface ApprovalHeartsProps {
  selected: Character;
  relDef: CharacterRelationshipDefinition;
  data: CharacterState;
  getApprovalTooltip: () => string;
}

export const ApprovalHearts: React.FC<ApprovalHeartsProps> = ({
  selected,
  relDef,
  data,
  getApprovalTooltip,
}) => {
  if (!relDef) {
    return null;
  }

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {parseTooltipLine(
              t('{characterName} approval. {approvalTooltip}', {
                characterName: selected.displayName ?? selected.name,
                approvalTooltip: getApprovalTooltip(),
              }),
            )}
          </Typography>
        </GameTooltipBox>
      )}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mb: '-50px',
          mt: '10px',
          height: '30px',
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',

            '@keyframes heartPulse': {
              '0%': {
                transform: 'scale(1)',
                filter: 'drop-shadow(0 0 0px rgba(255, 100, 100, 0))',
              },
              '20%': {
                transform: 'scale(1.03)',
                filter: 'drop-shadow(0 0 6px rgba(255, 100, 100, 0.6))',
              },
              '40%': {
                transform: 'scale(1.08)',
                filter: 'drop-shadow(0 0 10px rgba(255, 100, 100, 0.8))',
              },
              '60%': {
                transform: 'scale(1.1)',
                filter: 'drop-shadow(0 0 12px rgba(255, 100, 100, 1))',
              },
              '80%': {
                transform: 'scale(1.05)',
                filter: 'drop-shadow(0 0 8px rgba(255, 100, 100, 0.7))',
              },
              '100%': {
                transform: 'scale(1)',
                filter: 'drop-shadow(0 0 0px rgba(255, 100, 100, 0))',
              },
            },

            '@keyframes heartColorShimmer': {
              '0%': { color: '#e60000' }, // Base red
              '20%': { color: '#ee0000' }, // Slightly brighter
              '40%': { color: '#f50000' }, // Peak brightness
              '60%': { color: '#ff0000' }, // Brightest red
              '80%': { color: '#ee0000' }, // Back down
              '100%': { color: '#e60000' }, // Back to base
            },
          }}
        >
          {Array(relDef.requiredApproval)
            .fill(1)
            .map((e, i) => (
              <Box
                key={i}
                sx={{
                  position: 'relative',
                }}
              >
                <Favorite sx={{ color: 'black', filter: 'blur(2.5px)' }} />
                <Favorite
                  sx={{
                    color: 'var(--afnm-selector-approvalhearts-7-0)',
                    position: 'absolute',
                    left: 0,
                    transformOrigin: 'center',
                  }}
                  style={cssVariableStyle({
                    '--afnm-selector-approvalhearts-7-0':
                      i < (data.approval ?? 0) ? '#e60000' : 'grey',
                    animation:
                      i < (data.approval ?? 0)
                        ? `heartPulse 3s ease-in-out infinite ${i * 0.3}s, heartColorShimmer 3s ease-in-out infinite ${i * 0.3}s`
                        : 'none',
                  })}
                />
                <FavoriteBorder sx={{ color: 'rgb(30,30,30)', position: 'absolute', left: 0 }} />
              </Box>
            ))}
        </Box>
      </Box>
    </GameTooltip>
  );
};
