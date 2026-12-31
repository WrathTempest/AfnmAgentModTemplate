import { Box, Typography } from '@mui/material';
import { FurnaceRecipeType, getFurnaceRecipeDisplay } from './furnaceRecipeData';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';

interface RecipeTypeDisplayProps {
  recipeType: FurnaceRecipeType;
  onRecipeTypeClick: (recipeType: FurnaceRecipeType) => void;
  getRecipeTypeTier: (recipeTypeId: string) => number;
}

export const RecipeTypeDisplay: React.FC<RecipeTypeDisplayProps> = ({
  recipeType,
  onRecipeTypeClick,
  getRecipeTypeTier,
}) => {
  const playSfx = usePlaySfx();
  const beatenTier = getRecipeTypeTier(recipeType.id);

  const display = getFurnaceRecipeDisplay(recipeType);
  const Icon = display.icon;

  // Color based on whether it's a harmony type
  const borderColor = recipeType.harmonyType ? '#d4af37' : '#8B4513';
  const glowColor = recipeType.harmonyType ? 'rgba(212, 175, 55, 0.3)' : 'rgba(139, 69, 19, 0.3)';

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={() => onRecipeTypeClick(recipeType)}
      onMouseEnter={() => playSfx('Hover')}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        cursor: 'pointer',
        transition: 'transform 0.2s, filter 0.2s',
        '&:hover': {
          transform: 'scale(1.05)',
          filter: 'brightness(1.2)',
        },
      }}
    >
      {/* Recipe Icon Circle */}
      <Box
        sx={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
        style={{
          background: `radial-gradient(circle, ${borderColor}33 0%, rgba(0,0,0,0.6) 70%)`,
          border: `3px solid ${borderColor}`,
          boxShadow: `0 0 20px ${glowColor}, inset 0 0 30px rgba(0,0,0,0.5)`,
        }}
      >
        <Icon
          sx={{
            fontSize: 64,
            strokeWidth: '1px',
            filter: 'drop-shadow(0 0 6px rgba(0,0,0,0.6))',
          }}
          style={{
            color: display.iconColour,
            stroke: display.iconBorderColour,
          }}
        />

        {/* Beaten Badge */}
        {beatenTier > 0 && (
          <Box
            sx={{
              position: 'absolute',
              top: 5,
              right: 5,
              background: '#ffd700',
              border: '2px outset goldenrod',
              borderRadius: '50%',
              width: 28,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 'bold',
              color: 'black',
            }}
          >
            {beatenTier}
          </Box>
        )}
      </Box>

      {/* Name Plate */}
      <Box
        sx={{
          mt: 1,
          background: 'linear-gradient(180deg, rgba(40,30,20,0.95) 0%, rgba(20,15,10,0.98) 100%)',
          borderRadius: '8px',
          px: 2,
          py: 0.5,
          minWidth: 150,
          minHeight: 52,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
        style={{
          border: `2px solid ${borderColor}`,
        }}
      >
        <Typography
          style={{
            color: borderColor,
          }}
          sx={{
            fontSize: '120%',
            fontFamily: 'fancyFont',
            textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
          }}
        >
          {t(display.name)}
        </Typography>
        {recipeType.harmonyType && (
          <Typography
            sx={{
              fontSize: '80%',
              color: 'rgba(212, 175, 55, 0.7)',
              mt: -0.5,
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
          >
            {t('Harmony', {}, 'crafting')}
          </Typography>
        )}
      </Box>
    </Box>
  );
};
