import { Box } from '@mui/material';
import React, { useEffect, useMemo } from 'react';
import ItemComponent from '../../components/game/ItemComponent';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { getResearchableRecipe } from '../../data/research/researchConfig';
import { Item, RecipeItem } from '../../types/item';
import { PlayerEntity } from '../../types/entity';
import { BreakthroughState } from '../../types/breakthrough';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getItemBorderCol } from '../../util/getItemBorderCol';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { t } from '../../util/translation';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useRewardAnimationSpeed } from '../../components/contexts/gameSettings/useRewardAnimationSpeed';
import { researchResultItem, unveilRevealSfxDelay } from './researchUtils';
import { HIDDEN_TILE_FILL, HIDDEN_TILE_SHAPE, TILE_SIZE } from './researchTheme';

/** Seconds between one discovery starting its reveal and the next. */
const STAGGER_S = 0.18;
/** Seconds one discovery takes from silhouette to finished item. */
const REVEAL_S = 1.3;

interface UnveilTileProps {
  recipe: RecipeItem;
  result: Item;
  index: number;
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  animationSpeed: number;
}

/**
 * One discovery. It opens as the same dark silhouette the queue has been
 * showing, so the reveal reads as that tile finally opening: the shell swells
 * and burns off in a ring of gold light, and the finished item resolves inside
 * its own frame underneath. Hover names it.
 */
const UnveilTile: React.FC<UnveilTileProps> = ({
  recipe,
  result,
  index,
  player,
  animationSpeed,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const delay = `${index * STAGGER_S * animationSpeed}s`;

  return (
    <Box
      sx={{
        position: 'relative',
        width: `${TILE_SIZE}px`,
        height: `${TILE_SIZE}px`,
        flexShrink: 0,
      }}
    >
      {/* The finished item, resolving out of the light. */}
      <Box
        style={{
          animation: `researchUnveilItem ${REVEAL_S * animationSpeed}s ease-out forwards`,
          animationDelay: delay,
        }}
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0,

          '@keyframes researchUnveilItem': {
            '0%, 52%': { opacity: 0, transform: 'scale(0.72)' },
            '72%': { opacity: 1, transform: 'scale(1.12)' },
            '100%': { opacity: 1, transform: 'scale(1)' },
          },
        }}
      >
        <GameTooltip
          provider={() => (
            <ItemTooltip
              item={recipe}
              equipped={undefined}
              entity={getPlayerCombatEntity()}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box>
            <ItemComponent item={result} equipped={false} removeOverlays />
          </Box>
        </GameTooltip>
      </Box>

      {/* The silhouette shell, swelling and burning off. */}
      <Box
        style={{
          background: HIDDEN_TILE_FILL,
          animation: `researchUnveilShell ${REVEAL_S * animationSpeed}s ease-in forwards`,
          border: `5px outset ${getItemBorderCol('recipe')}`,
          animationDelay: delay,
        }}
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',

          '@keyframes researchUnveilShell': {
            '0%': { opacity: 1, transform: 'scale(1)' },
            '45%': { opacity: 1, transform: 'scale(1.04)' },
            '70%': { opacity: 0, transform: 'scale(1.3)' },
            '100%': { opacity: 0, transform: 'scale(1.3)' },
          },
        }}
      >
        <Box
          style={{
            background: HIDDEN_TILE_SHAPE,
            WebkitMaskImage: `url(${safeUrlEncode(result.icon)})`,
            maskImage: `url(${safeUrlEncode(result.icon)})`,
          }}
          sx={{
            position: 'absolute',
            inset: '7px',
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            maskPosition: 'center',
          }}
        />
      </Box>

      {/* Ring of light thrown off as the shell goes. */}
      <Box
        style={{
          animation: `researchUnveilRing ${REVEAL_S * animationSpeed}s ease-out forwards`,
          animationDelay: delay,
        }}
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          borderRadius: '50%',
          border: '2px solid rgba(255, 224, 150, 0.9)',
          opacity: 0,

          '@keyframes researchUnveilRing': {
            '0%, 45%': { opacity: 0, transform: 'scale(0.45)' },
            '62%': { opacity: 0.95, transform: 'scale(1.25)' },
            '100%': { opacity: 0, transform: 'scale(2.1)' },
          },
        }}
      />

      {/* Core flare at the moment it opens. */}
      <Box
        style={{
          animation: `researchUnveilFlare ${REVEAL_S * animationSpeed}s ease-out forwards`,
          animationDelay: delay,
        }}
        sx={{
          position: 'absolute',
          inset: '-20px',
          pointerEvents: 'none',
          opacity: 0,

          background:
            'radial-gradient(circle, rgba(255,246,214,0.95) 0%, rgba(255,208,96,0.55) 35%, rgba(255,208,96,0) 70%)',

          '@keyframes researchUnveilFlare': {
            '0%, 45%': { opacity: 0 },
            '60%': { opacity: 1 },
            '100%': { opacity: 0 },
          },
        }}
      />
    </Box>
  );
};

interface ResearchUnveilDialogProps {
  discoveries: string[];
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  onClose: () => void;
}

export const ResearchUnveilDialog: React.FC<ResearchUnveilDialogProps> = ({
  discoveries,
  player,
  breakthrough,
  onClose,
}) => {
  const playSfx = usePlaySfx();
  const animationSpeed = useRewardAnimationSpeed();
  const revealed = useMemo(
    () =>
      discoveries
        .map((name) => getResearchableRecipe(name))
        .filter((recipe): recipe is RecipeItem => recipe !== undefined)
        .map((recipe) => ({ recipe, result: researchResultItem(recipe) })),
    [discoveries],
  );

  // Each tile has its own staggered animation, so it needs its own 'TakeItem'
  // SFX cue as the shell burns off and the item resolves into view. The opening
  // 'Destiny' fanfare is played once from ResearchScreen.openUnveil.
  useEffect(() => {
    const timers = revealed.map((_, i) =>
      setTimeout(() => playSfx('TakeItem'), unveilRevealSfxDelay(i) * animationSpeed * 1000),
    );
    return () => timers.forEach(clearTimeout);
  }, [revealed.length, playSfx, animationSpeed]);

  return (
    <GameDialog
      id="research-unveil"
      onClose={onClose}
      width="xs"
      height="40vh"
      showBackdrop
      title={t('Discoveries')}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          minHeight: 0,
          gap: 1,
          pt: 1,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexGrow: 1,
            minHeight: 0,
            overflowY: 'auto',
          }}
        >
          {/* Auto margins centre the grid on both axes without clipping the
              first row once there are enough discoveries to scroll. */}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 1.5,
              px: 2,
              py: 1,
              m: 'auto',
            }}
          >
            {revealed.map(({ recipe, result }, i) => (
              <UnveilTile
                key={recipe.name}
                recipe={recipe}
                result={result}
                index={i}
                player={player}
                breakthrough={breakthrough}
                animationSpeed={animationSpeed}
              />
            ))}
          </Box>
        </Box>
        <GameButton keybinding="Enter" sx={{ alignSelf: 'center', px: 5, mb: 1 }} onClick={onClose}>
          {t('Confirm')}
        </GameButton>
      </Box>
    </GameDialog>
  );
};
