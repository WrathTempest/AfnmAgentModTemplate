import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { GameDialog } from '../GameDialog';
import { GameButton } from '../../mui/GameButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { RecipeHarmonyType } from '../../../types/crafting';
import { Item, RecipeItem } from '../../../types/item';
import { harmonyConfigs } from '../../../harmony';
import {
  allHarmoniesHaveSameEffect,
  filterEffectiveHarmonies,
  getHarmonyPerTierStats,
  getHarmonyStatThreshold,
  resolveHarmonyUpgrades,
  statLabel,
} from '../../../util/harmonyAugment';
import {
  CombatStatistic,
  CraftingStatistic,
  percentageCombatStats,
  percentageCraftingStats,
  unsignedCraftingStats,
} from '../../../types/stat';
import { formatNumber } from '../../../util/formatNumber';
import { t } from '../../../util/translation';
import { translateHarmonyUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { Star, StarBorder } from '@mui/icons-material';
import ItemComponent from '../ItemComponent';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../store';
import {
  toggleBasicCraftFavourite,
  toggleHarmonyFavourite,
} from '../../../store/slices/playerSlice';
import { GameIconButton } from '../../mui/GameIconButton';
import { createPlayerCraftingEntity } from '../../../util/createPlayerCraftingEntity';
import { createPlayerCombatEntity } from '../../../util/createPlayerCombatEntity';
import { useGameFlags } from '../../hooks/useGameFlags';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';

import { getFullItem } from '../../../util/getFullItem';
import { CraftingBuff } from '../../../types/craftingBuff';
import RecipeCraftingBuffs from './RecipeCraftingBuffs';
import CraftingLoadoutSelector from './CraftingLoadoutSelector';
import { deriveRecipeDifficulty, estimateRecipeStars } from '../../../util/deriveRecipeDifficulty';
import {
  applyProduction,
  calcPerfectionStacks,
  getMaxQualityTier,
  getMaxQualityBoost,
  getMaxStepsBoost,
  getMaxSublimeSteps,
  PERFECTION_BONUS_MULTIPLIER,
} from '../../../util/craftingUtils';
import {
  recipePerfectionEffect,
  getEffectivePerfectionEffect,
  showHarmonyQuantityBonus,
} from '../../../util/recipePerfectionEffect';

// Animation keyframes for gold stars only
const harmonyKeyframes = `
@keyframes harmonyShine {
  0% {
    filter: drop-shadow(0 0 5px rgba(255, 215, 0, 0.5));
  }
  50% {
    filter: drop-shadow(0 0 15px rgba(255, 255, 153, 0.8));
  }
  100% {
    filter: drop-shadow(0 0 5px rgba(255, 215, 0, 0.5));
  }
}
`;

const EMPTY_FAVOURITE_HARMONIES: RecipeHarmonyType[] = [];

// Inject keyframes into the document head once
if (typeof document !== 'undefined' && !document.getElementById('harmony-shine-keyframes')) {
  const style = document.createElement('style');
  style.id = 'harmony-shine-keyframes';
  style.innerHTML = harmonyKeyframes;
  document.head.appendChild(style);
}

interface Props {
  unlockedHarmonies: RecipeHarmonyType[];
  /** The item the augment applies to, used to preview granted stats + thresholds. */
  item: Item;
  /** The recipe being crafted, used to preview complexity + difficulty. */
  recipe: RecipeItem;
  /** In-game days the craft consumes. Shared across all harmonies. */
  days: number;
  /** Optional spirit stone cost charged by the crafting building. */
  craftingCost?: number;
  /** Active crafting bonuses (building/companion buffs) applied to the craft. */
  craftingBuffs?: CraftingBuff[];
  /** Name of the crafting room, if any, used to label the bonuses. */
  roomName?: string;
  /** When true, the recipe's output is the same regardless of which harmony is
   *  chosen (e.g. materials, reagents, pills). The dialog still appears so the
   *  player can pick which harmony to play the minigame with, but the header
   *  copy makes clear the result is not affected by the choice. */
  noUniqueReward?: boolean;
  onSelect: (harmony: RecipeHarmonyType) => void;
  /** When provided, the list ends with a basic (no harmony) craft entry. Omit
   *  when the craft is forced to be sublime. */
  onSelectBasic?: () => void;
  /** Item produced by a basic craft, previewed on the basic craft entry. */
  basicItem?: Item;
  onClose: () => void;
}

export const HarmonyCard: React.FC<{
  harmony: RecipeHarmonyType;
  item: Item;
  /** The recipe being crafted. When omitted, the crafting complexity/difficulty line is hidden. */
  recipe?: RecipeItem;
  /** Pre-built preview item shown on the right. Defaults to the item at max quality (crafting). */
  previewItem?: Item;
  /** Item the preview tooltip diffs against. Defaults to the passed item. */
  compareItem?: Item;
  /** When true, the card is non-interactive (greyed out) and shows the
   *  `disabledLabel` badge in the header. Used by the retarget dialog to
   *  display the item's currently selected harmony without letting the
   *  player pick it. */
  disabled?: boolean;
  /** Short label shown in the header when `disabled` is true. */
  disabledLabel?: string;
  /** Whether this harmony is saved as a player favourite. */
  isFavourite?: boolean;
  /** Toggle the player's favourite state for this harmony. */
  onToggleFavourite?: () => void;
  onSelect: () => void;
}> = ({
  harmony,
  item,
  recipe,
  previewItem,
  compareItem,
  disabled,
  disabledLabel,
  isFavourite,
  onToggleFavourite,
  onSelect,
}) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { flags } = useGameFlags();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const perTierEntries = Object.entries(getHarmonyPerTierStats(item.kind, harmony, item.realm));
  const statThreshold = getHarmonyStatThreshold(item.kind, harmony);
  const thresholds = resolveHarmonyUpgrades(item, harmony);
  const harmonyConfig = harmonyConfigs[harmony];
  const Icon = harmonyConfig.icon;

  // Sublime crafts scale completion + perfection by the chosen harmony's
  // complexity multiplier (see craftingSlice), so preview the complexity and
  // difficulty stars with that multiplier applied. Only shown while crafting.
  const complexityPreview = recipe
    ? (() => {
        const complexity = harmonyConfig.complexityMultiplier;
        const recipeStats = deriveRecipeDifficulty(recipe, flags);
        return {
          scaledCompletion: Math.round(recipeStats.completion * complexity),
          difficulty: estimateRecipeStars(recipe, getPlayerCraftingEntity(), flags, complexity),
        };
      })()
    : undefined;

  // The quality the preview assumes, i.e. the harmony taken to its ceiling.
  const previewEntity = createPlayerCraftingEntity(player, breakthrough, undefined, {
    includeEquipmentBuffsForPreview: true,
  });
  const previewRecipe = recipe ?? { realm: item.realm, sublimeItem: item };
  const previewQuality = getMaxQualityTier(
    previewRecipe,
    player.realm,
    getMaxQualityBoost(previewEntity),
  );

  const perfectionEffect = recipe
    ? getEffectivePerfectionEffect(recipe)
    : recipePerfectionEffect[item.kind];
  const stacksItem =
    !previewItem && perfectionEffect === 'stacks'
      ? {
          ...item,
          stacks: calcPerfectionStacks(
            item.stacks,
            getMaxSublimeSteps(previewRecipe, player.realm, getMaxStepsBoost(previewEntity)),
            2,
            getPlayerCraftingEntity().stats.production ?? 0,
          ),
        }
      : undefined;

  const quantityReward = !!recipe && showHarmonyQuantityBonus(recipe);
  const perTierReward = perTierEntries.length > 0 || quantityReward;

  const augmentedItem =
    previewItem ??
    getFullItem({
      ...item,
      stacks:
        stacksItem?.stacks ??
        applyProduction(item.stacks, getPlayerCraftingEntity().stats.production ?? 0),
      harmonyAugment:
        perfectionEffect === 'quality'
          ? {
              type: harmony,
              quality: previewQuality,
            }
          : undefined,
    });

  return (
    <Box sx={{ position: 'relative' }}>
      <GameButton
        onClick={onSelect}
        sx={{
          width: '100%',
          p: 1.5,
          textTransform: 'none',
          justifyContent: 'flex-start',
          alignItems: 'stretch',
          cursor: 'initial',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            pointerEvents: 'all',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              textAlign: 'left',
            }}
          >
            {/* Header. minHeight preserves the original compact layout at the
                default font size while letting the row grow when the player's
                font scale-up pushes the title + complexity line past 68px, so
                the complexity text is no longer clipped at larger sizes. */}
            <Box
              sx={{
                display: 'flex',
                gap: 1.25,
                minHeight: 68,
                flexShrink: 0,
              }}
            >
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>
                      {parseTooltipLine(t(harmonyConfigs[harmony].description))}
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    width: 70,
                    height: 70,
                    flexShrink: 0,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  style={{
                    border: `2px solid ${isDark ? '#d4af37' : '#8b6914'}`,
                    background: isDark
                      ? 'radial-gradient(circle, rgba(0,0,0,0.4), rgba(0,0,0,0.7))'
                      : 'radial-gradient(circle, rgba(255,248,235,0.6), rgba(255,248,235,0.85))',
                    boxShadow: isDark
                      ? 'inset 0 0 8px rgba(0,0,0,0.7)'
                      : 'inset 0 0 8px rgba(139,105,20,0.25)',
                  }}
                >
                  <Icon
                    sx={{
                      fontSize: 48,
                      strokeWidth: '1px',
                      filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
                    }}
                    style={{
                      color: harmonyConfig.iconColour,
                      stroke: harmonyConfig.iconBorderColour,
                    }}
                  />
                </Box>
              </GameTooltip>

              <Box
                sx={{
                  ml: 2,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Typography
                    sx={{
                      whiteSpace: 'nowrap',
                      fontFamily: 'fancyFont',
                      fontSize: '160%',
                    }}
                  >
                    {t(harmonyConfigs[harmony].name)}
                  </Typography>
                  {disabled && disabledLabel && (
                    <Box
                      sx={{
                        px: 1,
                        py: 0.25,
                        borderRadius: '4px',
                      }}
                      style={{
                        border: `1px solid ${isDark ? 'rgba(212,175,55,0.6)' : 'rgba(139,105,20,0.6)'}`,
                        background: isDark ? 'rgba(0,0,0,0.45)' : 'rgba(255,248,235,0.85)',
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: 'fancyFont',
                          fontSize: '70%',
                          opacity: 0.85,
                          whiteSpace: 'nowrap',
                        }}
                        style={{
                          color: isDark ? '#d4af37' : '#8b6914',
                        }}
                      >
                        {t(disabledLabel)}
                      </Typography>
                    </Box>
                  )}
                </Box>
                {complexityPreview && (
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <TooltipLine>
                          {parseTooltipLine(
                            t(
                              'The amount of <name>Completion</name> and <name>Perfection</name> required to craft and perfect the recipe. Based on your current statistics, this recipe is rated at a difficulty of <num>{difficulty}</num>.',
                              {
                                difficulty:
                                  complexityPreview.difficulty.base +
                                  complexityPreview.difficulty.perfect,
                              },
                            ),
                          )}
                        </TooltipLine>
                      </GameTooltipBox>
                    )}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {t('Complexity Requirement')}
                      </Typography>
                      <Typography
                        sx={{
                          whiteSpace: 'nowrap',
                          fontWeight: 600,
                        }}
                      >
                        {parseTooltipLine(
                          `<num>${formatNumber(complexityPreview.scaledCompletion)}</num>`,
                        )}
                      </Typography>
                    </Box>
                  </GameTooltip>
                )}
              </Box>
            </Box>

            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                pl: 1,
              }}
            >
              {/* Harmony Reward. Skipped entirely when the harmony grants
                  nothing per tier, so no empty star header is shown. */}
              {perTierReward && (
                <>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      mt: 1,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 0.5,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '70%',
                          opacity: 0.8,
                        }}
                      >
                        {quantityReward
                          ? parseTooltipLine(t('Per <num>100%</num>'))
                          : statThreshold === 1
                            ? t('Per ')
                            : parseTooltipLine(
                                t('Per <num>{threshold}</num>', {
                                  threshold: statThreshold,
                                }),
                              )}
                      </Typography>
                      {!quantityReward && (
                        <Star
                          sx={{
                            fontSize: '80%',
                            color: '#FFD700',
                            stroke: '#B8860B',
                            strokeWidth: '1.5px',
                            filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
                          }}
                        />
                      )}
                    </Box>
                    <Box
                      sx={{
                        height: '1px',
                        flexGrow: 1,
                      }}
                      style={{
                        background: isDark ? 'rgba(212,175,55,0.35)' : 'rgba(139,105,20,0.35)',
                      }}
                    />
                  </Box>

                  <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                    {!quantityReward ? (
                      perTierEntries.map(([statKey, value]) => (
                        <Typography
                          key={statKey}
                          sx={{
                            textAlign: 'left',
                            ml: 2,
                            fontSize: '92%',
                          }}
                        >
                          {parseTooltipLine(
                            t('<num>{sign}{value}{percentage}</num> {stat}', {
                              sign: unsignedCraftingStats.has(statKey as CraftingStatistic)
                                ? ''
                                : value >= 0
                                  ? '+'
                                  : '',
                              value:
                                value < 1 && value > 0
                                  ? formatNumber(value * 100)
                                  : formatNumber(value),
                              stat: statLabel(statKey),
                              percentage:
                                percentageCombatStats.has(statKey as CombatStatistic) ||
                                percentageCraftingStats.has(statKey as CraftingStatistic)
                                  ? '%'
                                  : '',
                            }),
                          )}
                        </Typography>
                      ))
                    ) : (
                      <Typography
                        sx={{
                          textAlign: 'left',
                          ml: 2,
                          fontSize: '92%',
                        }}
                      >
                        {parseTooltipLine(
                          t('<num>+{value}%</num> Quantity', {
                            value: formatNumber(PERFECTION_BONUS_MULTIPLIER * 100),
                          }),
                        )}
                      </Typography>
                    )}
                  </Box>
                </>
              )}

              {/* Thresholds */}
              {thresholds.map((e) => (
                <>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      mt: 1,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 0.5,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '70%',
                          opacity: 0.9,
                        }}
                      >
                        {parseTooltipLine(
                          t('Per <num>{threshold}</num>', {
                            threshold: e.threshold,
                          }),
                        )}
                      </Typography>
                      <Star
                        sx={{
                          fontSize: '80%',
                          color: '#FFD700',
                          stroke: '#B8860B',
                          strokeWidth: '1.5px',
                          filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
                        }}
                      />
                    </Box>
                    <Box
                      sx={{
                        height: '1px',
                        flexGrow: 1,
                      }}
                      style={{
                        background: isDark ? 'rgba(212,175,55,0.35)' : 'rgba(139,105,20,0.35)',
                      }}
                    />
                  </Box>

                  <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                    <Typography
                      sx={{
                        textAlign: 'left',
                        ml: 2,
                        fontSize: '92%',
                      }}
                    >
                      {parseTooltipLine(translateHarmonyUpgrade(e))}
                    </Typography>
                  </Box>
                </>
              ))}
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              pl: 6,
              pr: 4,
            }}
          >
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={stacksItem ?? augmentedItem}
                  equipped={undefined}
                  entity={createPlayerCombatEntity(player, breakthrough, flags)}
                  craftingEntity={getPlayerCraftingEntity()}
                  player={player}
                  compareItem={stacksItem ? undefined : (compareItem ?? item)}
                />
              )}
            >
              <Box>
                <ItemComponent item={stacksItem ?? augmentedItem} equipped={false} />
              </Box>
            </GameTooltip>
          </Box>
        </Box>
      </GameButton>
      {onToggleFavourite && (
        <GameIconButton
          aria-label={t(isFavourite ? 'Unfavourite' : 'Favourite')}
          tooltip={t(isFavourite ? 'Unfavourite' : 'Favourite')}
          onClick={onToggleFavourite}
          sx={{
            position: 'absolute',
            top: 7,
            right: 7,
            zIndex: 1,
            width: 36,
            height: 36,
            p: 0.5,
            color: isFavourite ? '#FFD700' : undefined,
          }}
        >
          {isFavourite ? <Star /> : <StarBorder />}
        </GameIconButton>
      )}
    </Box>
  );
};

/** The basic (no harmony) craft option shown at the end of the harmony list. */
const BasicCraftCard: React.FC<{
  item: Item;
  /** The recipe being crafted. When omitted, the complexity line is hidden. */
  recipe?: RecipeItem;
  isFavourite: boolean;
  onToggleFavourite: () => void;
  onSelect: () => void;
}> = ({ item, recipe, isFavourite, onToggleFavourite, onSelect }) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { flags } = useGameFlags();

  // A basic craft applies no complexity multiplier, so the requirement is the
  // recipe's base completion. Shown so the player can weigh it against the
  // scaled requirement on each harmony above.
  const completion = recipe
    ? Math.round(deriveRecipeDifficulty(recipe, flags).completion)
    : undefined;

  return (
    <Box sx={{ flexShrink: 0, position: 'relative' }}>
      <GameButton
        onClick={onSelect}
        sx={{
          width: '100%',
          p: 1.5,
          textTransform: 'none',
          justifyContent: 'flex-start',
          alignItems: 'stretch',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              textAlign: 'left',
              gap: 0.5,
            }}
          >
            <Typography sx={{ fontFamily: 'fancyFont', fontSize: '160%' }}>
              {t('Basic Craft')}
            </Typography>
            <Typography sx={{ opacity: 0.85 }}>
              {t('Craft without following a harmony. The craft is limited to a perfect result.')}
            </Typography>
            {completion !== undefined && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mt: 1,
                }}
              >
                <Typography
                  sx={{
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t('Complexity Requirement')}
                </Typography>
                <Typography
                  sx={{
                    whiteSpace: 'nowrap',
                    fontWeight: 600,
                  }}
                >
                  {parseTooltipLine(`<num>${formatNumber(completion)}</num>`)}
                </Typography>
              </Box>
            )}
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              pl: 6,
              pr: 4,
            }}
          >
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={item}
                  equipped={undefined}
                  entity={createPlayerCombatEntity(player, breakthrough, flags)}
                  craftingEntity={getPlayerCraftingEntity()}
                  player={player}
                  compareItem={undefined}
                />
              )}
            >
              <Box>
                <ItemComponent item={item} equipped={false} />
              </Box>
            </GameTooltip>
          </Box>
        </Box>
      </GameButton>
      <GameIconButton
        aria-label={t(isFavourite ? 'Unfavourite' : 'Favourite')}
        tooltip={t(isFavourite ? 'Unfavourite' : 'Favourite')}
        onClick={onToggleFavourite}
        sx={{
          position: 'absolute',
          top: 7,
          right: 7,
          zIndex: 1,
          width: 36,
          height: 36,
          p: 0.5,
          color: isFavourite ? '#FFD700' : undefined,
        }}
      >
        {isFavourite ? <Star /> : <StarBorder />}
      </GameIconButton>
    </Box>
  );
};

export const HarmonySelectDialog: React.FC<Props> = ({
  unlockedHarmonies,
  item,
  recipe,
  days,
  craftingCost,
  craftingBuffs,
  noUniqueReward,
  onSelect,
  onSelectBasic,
  basicItem,
  onClose,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const calendar = useSelector((state: RootState) => state.calendar);
  const money = useSelector((state: RootState) => state.inventory.money);
  const favouriteHarmonies = useSelector(
    (state: RootState) =>
      state.player.player.favouriteHarmonies ?? EMPTY_FAVOURITE_HARMONIES,
  );
  const favouriteBasicCraft = useSelector(
    (state: RootState) => state.player.player.favouriteBasicCraft ?? false,
  );
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Mirror the 30-day-month / 12-month-year rollover in `advanceDays` so the
  // previewed completion date matches what the game will set on confirm.
  const completionDay = calendar.day + days;
  const completionMonth = calendar.month + Math.floor((completionDay - 1) / 30);
  const completionYears = Math.floor((completionMonth - 1) / 12);
  const completionDate = {
    year: calendar.year + completionYears,
    month: ((completionMonth - 1) % 12) + 1,
    day: ((completionDay - 1) % 30) + 1,
  };

  const availableHarmonies = recipe.harmonyTypeOverride
    ? [recipe.harmonyTypeOverride]
    : unlockedHarmonies;
  const shownHarmonies = React.useMemo(
    () =>
      noUniqueReward || allHarmoniesHaveSameEffect(item)
        ? [...availableHarmonies]
        : filterEffectiveHarmonies(item, availableHarmonies),
    [item, availableHarmonies, noUniqueReward],
  );
  const sortedHarmonies = React.useMemo(
    () =>
      [...shownHarmonies].sort(
        (a, b) => Number(favouriteHarmonies.includes(b)) - Number(favouriteHarmonies.includes(a)),
      ),
    [shownHarmonies, favouriteHarmonies],
  );

  const hasCost = craftingCost !== undefined && craftingCost > 0;
  const canAfford = !hasCost || money >= craftingCost;

  return (
    <GameDialog
      id="harmony-select"
      showBackdrop
      onClose={onClose}
      width="md"
      height="80vh"
      title={t('Choose a Harmony')}
      removePad
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            px: 10,
            pt: 4,
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              opacity: 0.9,
            }}
          >
            {noUniqueReward
              ? t(
                  'A harmony is the discipline you follow to hold the craft in balance. For this recipe it produces the same result regardless of which harmony you choose. Pick whichever one you prefer.',
                )
              : t(
                  'A harmony is the discipline you follow to hold the craft in balance. Each one plays out differently and grants a unique reward to the final item. Choose the harmony you wish to follow.',
                )}
          </Typography>

          {/* Let the player switch loadouts here too: a harmony often reveals
              that a different loadout suits the item better, and the loadout is
              only locked in when a harmony is chosen. */}
          <Box
            sx={{
              mt: 1.5,
            }}
          >
            <CraftingLoadoutSelector />
          </Box>

          <Box
            sx={{
              height: '1px',
              mt: 2,
            }}
            style={{
              background: isDark ? 'rgba(212,175,55,0.35)' : 'rgba(139,105,20,0.35)',
            }}
          />

          <Box
            sx={{
              display: 'flex',
              gap: 8,
              mt: 2,
              mb: '-10px',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                alignItems: 'center',
              }}
            >
              <Typography
                sx={{
                  fontFamily: 'fancyFont',
                  color: '#d4af37',
                  fontSize: '120%',
                  whiteSpace: 'nowrap',
                }}
              >
                {t('Required Time:')}
              </Typography>
              <Typography sx={{ whiteSpace: 'nowrap' }}>
                {t('{days} [[{days} | 1 : day | days]]', { days })}
              </Typography>
              <Typography
                sx={{
                  ml: 2,
                  alignSelf: 'center',
                  opacity: 0.75,
                  fontSize: '80%',
                  whiteSpace: 'nowrap',
                }}
              >
                {parseTooltipLine(
                  t('Completes Year {year}, Month {month}, Day {day}', {
                    year: String(completionDate.year),
                    month: String(completionDate.month),
                    day: String(completionDate.day),
                  }),
                )}
              </Typography>
            </Box>

            {hasCost && (
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                }}
              >
                <Typography sx={{ fontFamily: 'fancyFont', color: '#d4af37', fontSize: '120%' }}>
                  {t('Cost')}
                </Typography>
                <Typography
                  sx={{
                    alignSelf: 'center',
                    whiteSpace: 'nowrap',
                  }}
                  style={{
                    color: canAfford ? 'inherit' : '#ef5350',
                  }}
                >
                  {parseTooltipLine(
                    t('<num>{cost}</num> spirit stones', {
                      cost: formatNumber(craftingCost),
                      held: formatNumber(money),
                    }),
                  )}
                </Typography>
              </Box>
            )}
          </Box>

          {craftingBuffs && craftingBuffs.length > 0 && (
            <RecipeCraftingBuffs craftingBuffs={craftingBuffs} />
          )}
        </Box>

        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            alignContent: 'center',
            gap: 2,
            mt: 2,
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              gap: 2,
              px: 8,
            }}
          >
            {onSelectBasic && basicItem && favouriteBasicCraft && (
              <>
                <BasicCraftCard
                  item={basicItem}
                  recipe={recipe}
                  isFavourite
                  onToggleFavourite={() => dispatch(toggleBasicCraftFavourite())}
                  onSelect={onSelectBasic}
                />
                <Box
                  sx={{ height: '1px', flexShrink: 0 }}
                  style={{
                    background: isDark ? 'rgba(212,175,55,0.35)' : 'rgba(139,105,20,0.35)',
                  }}
                />
              </>
            )}
            {sortedHarmonies.map((harmony) => (
              <HarmonyCard
                key={harmony}
                harmony={harmony}
                item={item}
                recipe={recipe}
                isFavourite={favouriteHarmonies.includes(harmony)}
                onToggleFavourite={() => dispatch(toggleHarmonyFavourite(harmony))}
                onSelect={() => onSelect(recipe.harmonyTypeOverride ?? harmony)}
              />
            ))}
            {onSelectBasic && basicItem && !favouriteBasicCraft && (
              <>
                <Box
                  sx={{
                    height: '1px',
                    flexShrink: 0,
                  }}
                  style={{
                    background: isDark ? 'rgba(212,175,55,0.35)' : 'rgba(139,105,20,0.35)',
                  }}
                />
                <BasicCraftCard
                  item={basicItem}
                  recipe={recipe}
                  isFavourite={false}
                  onToggleFavourite={() => dispatch(toggleBasicCraftFavourite())}
                  onSelect={onSelectBasic}
                />
              </>
            )}
            <Box
              sx={{
                height: '50px',
                minHeight: '50px',
              }}
            />
          </Box>
        </Box>
      </Box>
    </GameDialog>
  );
};
