import { cssVariableStyle } from '../../../util/inlineStyles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import {
  CharacterRelationship,
  CharacterRelationshipDefinition,
  relationshipTextColour,
  relationshipTooltip,
} from '../../../types/character';
import { createGoldenCrosshatchPreset } from '../../../util/crosshatchPatterns';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

interface RelationshipDisplayProps {
  relDef: CharacterRelationshipDefinition | undefined;
  relationship: CharacterRelationship;
}

export const RelationshipDisplay: React.FC<RelationshipDisplayProps> = ({
  relDef,
  relationship,
}) => {
  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t(relDef?.tooltip ?? relationshipTooltip[relationship])}
          </Typography>
        </GameTooltipBox>
      )}
    >
      <Box
        style={cssVariableStyle({
          '--afnm-relationshipdisplay-3-0': createGoldenCrosshatchPreset('smallBox'),
        })}
        sx={{
          display: 'flex',
          flexDirection: 'column',

          background: `
            radial-gradient(
              ellipse at center,
              rgba(10, 6, 4, 0.98) 0%,
              rgba(15, 10, 6, 0.95) 30%,
              rgba(20, 13, 8, 0.93) 50%,
              rgba(25, 16, 10, 0.91) 70%,
              rgba(30, 19, 12, 0.9) 100%
            )
          `,

          alignSelf: 'center',
          borderRadius: '5px',
          border: '2px solid #d4af37',

          boxShadow: `
            inset 0 2px 4px rgba(0, 0, 0, 0.3),
            inset 0 -2px 4px rgba(0, 0, 0, 0.5),
            0 2px 4px rgba(0, 0, 0, 0.3),
            0 0 8px rgba(212, 175, 55, 0.2)
          `,

          position: 'relative',

          '&::before': {
            content: '""',
            position: 'absolute',
            top: '0',
            right: '0',
            bottom: '0',
            width: '50%',
            background: 'var(--afnm-relationshipdisplay-3-0)',
            mask: `
              linear-gradient(90deg,
                transparent 0%,
                transparent 40%,
                black 100%
              )
            `,
            WebkitMask: `
              linear-gradient(90deg,
                transparent 0%,
                transparent 40%,
                black 100%
              )
            `,
            borderRadius: '5px',
            pointerEvents: 'none',
          },

          '&::after': {
            content: '""',
            position: 'absolute',
            top: '2px',
            left: '2px',
            right: '2px',
            bottom: '2px',
            border: '1px solid rgba(212, 175, 55, 0.4)',
            borderRadius: '3px',
            pointerEvents: 'none',
          },

          '& > *': {
            position: 'relative',
            zIndex: 1,
          },
        }}
      >
        <Typography
          sx={{
            pr: 2,
            lineHeight: '5px',
            fontSize: '90%',
            color: '#f4e4bc',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          }}
        >
          {t('Relationship')}
        </Typography>
        <Typography
          style={{
            color: relationshipTextColour[relationship],
          }}
          sx={{
            px: 2,
            fontSize: '150%',

            textShadow:
              '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000, 0 0 4px rgba(212, 175, 55, 0.3)',
          }}
        >
          {t(relDef?.name ?? relationship, {}, 'relationship')}
        </Typography>
      </Box>
    </GameTooltip>
  );
};
