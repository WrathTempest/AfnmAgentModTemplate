import { Done, Close, PriorityHigh, PushPin } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { Realm } from '../../../types/realm';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { estimateRecipeStars } from '../../../util/deriveRecipeDifficulty';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import ItemComponent from '../ItemComponent';
import { DifficultyStars } from '../DifficultyStars';
import { pathOfSublimeCraftingComplete } from '../../../data/quests/pathOfSublimeCrafting';
import { useGameFlags } from '../../hooks/useGameFlags';
import { isRecipeUnderCap } from '../../../util/getCraftSkillCap';
import { getRecipeDisplayItem } from '../../../util/recipeDisplayItem';
import { t } from '../../../util/translation';
import type { RecipeRowProps } from '../../../types/components';

const RecipeRow: React.FC<RecipeRowProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player);
  const { flags } = useGameFlags();
  const difficulty = estimateRecipeStars(
    props.recipe,
    getPlayerCraftingEntity(),
    flags,
  );

  // Check if this recipe is under the player's current craft skill cap
  const recipeUnderCap = isRecipeUnderCap(
    props.recipe.realm as Realm,
    props.recipe.realmProgress,
    player.player.socialStats.craftskill,
  );

  const displayItem = getRecipeDisplayItem(props.recipe);

  return (
    <Box
      key={props.recipe.name}
      sx={{
        p: 1,
        display: "flex",
        flexGrow: 1,
        maxWidth: "100%"
      }}>
      <GameTooltip
        provider={() => (
          <ItemTooltip
            item={displayItem}
            equipped={undefined}
            entity={getPlayerCombatEntity()}
            craftingEntity={getPlayerCraftingEntity()}
            player={player.player}
          />
        )}
      >
        <Box data-controller-item-tooltip>
          <ItemComponent item={displayItem} equipped={false} />
        </Box>
      </GameTooltip>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          ml: 2,
          justifyContent: "center",
          flexGrow: 1,
          overflow: "hidden"
        }}>
        <Box sx={{
          display: "flex"
        }}>
          <Typography
            sx={{
              fontSize: "110%",
              fontWeight: 600
            }}>
            {t(props.recipe.displayName ?? props.recipe.name)}
          </Typography>
          {props.isPinned && (
            <PushPin sx={{ width: '16px', height: '16px', alignSelf: 'center', ml: 1 }} />
          )}
          {props.hasQuest && (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>{t('Required for active quest')}</TooltipLine>
                </GameTooltipBox>
              )}
            >
              <PriorityHigh
                color="warning"
                sx={{ width: '18px', height: '18px', alignSelf: 'center', ml: 0.5 }}
              />
            </GameTooltip>
          )}
        </Box>
        <Box
          sx={{
            position: "relative",
            flexGrow: 1
          }}>
          <Box
            sx={{
              display: "flex",
              position: "absolute",
              width: "100%",
              height: "100%",
              overflow: "hidden"
            }}>
            <DifficultyStars difficulty={difficulty.perfect + difficulty.base} />
          </Box>
        </Box>
      </Box>
      {recipeUnderCap && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            ml: 1,
            opacity: 0.7
          }}>
          <Box sx={{
            display: "flex"
          }}>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography
              sx={{
                fontSize: "90%",
                alignSelf: "center",
                mb: "-2px"
              }}>
              {t('Normal', {}, 'recipeCraftTier')}
            </Typography>
            {props.recipe.craftComplete ? (
              <Done sx={{ transform: 'scale(0.7)', alignSelf: 'center' }} />
            ) : (
              <Close sx={{ transform: 'scale(0.7)', alignSelf: 'center' }} />
            )}
          </Box>
          <Box sx={{
            display: "flex"
          }}>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography
              sx={{
                fontSize: "90%",
                alignSelf: "center",
                mb: "-2px"
              }}>
              {t('Perfect')}
            </Typography>
            {props.recipe.perfectCraftComplete ? (
              <Done sx={{ transform: 'scale(0.7)', alignSelf: 'center' }} />
            ) : (
              <Close sx={{ transform: 'scale(0.7)', alignSelf: 'center' }} />
            )}
          </Box>
          {props.recipe.sublimeItem &&
            (flags[pathOfSublimeCraftingComplete] === 1 ||
              props.recipe.forceSublimeCrafting === true) && (
            <Box sx={{
              display: "flex"
            }}>
              <Box sx={{
                flexGrow: 1
              }} />
              <Typography
                sx={{
                  fontSize: "90%",
                  alignSelf: "center",
                  mb: "-2px"
                }}>
                {t('Sublime')}
              </Typography>
              {props.recipe.sublimeCraftComplete ? (
                <Done sx={{ transform: 'scale(0.7)', alignSelf: 'center' }} />
              ) : (
                <Close sx={{ transform: 'scale(0.7)', alignSelf: 'center' }} />
              )}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default RecipeRow;
