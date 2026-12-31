import { Box, Typography } from '@mui/material';
import { Sell } from '@mui/icons-material';
import type { RecipeItem } from '../../../types/item';
import { itemKindPluralToName } from '../../../types/item';
import { rarityToColour } from '../../../types/rarity';
import { formatNumber } from '../../../util/formatNumber';
import { t } from '../../../util/translation';
import { GameButton } from '../../mui/GameButton';
import { ResponsiveTypography } from '../../mui/ResponsiveTypography';
import scroll from '../../../assets/ui/recipeLibrary/recipe-scroll.png';

interface RecipeScrollCardProps {
  recipe: RecipeItem;
  cost?: number;
  disabled: boolean;
  onPurchase: () => void;
}

export const RecipeScrollCard = ({ recipe, cost, disabled, onPurchase }: RecipeScrollCardProps) => {
  const name = t(recipe.name.replace(' Recipe', ''));
  const title = name.replace(/\s*\([IVX]+\)\s*$/, '');
  const action = cost === undefined ? t('Learn') : t('Buy');
  const artwork = recipe.perfectItem.icon ?? recipe.baseItem.icon;

  return (
    <GameButton
      data-controller-primary
      disabled={disabled}
      data-controller-item
      data-controller-focusable
      data-controller-item-tooltip
      data-controller-default="true"
      data-controller-key={recipe.name}
      data-controller-confirm-label={action}
      aria-label={name}
      aria-disabled={disabled}
      role="button"
      tabIndex={0}
      onClick={() => {
        if (!disabled) onPurchase();
      }}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      sx={{
        position: 'relative',
        minWidth: 0,
        height: 'max(200px, 12.5em)',
        fontSize: '100%',
        width: '100%',
        '&&, &&:hover, &&:disabled, &&:active': {
          p: 0,
          border: 0,
          background: 'transparent',
          boxShadow: 'none',
          color: '#f4e4bc',
          textTransform: 'none',
        },
        '&&::before, &&::after': { display: 'none' },
        cursor: disabled ? 'default' : 'pointer',
        outline: 'none',
        color: '#f4e4bc',
        textShadow: '0 1px 2px #000, 1px 1px 1px #000',
        '&:hover .recipe-scroll, &:focus-visible .recipe-scroll, html[data-controller-active="true"] &[data-controller-focus="true"] .recipe-scroll':
          {
            filter: 'drop-shadow(0 0 2px #d4af37)',
          },
      }}
    >
      <Box
        component="img"
        className="recipe-scroll"
        src={scroll}
        alt=""
        draggable={false}
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          transition: 'filter 120ms ease',
        }}
      />
      {artwork && (
        <Box
          component="img"
          src={artwork}
          alt=""
          draggable={false}
          loading="lazy"
          sx={{
            position: 'absolute',
            top: '23%',
            left: '17%',
            width: '66%',
            height: '43%',
            objectFit: 'contain',
            opacity: 0.18,
            filter: 'grayscale(1) sepia(0.4)',
            pointerEvents: 'none',
          }}
        />
      )}
      <Box
        sx={{
          position: 'absolute',
          inset: '14% 14% 12%',
          display: 'grid',
          gridTemplateRows: '1.8em minmax(0, 1fr) 10px 1.6em',
          textAlign: 'center',
        }}
      >
        <Box sx={{ position: 'relative', minWidth: 0 }}>
          <ResponsiveTypography fontSize="85%" sx={{ color: 'inherit' }}>
            {t(itemKindPluralToName[recipe.baseItem.kind], {}, 'itemKindPlural')}
          </ResponsiveTypography>
        </Box>
        <Box sx={{ position: 'relative', minHeight: 0 }}>
          <ResponsiveTypography
            multiline
            fontSize="110%"
            sx={{
              color: 'inherit',
              fontWeight: 600,
              lineHeight: 1.15,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              overflowWrap: 'normal',
              wordBreak: 'normal',
              hyphens: 'none',
            }}
          >
            {title}
          </ResponsiveTypography>
        </Box>
        <Box
          aria-hidden="true"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            '&::before, &::after': { content: '""', flex: 1, height: '1px', bgcolor: '#c7b67966' },
          }}
        >
          <Box
            sx={{
              width: '6px',
              height: '6px',
              transform: 'rotate(45deg)',
              bgcolor: rarityToColour[recipe.perfectItem.rarity],
              border: '1px solid #ead9aa88',
              boxShadow: '0 1px 2px #0008',
              flexShrink: 0,
            }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '3px',
            opacity: disabled ? 0.55 : 1,
          }}
        >
          {cost !== undefined && (
            <Sell sx={{ color: disabled ? 'inherit' : 'gold', fontSize: '1em' }} />
          )}
          <Typography component="span" sx={{ fontSize: '100%', lineHeight: 1 }}>
            {cost === undefined ? action : formatNumber(cost)}
          </Typography>
        </Box>
      </Box>
    </GameButton>
  );
};
