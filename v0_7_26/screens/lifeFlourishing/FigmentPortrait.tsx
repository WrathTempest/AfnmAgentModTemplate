import { inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React from 'react';
import { Box } from '@mui/material';
import { HelpOutlined } from '@mui/icons-material';
import { lifeformMap } from '../../data/life/forms/forms';
import { StoredFigment } from '../../types/breakthrough';

interface FigmentPortraitProps {
  figment: StoredFigment | null;
  isEvoked: boolean;
  size?: 'small' | 'large';
}

export const FigmentPortrait: React.FC<FigmentPortraitProps> = ({
  figment,
  isEvoked,
  size = 'small',
}) => {
  const primaryForm = figment?.primarySpecies ? lifeformMap[figment.primarySpecies] : null;
  const secondaryForm = figment?.secondarySpecies ? lifeformMap[figment.secondarySpecies] : null;

  const primarySize = size === 'large' ? 120 : 70;
  const secondarySize = size === 'large' ? 90 : 50;
  const offset = size === 'large' ? 80 : 55;
  const height = size === 'large' ? 150 : 90;

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
      }}
      style={{
        height: inlineCssLength(inlineDimension(height)),
      }}
    >
      {primaryForm ? (
        <Box
          sx={{
            position: 'absolute',
            borderRadius: '50%',
            overflow: 'hidden',
            zIndex: 2,
          }}
          style={{
            width: inlineDimension(primarySize),
            height: inlineDimension(primarySize),
            border: isEvoked ? '3px solid gold' : '2px solid rgba(139, 115, 85, 0.85)',
            boxShadow: isEvoked ? '0 0 20px rgba(255, 215, 0, 0.5)' : '0 0 10px rgba(0, 0, 0, 0.3)',
            left: `calc(50% - ${offset}px)`,
          }}
        >
          <Box
            component="img"
            src={primaryForm.image}
            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </Box>
      ) : (
        <Box
          sx={{
            position: 'absolute',
            borderRadius: '50%',
            border: '2px dashed rgba(255, 215, 0, 0.5)',
            background: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
          }}
          style={{
            width: inlineDimension(primarySize),
            height: inlineDimension(primarySize),
            left: `calc(50% - ${offset}px)`,
          }}
        >
          <HelpOutlined
            sx={{ color: 'rgba(255, 215, 0, 0.5)' }}
            style={{
              fontSize: primarySize * 0.5,
            }}
          />
        </Box>
      )}

      {secondaryForm ? (
        <Box
          sx={{
            position: 'absolute',
            borderRadius: '50%',
            overflow: 'hidden',
            border: '2px solid rgba(192, 192, 192, 0.85)',
            boxShadow: '0 0 10px rgba(0, 0, 0, 0.3)',
            zIndex: 1,
          }}
          style={{
            width: inlineDimension(secondarySize),
            height: inlineDimension(secondarySize),
            right: `calc(50% - ${offset}px)`,
          }}
        >
          <Box
            component="img"
            src={secondaryForm.image}
            sx={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
          />
        </Box>
      ) : (
        <Box
          sx={{
            position: 'absolute',
            borderRadius: '50%',
            border: '2px dashed rgba(192, 192, 192, 0.5)',
            background: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1,
          }}
          style={{
            width: inlineDimension(secondarySize),
            height: inlineDimension(secondarySize),
            right: `calc(50% - ${offset}px)`,
          }}
        >
          <HelpOutlined
            sx={{ color: 'rgba(192, 192, 192, 0.5)' }}
            style={{
              fontSize: secondarySize * 0.5,
            }}
          />
        </Box>
      )}
    </Box>
  );
};
