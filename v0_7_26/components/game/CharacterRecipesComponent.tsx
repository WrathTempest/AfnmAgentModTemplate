import { cssVariableStyle } from '../../util/inlineStyles';
import { Star } from '@mui/icons-material';
import { Box, Tab, Typography } from '@mui/material';
import { ReactNode, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { recipeListItem } from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import { addItem, removeItem, removeStorageItemBatch } from '../../store/slices/inventorySlice';
import { recordManifestationConsumption } from '../../store/slices/manifestation/recordManifestationConsumption';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { Item, ItemKind, RecipeItem, itemKindPluralToName, itemKinds } from '../../types/item';
import { Realm, RealmProgress, realms } from '../../types/realm';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import {
  getRealmCraftSkillMult,
  applyRecipeIngredientsHook,
  estimateProgressFromStats,
  deriveRecipeDifficulty,
} from '../../util/deriveRecipeDifficulty';
import { GameDialog } from './GameDialog';
import { GameTooltip } from '../tooltip/GameTooltip';
import ItemComponent from './ItemComponent';
import { GameButton } from '../mui/GameButton';
import TutorialWrapper from '../tutorial/TutorialWrapper';
import { RealmGroupHeader } from './RealmGroupHeader';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import { usePlaySfx } from '../audio/usePlaySfx';
import { setRecipeFilter } from '../../store/slices/characterUiPreferencesSlice';
import {
  expectedControlPerMeridian,
  expectedIntensityPerMuscle,
  expectedPoolPerDantian,
  expectedPoolPerFlesh,
} from '../../types/stat';
import { getExpectedPhysicalStat, getScaledStat } from '../../util/entityUtils';
import Prando from 'prando';
import { rarityToColour } from '../../types/rarity';
import { ScrollableTabs } from '../mui/ScrollableTabs';
import { groupRecipes } from '../../util/groupItems';
import GestureGroupedVirtuoso from '../mui/GestureGroupedVirtuoso';
import { useGameFlags } from '../hooks/useGameFlags';
import { t } from '../../util/translation';
import { getFullItem } from '../../util/getFullItem';
import { getRecipeDisplayItem } from '../../util/recipeDisplayItem';
import { cauldrons } from '../../data/items/cauldron/cauldrons';
import { flames } from '../../data/items/flames/flames';
import {
  countIngredientAcrossVariants,
  removeIngredientAcrossVariants,
} from '../../util/ingredientVariants';

import { getHarmonyOrder, harmonyConfigs } from '../../harmony';
import {
  getEffectivePerfectionEffect,
  recipePerfectionEffect,
} from '../../util/recipePerfectionEffect';
import { shouldStampCraftedHarmony } from '../../util/harmonyAugment';

const getSuccessChance = (
  characterName: string,
  recipe: RecipeItem,
  realm: Realm,
  realmProgress: RealmProgress,
  craftingPower: number,
  gameFlags: Record<string, number>,
) => {
  const availableCauldrons = cauldrons.filter((c) => c.realm === realm);
  const rng = new Prando(characterName);
  const equippedCauldron =
    availableCauldrons.length > 0
      ? availableCauldrons[rng.nextInt(0, availableCauldrons.length - 1)]
      : undefined;

  const availableFlames = flames.filter((f) => f.realm === realm);
  const equippedFlame =
    availableFlames.length > 0
      ? availableFlames[rng.nextInt(0, availableFlames.length - 1)]
      : undefined;

  const craftingPowerMult = 1 + craftingPower / 7.5;

  const qiPool =
    getExpectedPhysicalStat(realm) * (expectedPoolPerDantian + expectedPoolPerFlesh) +
    ((equippedCauldron?.stats?.maxpool ?? 0) + (equippedFlame?.stats?.maxpool ?? 0)) *
      (1 + 0.1 * realms.indexOf(realm));

  const intensity =
    getScaledStat(realm, realmProgress, expectedIntensityPerMuscle) *
      getRealmCraftSkillMult(realm, realmProgress) *
      craftingPowerMult +
    ((equippedCauldron?.stats?.intensity ?? 0) + (equippedFlame?.stats?.intensity ?? 0)) *
      (1 + 0.1 * realms.indexOf(realm));

  const control =
    getScaledStat(realm, realmProgress, expectedControlPerMeridian) *
      getRealmCraftSkillMult(realm, realmProgress) *
      craftingPowerMult +
    ((equippedCauldron?.stats?.control ?? 0) + (equippedFlame?.stats?.control ?? 0)) *
      (1 + 0.1 * realms.indexOf(realm));

  const totalProgress = estimateProgressFromStats(
    recipe,
    qiPool,
    intensity,
    control,
    realm,
    gameFlags,
  );
  const recipeStats = deriveRecipeDifficulty(recipe, gameFlags);

  const completionPercent = Math.floor((totalProgress / recipeStats.completion) * 100);
  const perfectionPercent = Math.floor(
    (totalProgress / (recipeStats.completion + recipeStats.perfection)) * 100,
  );

  const sublime = Math.floor(perfectionPercent * 0.3);
  const item = recipe.sublimeItem;
  const harmonies =
    sublime > 100 &&
    item &&
    recipePerfectionEffect[item.kind] === 'quality' &&
    getEffectivePerfectionEffect(recipe) === 'quality'
      ? getHarmonyOrder().filter(
          (type) =>
            gameFlags[harmonyConfigs[type].unlockFlag] >= 1 &&
            shouldStampCraftedHarmony(item, type),
        )
      : [];
  const excess = harmonies.length ? sublime - 100 : 0;
  return {
    harmonies,
    guaranteedQuality: Math.floor(excess / 100),
    extraQualityChance: excess % 100,
    basic: Math.min(completionPercent, 100),
    perfect: Math.min(perfectionPercent, 100),
    sublime: Math.min(sublime, 100),
  };
};

const renderSuccess = (success: number) => {
  return (
    <b
      style={{
        color: success > 70 ? 'lime' : success > 50 ? 'orange' : 'rgb(255, 100, 100)',
        textShadow:
          '-1px 1px 0 rgba(0,0,0,1), 1px 1px 0 rgba(0,0,0,1), 1px -1px 0 rgba(0,0,0,1), -1px -1px 0 rgba(0,0,0,1)',
      }}
    >
      {success}%
    </b>
  );
};

const renderSublimeChance = (success: ReturnType<typeof getSuccessChance>) => (
  <>
    {renderSuccess(success.sublime)}
    {success.guaranteedQuality > 0 && ` +${success.guaranteedQuality}★`}
    {success.extraQualityChance > 0 && ` +1★ (${success.extraQualityChance}%)`}
  </>
);

interface RecipeRowProps {
  characterName: string;
  recipe: RecipeItem;
  craftingPower: number;
  realm: Realm;
  realmProgress: RealmProgress;
}

const RecipeRow: React.FC<RecipeRowProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const { flags } = useGameFlags();

  const player = useSelector((state: RootState) => state.player);
  const success = getSuccessChance(
    props.characterName,
    props.recipe,
    props.realm,
    props.realmProgress,
    props.craftingPower,
    flags,
  );

  const displayItem = getRecipeDisplayItem(props.recipe);

  return (
    <Box
      key={props.recipe.name}
      sx={{
        p: 1,
        display: 'flex',
        flexGrow: 1,
        maxWidth: '100%',
      }}
    >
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
        <Box>
          <ItemComponent item={displayItem} equipped={false} />
        </Box>
      </GameTooltip>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          ml: 2,
          justifyContent: 'center',
          flexGrow: 1,
          overflow: 'hidden',
        }}
      >
        <Typography
          sx={{
            fontSize: '110%',
            fontWeight: 600,
          }}
        >
          {t(props.recipe.displayName ?? props.recipe.name)}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            mr: 2,
          }}
        >
          <Typography>
            {t('Normal', {}, 'recipeCraftTier')}: {renderSuccess(success.basic)}
          </Typography>
          <Typography>
            {t('Perfect')}: {renderSuccess(success.perfect)}
          </Typography>
          {props.recipe.sublimeItem && (
            <Typography>
              {t('Sublime')}: {renderSublimeChance(success)}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};

interface CharacterRecipesComponentProps {
  characterName: string;
  recipes: RecipeItem[];
  craftingPower: number;
  realm: Realm;
  realmProgress: RealmProgress;
}

export const CharacterRecipesComponent: React.FC<CharacterRecipesComponentProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();

  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const recipeFilters = useSelector(
    (state: RootState) => state.characterUiPreferences.recipeFilters,
  );

  const { flags } = useGameFlags();

  const storedSelected = recipeFilters.selectedRecipe;

  const [selected, setSelectedInternal] = useState<RecipeItem | undefined>(undefined);

  const setSelected = (recipe: RecipeItem | undefined) => {
    setSelectedInternal(recipe);
    dispatch(
      setRecipeFilter({
        filterKey: 'selectedRecipe',
        value: recipe ? recipe.name : '',
      }),
    );
  };

  const [craftState, setCraftState] = useState<
    'normal' | 'perfect' | 'sublime' | 'failed' | undefined
  >(undefined);
  const [craftRecipe, setCraftRecipe] = useState<RecipeItem | undefined>(undefined);
  const [animComplete, setAnimComplete] = useState<boolean>(false);

  const attemptCraft = (recipe: RecipeItem, success: ReturnType<typeof getSuccessChance>) => {
    let state: 'normal' | 'perfect' | 'failed' | 'sublime' = 'failed';

    const rng = new Prando();
    let resultRecipe = recipe;
    if (recipe.sublimeItem && rng.nextInt(0, 100) <= success.sublime) {
      const quality =
        success.guaranteedQuality +
        Number(success.extraQualityChance > 0 && rng.nextInt(1, 100) <= success.extraQualityChance);
      if (quality > 0) {
        const type = success.harmonies[rng.nextInt(0, success.harmonies.length - 1)];
        resultRecipe = {
          ...recipe,
          sublimeItem: getFullItem({ ...recipe.sublimeItem, harmonyAugment: { type, quality } }),
        };
      }
      state = 'sublime';
    } else if (rng.nextInt(0, 100) <= success.perfect) {
      state = 'perfect';
    } else if (rng.nextInt(0, 100) <= success.basic) {
      state = 'normal';
    }

    if (state === 'failed') {
      setTimeout(() => playSfx('CraftFail'), 250);
    } else if (state === 'perfect' || state === 'sublime') {
      setTimeout(() => playSfx('CraftSuccess'), 500);
      for (let i = 0; i < 5; i++) {
        setTimeout(
          () => {
            playSfx('PerfectCraft');
          },
          i * 100 + 500,
        );
      }
    } else if (state === 'normal') {
      setTimeout(() => playSfx('CraftSuccess'), 500);
    }

    setAnimComplete(false);
    setCraftRecipe(resultRecipe);
    setCraftState(state);

    setTimeout(() => {
      setAnimComplete(true);
    }, 1500);
  };

  const [category, setCategory] = useState<'all' | ItemKind>('all');

  const recipes: RecipeItem[] = props.recipes
    .map((e) => {
      const baseRecipe = getFullItem(e);
      if (baseRecipe.kind !== 'recipe') {
        return undefined;
      }

      const modifiedRecipe = applyRecipeIngredientsHook(baseRecipe, flags);
      return modifiedRecipe;
    })
    .filter((e) => e !== undefined) as RecipeItem[];

  useEffect(() => {
    setSelectedInternal(recipes.find((e) => e.name === storedSelected) as RecipeItem);
  }, []);

  const categories = new Set<string>();
  for (const recipe of recipes) {
    // Match the item groupRecipes filters on, and fall back through the display
    // tiers when a modded or corrupt recipe has lost its preferred result, so
    // the recipe can't crash the category tabs before the list renders.
    const categoryItem = getRecipeDisplayItem(recipe);
    if (categoryItem) {
      categories.add(categoryItem.kind);
    }
  }

  const createSelected = () => {
    if (!selected) {
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <i>{t('No recipe selected')}</i>
        </Box>
      );
    }

    // Apply onModifyRecipeIngredients hook to allow mods to modify recipe ingredients
    const modifiedSelected = applyRecipeIngredientsHook(selected, flags);
    const success = getSuccessChance(
      props.characterName,
      selected,
      props.realm,
      props.realmProgress,
      props.craftingPower,
      flags,
    );

    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          mx: 3,
        }}
      >
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '200%',
            fontWeight: 600,
          }}
        >
          {t(modifiedSelected.name)}
        </Typography>

        <Box
          sx={{
            flexGrow: 1,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              overflowX: 'hidden',
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
                mt: 1,
              }}
            >
              {t(modifiedSelected.description)}
            </Typography>

            <Typography
              sx={{
                fontSize: '150%',
                fontWeight: 600,
                mt: 1,
              }}
            >
              {t('Ingredients')}
            </Typography>
            {modifiedSelected.ingredients.map((e) => {
              const quantity = Math.ceil(e.quantity * 1.5);
              return (
                <Box
                  key={e.item.name}
                  sx={{
                    display: 'flex',
                    ml: 2,
                    mt: 1,
                  }}
                >
                  <GameTooltip
                    provider={() => (
                      <ItemTooltip
                        item={e.item}
                        equipped={undefined}
                        entity={getPlayerCombatEntity()}
                        craftingEntity={getPlayerCraftingEntity()}
                        player={player}
                      />
                    )}
                  >
                    <Box>
                      <ItemComponent item={e.item} equipped={false} />
                    </Box>
                  </GameTooltip>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      ml: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '120%',
                        fontWeight: 600,
                      }}
                    >
                      {t(e.item.name)}
                    </Typography>
                    <Typography
                      style={{
                        color:
                          (inventory.items.find((i) => i.name === e.item.name)?.stacks ?? 0) <
                          quantity
                            ? 'darkred'
                            : 'darkgreen',
                      }}
                    >
                      {t('x{quantity} ({held} held)', {
                        quantity,
                        held: inventory.items.find((i) => i.name === e.item.name)?.stacks ?? 0,
                      })}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        <Typography
          sx={{
            fontSize: '150%',
            fontWeight: 600,
            mt: 1,
          }}
        >
          {t('Produces')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              display: 'flex',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 0.5,
              }}
            >
              <GameTooltip
                provider={() => (
                  <ItemTooltip
                    item={modifiedSelected.baseItem}
                    equipped={undefined}
                    entity={getPlayerCombatEntity()}
                    craftingEntity={getPlayerCraftingEntity()}
                    player={player}
                  />
                )}
              >
                <Box>
                  <ItemComponent item={selected.baseItem} equipped={false} />
                </Box>
              </GameTooltip>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                ml: 1,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                }}
              >
                {t('Normal', {}, 'recipeCraftTier')}
              </Typography>
              <Typography
                sx={{
                  fontSize: '90%',
                  opacity: 0.7,
                }}
              >
                {t('{held} held', {
                  held:
                    inventory.items.find((e) => e.name === modifiedSelected.baseItem.name)
                      ?.stacks ?? 0,
                })}
              </Typography>
              <Typography>{renderSuccess(success.basic)}</Typography>
            </Box>
          </Box>

          <Box
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              display: 'flex',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 0.5,
              }}
            >
              <GameTooltip
                provider={() => (
                  <ItemTooltip
                    item={modifiedSelected.perfectItem}
                    equipped={undefined}
                    entity={getPlayerCombatEntity()}
                    craftingEntity={getPlayerCraftingEntity()}
                    player={player}
                  />
                )}
              >
                <Box>
                  <ItemComponent item={modifiedSelected.perfectItem} equipped={false} />
                </Box>
              </GameTooltip>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                ml: 1,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                }}
              >
                {t('Perfect')}
              </Typography>
              <Typography
                sx={{
                  fontSize: '90%',
                  opacity: 0.7,
                }}
              >
                {t('{held} held', {
                  held:
                    inventory.items.find((e) => e.name === modifiedSelected.perfectItem.name)
                      ?.stacks ?? 0,
                })}
              </Typography>
              <Typography>{renderSuccess(success.perfect)}</Typography>
            </Box>
          </Box>

          {modifiedSelected.sublimeItem && (
            <Box
              sx={{
                flexGrow: 1,
                flexBasis: 0,
                display: 'flex',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 0.5,
                }}
              >
                <GameTooltip
                  provider={() => (
                    <ItemTooltip
                      item={modifiedSelected.sublimeItem!}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player}
                    />
                  )}
                >
                  <Box>
                    <ItemComponent item={modifiedSelected.sublimeItem} equipped={false} />
                  </Box>
                </GameTooltip>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  ml: 1,
                }}
              >
                <Typography
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {t('Sublime')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '90%',
                    opacity: 0.7,
                  }}
                >
                  {t('{held} held', {
                    held:
                      inventory.items.find((e) => e.name === modifiedSelected.sublimeItem?.name)
                        ?.stacks ?? 0,
                  })}
                </Typography>
                <Typography>{renderSublimeChance(success)}</Typography>
              </Box>
            </Box>
          )}
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            mt: 5,
          }}
        >
          <GameButton
            onClick={() => {
              for (const ingredient of modifiedSelected.ingredients) {
                const stacks = Math.ceil(ingredient.quantity * 1.5);
                // Use the variant-aware helper so the attempt-craft button also
                // accepts + and S variants of the ingredient (issue #8014).
                const itemsToRemove = removeIngredientAcrossVariants(
                  inventory,
                  ingredient.item.name,
                  stacks,
                );
                for (const removal of itemsToRemove) {
                  if (removal.source === 'inventory') {
                    dispatch(removeItem(removal.item));
                  } else if (removal.source === 'storage') {
                    dispatch(removeStorageItemBatch([removal.item]));
                  }
                }
                dispatch(recordManifestationConsumption(ingredient.item.name, stacks));
              }
              attemptCraft(modifiedSelected, success);
              playSfx('Confirm');
            }}
            disabled={Boolean(
              modifiedSelected.ingredients.find(
                (e) =>
                  // Count across the base + + + S variants so the button is
                  // enabled when the player has the ingredient in a higher tier.
                  countIngredientAcrossVariants(inventory, e.item.name) <
                  Math.ceil(e.quantity * 1.5),
              ),
            )}
          >
            {t('Attempt Craft')}
          </GameButton>
        </Box>
      </Box>
    );
  };

  const renderFailedMaterial = (materialImg: string, angle: number) => {
    return (
      <>
        <Box
          style={{
            transform: `translate3d(-50%, -50%, 0) rotate3d(0,0,1,${angle}turn)`,
          }}
          sx={{
            position: 'absolute',
          }}
        >
          <Box
            sx={{
              width: '100px',
              height: '100px',
              position: 'relative',
              animation: 'materialMerge 1.5s forwards',

              '@keyframes materialMerge': {
                '0%': {
                  transform: 'translate3d(30vw, 0, 0)',
                  opacity: 0,
                },
                '10%': {
                  opacity: 1,
                },
                '70%': {
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate3d(0, 0, 0)',
                  opacity: 0,
                },
              },
            }}
          >
            <Box
              component="img"
              src={materialImg}
              sx={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                objectFit: 'contain',
                clipPath: 'polygon(0 100%, 100% 100%, 100% 75%, 0 21%)',
                animation: 'breakBottom 1.5s linear forwards',

                '@keyframes breakBottom': {
                  '0%, 30%': {
                    transform: 'translate3d(0px, 0px, 0)',
                  },
                  '100%': {
                    transform: 'translate3d(15px, 15px, 0) skew(21deg)',
                  },
                },
              }}
            />
            <Box
              component="img"
              src={materialImg}
              sx={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                objectFit: 'contain',
                clipPath: 'polygon(0 0, 100% 0%, 100% 75%, 0 21%)',
                animation: 'breakTop 1.5s linear forwards',

                '@keyframes breakTop': {
                  '0%, 30%': {
                    transform: 'translate3d(0px, 0px, 0)',
                  },
                  '100%': {
                    transform: 'translate3d(15px, -15px, 0) skew(-21deg)',
                  },
                },
              }}
            />
          </Box>
        </Box>
      </>
    );
  };

  const createFailBody = () => {
    if (!craftRecipe) {
      return null;
    }

    if (!animComplete) {
      return (
        <Box
          sx={{
            position: 'relative',
            alignSelf: 'center',
          }}
        >
          {renderFailedMaterial(
            craftRecipe.ingredients[0 % craftRecipe.ingredients.length].item.icon,
            0,
          )}
          {renderFailedMaterial(
            craftRecipe.ingredients[1 % craftRecipe.ingredients.length].item.icon,
            0.33,
          )}
          {renderFailedMaterial(
            craftRecipe.ingredients[2 % craftRecipe.ingredients.length].item.icon,
            0.66,
          )}
        </Box>
      );
    }

    return (
      <>
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '150%',
            fontWeight: 600,
          }}
        >
          {t('Craft failed')}
        </Typography>
        <GameButton
          onClick={() => {
            playSfx('DialogClose');
            setCraftState(undefined);
            setCraftRecipe(undefined);
            setAnimComplete(false);
          }}
        >
          {t('Close')}
        </GameButton>
      </>
    );
  };

  const getSparkles = () => {
    const rng = new Prando('perfection');
    const output: ReactNode[] = [];

    for (let i = 0; i < 20; i++) {
      const angle = rng.next(0, 1);
      const scale = rng.next(0.8, 1.1);
      output.push(
        <Box
          sx={{
            position: 'absolute',
            width: '10px',
            height: '10px',
            top: '50%',
            left: '50%',
          }}
          style={{
            transform: `rotate3d(0,0,1,${angle}turn) scale3d(${scale},${scale},1)`,
          }}
        >
          <Star
            sx={{
              animation: '1.5s sparkleFly',
              color: 'gold',
              '@keyframes sparkleFly': {
                '0%, 59%': {
                  opacity: 0,
                },
                '60%': {
                  transform: `translate3d(5vw, 0, 0) scale3d(0.5,0.5,1)`,
                  opacity: 1,
                },
                '100%': {
                  transform: `translate3d(25vw, 0, 0) scale3d(0.8,0.8,1)`,
                  opacity: 0,
                },
              },
            }}
          />
        </Box>,
      );
    }

    return output;
  };

  const getPerfectShockwave = () => {
    return (
      <>
        {getSparkles()}
        <Box
          sx={{
            position: 'absolute',
            transform: 'translate3d(-50%, -50%, 0)',
          }}
        >
          <Box
            sx={{
              borderRadius: '50%',
              width: '100px',
              height: '100px',
              border: '20px solid white',
              animation: '1.5s perfectShockwave',
              filter: 'blur(1px)',
              opacity: 0,
              '@keyframes perfectShockwave': {
                '0%, 59%': {
                  transform: 'scale3d(0.5, 0.5, 1)',
                  opacity: 0,
                },
                '60%': {
                  transform: 'scale3d(0.5, 0.5, 1)',
                  opacity: 0.4,
                },
                '100%': {
                  transform: 'scale3d(5, 5, 1)',
                  opacity: 0,
                },
              },
            }}
          />
        </Box>
      </>
    );
  };

  const renderMaterial = (materialImg: string, craftItem: Item, angle: number) => {
    return (
      <>
        <Box
          style={{
            transform: `translate3d(-50%, -50%, 0) rotate3d(0,0,1,${angle}turn)`,
          }}
          sx={{
            position: 'absolute',
          }}
        >
          <Box
            component="img"
            src={materialImg}
            sx={{
              width: '100px',
              height: '100px',
              objectFit: 'contain',
              animation: 'materialMerge 1.5s forwards',

              '@keyframes materialMerge': {
                '0%': {
                  transform: 'translate3d(30vw, 0, 0)',
                  opacity: 0,
                },
                '10%': {
                  opacity: 1,
                },
                '70%': {
                  opacity: 1,
                  filter: 'blur(0px)',
                },
                '100%': {
                  transform: 'translate3d(0, 0, 0)',
                  filter: 'blur(25px) contrast(200%)',
                  opacity: 0,
                },
              },
            }}
          />
        </Box>
        <Box
          style={{
            background: rarityToColour[craftItem.rarity],
          }}
          sx={{
            width: '100px',
            height: '100px',
            position: 'absolute',
            borderRadius: '50%',
            filter: 'blur(25px)',
            animation: 'craftfadeIn 1.5s linear forwards',
            transform: 'translate3d(-50%, -50%, 0)',
            opacity: 0,

            '@keyframes craftfadeIn': {
              '0%, 60%': {
                opacity: 0,
              },
              '90%,100%': {
                opacity: 1,
              },
            },
          }}
        />
      </>
    );
  };

  const createNormalBody = () => {
    if (!craftRecipe) {
      return null;
    }

    if (!animComplete) {
      return (
        <Box
          sx={{
            position: 'relative',
            alignSelf: 'center',
          }}
        >
          {renderMaterial(
            craftRecipe.ingredients[0 % craftRecipe.ingredients.length].item.icon,
            craftRecipe.baseItem,
            0,
          )}
          {renderMaterial(
            craftRecipe.ingredients[1 % craftRecipe.ingredients.length].item.icon,
            craftRecipe.baseItem,
            0.33,
          )}
          {renderMaterial(
            craftRecipe.ingredients[2 % craftRecipe.ingredients.length].item.icon,
            craftRecipe.baseItem,
            0.66,
          )}
        </Box>
      );
    }

    return (
      <>
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '150%',
            fontWeight: 600,
          }}
        >
          {t('Craft Success')}
        </Typography>
        <GameTooltip
          provider={() => (
            <ItemTooltip
              item={craftRecipe.baseItem}
              equipped={undefined}
              entity={getPlayerCombatEntity()}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <ItemComponent item={craftRecipe.baseItem} equipped={false} />
          </Box>
        </GameTooltip>
        <GameButton
          onClick={() => {
            dispatch(addItem(craftRecipe.baseItem));
            playSfx('TakeItem');
            setCraftState(undefined);
            setCraftRecipe(undefined);
            setAnimComplete(false);
          }}
        >
          {t('Take item')}
        </GameButton>
      </>
    );
  };

  const createPerfectBody = () => {
    if (!craftRecipe) {
      return null;
    }

    if (!animComplete) {
      return (
        <Box
          sx={{
            position: 'relative',
            alignSelf: 'center',
          }}
        >
          {getPerfectShockwave()}
          {renderMaterial(
            craftRecipe.ingredients[0 % craftRecipe.ingredients.length].item.icon,
            craftRecipe.perfectItem,
            0,
          )}
          {renderMaterial(
            craftRecipe.ingredients[1 % craftRecipe.ingredients.length].item.icon,
            craftRecipe.perfectItem,
            0.33,
          )}
          {renderMaterial(
            craftRecipe.ingredients[2 % craftRecipe.ingredients.length].item.icon,
            craftRecipe.perfectItem,
            0.66,
          )}
        </Box>
      );
    }

    return (
      <>
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '150%',
            fontWeight: 600,
          }}
        >
          {t('Perfect craft!')}
        </Typography>
        <GameTooltip
          provider={() => (
            <ItemTooltip
              item={craftRecipe.perfectItem}
              equipped={undefined}
              entity={getPlayerCombatEntity()}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <ItemComponent item={craftRecipe.perfectItem} equipped={false} />
          </Box>
        </GameTooltip>
        <GameButton
          onClick={() => {
            dispatch(addItem(craftRecipe.perfectItem));
            playSfx('TakeItem');
            setCraftState(undefined);
            setCraftRecipe(undefined);
            setAnimComplete(false);
          }}
        >
          {t('Take item')}
        </GameButton>
      </>
    );
  };

  const createSublimeBody = () => {
    const sublimeItem = craftRecipe?.sublimeItem;
    if (!sublimeItem) {
      return null;
    }

    if (!animComplete) {
      return (
        <Box
          sx={{
            position: 'relative',
            alignSelf: 'center',
          }}
        >
          {getPerfectShockwave()}
          {renderMaterial(
            craftRecipe.ingredients[0 % craftRecipe.ingredients.length].item.icon,
            sublimeItem,
            0,
          )}
          {renderMaterial(
            craftRecipe.ingredients[1 % craftRecipe.ingredients.length].item.icon,
            sublimeItem,
            0.33,
          )}
          {renderMaterial(
            craftRecipe.ingredients[2 % craftRecipe.ingredients.length].item.icon,
            sublimeItem,
            0.66,
          )}
        </Box>
      );
    }

    return (
      <>
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '150%',
            fontWeight: 600,
          }}
        >
          {t('Sublime craft!')}
        </Typography>
        <GameTooltip
          provider={() => (
            <ItemTooltip
              item={sublimeItem}
              equipped={undefined}
              entity={getPlayerCombatEntity()}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <ItemComponent item={sublimeItem} equipped={false} />
          </Box>
        </GameTooltip>
        <GameButton
          onClick={() => {
            dispatch(addItem(sublimeItem));
            playSfx('TakeItem');
            setCraftState(undefined);
            setCraftRecipe(undefined);
            setAnimComplete(false);
          }}
        >
          {t('Take item')}
        </GameButton>
      </>
    );
  };

  const createSuccessDialog = () => {
    if (!craftState) {
      return null;
    }

    return (
      <GameDialog id="character-recipes-craft-result" showBackdrop width="sm" height="50vh">
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '50px',
          }}
        >
          {craftState === 'failed' && createFailBody()}
          {craftState === 'normal' && createNormalBody()}
          {craftState === 'perfect' && createPerfectBody()}
          {craftState === 'sublime' && createSublimeBody()}
        </Box>
      </GameDialog>
    );
  };

  const groupedRecipes = groupRecipes(recipes, player.realm, category);

  return (
    <>
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <ScrollableTabs
          value={category}
          onChange={(e, val) => {
            setCategory(val);
            playSfx('ChangeTab');
          }}
          textColor="secondary"
          indicatorColor="secondary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab
            label={
              <Typography
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  fontWeight: 600,
                }}
              >
                {t('All')}
              </Typography>
            }
            value="all"
          />
          {itemKinds
            .filter((e) => categories.has(e))
            .map((e) => (
              <Tab
                key={e}
                label={
                  <Typography
                    onMouseEnter={() => playSfx('Hover')}
                    sx={{
                      fontWeight: 600,
                    }}
                  >
                    {t(itemKindPluralToName[e], {}, 'itemKindPlural')}
                  </Typography>
                }
                value={e}
              />
            ))}
        </ScrollableTabs>
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            mb: 1,
            mt: 0.5,
          }}
        >
          <Box
            sx={{
              width: '50%',
              display: 'flex',
              flexDirection: 'column',
              pr: 1,
              position: 'relative',
            }}
          >
            <GestureGroupedVirtuoso
              style={{
                width: '100%',
                height: '100%',
                position: 'absolute',
              }}
              groupCounts={groupedRecipes.groups.map((e) => e.count)}
              itemContent={(index, groupIndex) => {
                const e = groupedRecipes.items[index];
                return (
                  <Box
                    key={groupedRecipes.groups[groupIndex].realm + 'items' + index}
                    style={cssVariableStyle({
                      '--afnm-characterrecipescomponent-108-0':
                        selected?.name === e.name ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.05)',
                      '--afnm-characterrecipescomponent-108-1':
                        selected?.name === e.name ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.1)',
                    })}
                    sx={{
                      display: 'flex',
                      width: '100%',
                      justifyContent: 'center',
                      gap: 1,
                      mb: 1.5,
                      py: 1,
                      background: 'var(--afnm-characterrecipescomponent-108-0)',
                      cursor: 'pointer',

                      '&:hover': {
                        background: 'var(--afnm-characterrecipescomponent-108-1)',
                      },
                    }}
                  >
                    <TutorialWrapper elementId={recipeListItem}>
                      <Box
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          dispatch(advanceTutorial(recipeListItem));
                          setSelected(e);
                          playSfx('Learn');
                        }}
                        onMouseEnter={() => playSfx('Hover')}
                        sx={{
                          flexGrow: 1,
                          display: 'flex',

                          '&.Mui-selected': {
                            background: 'rgba(0,0,0,0.2)',
                            '&:hover': {
                              background: 'rgba(0,0,0,0.2)',
                            },
                          },
                        }}
                      >
                        <RecipeRow
                          key={e.name}
                          characterName={props.characterName}
                          recipe={e}
                          craftingPower={props.craftingPower}
                          realm={props.realm}
                          realmProgress={props.realmProgress}
                        />
                      </Box>
                    </TutorialWrapper>
                  </Box>
                );
              }}
              groupContent={(i) => (
                <RealmGroupHeader
                  key={groupedRecipes.groups[i].realm}
                  realm={groupedRecipes.groups[i].realm}
                />
              )}
            />
          </Box>
          <Box
            sx={{
              width: '50%',
              height: '100%',
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {createSelected()}
            </Box>
          </Box>
        </Box>
      </Box>
      {createSuccessDialog()}
    </>
  );
};
