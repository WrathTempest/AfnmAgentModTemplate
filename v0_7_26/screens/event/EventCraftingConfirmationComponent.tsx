import { useState } from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { initCrafting } from '../../store/slices/crafting/craftingSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { Avatar, Badge, Box, Typography } from '@mui/material';
import { AutorenewOutlined, Done } from '@mui/icons-material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { craftingTechniqueMap } from '../../data/crafting/allActions';
import CraftingActionComponent from '../../components/game/CraftingActionComponent';
import { PopoverButton } from '../../components/mui/PopoverButton';
import { changeCraftingLoadout } from '../../store/slices/playerSlice';
import { generateCraftingLoadoutName } from '../../util/generateLoadoutName';
import { deriveRecipeDifficulty, estimateRecipeStars } from '../../util/deriveRecipeDifficulty';
import useEventData from './useEventData';
import { itemMap } from '../../data/items/items';
import { realms, RecipeItem } from '../../types';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { formatNumber } from '../../util/formatNumber';
import { DifficultyStars } from '../../components/game/DifficultyStars';
import ItemComponent from '../../components/game/ItemComponent';
import { CraftingBuffTooltip } from '../../components/tooltip/CraftingBuffTooltip';
import {
  defaultRecipeStats,
  defaultProgressState,
} from '../../components/tooltip/defaultCraftingState';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';

import { RecipeConditionEffectTooltip } from '../../components/tooltip/RecipeConditionEffectTooltip';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { recipePerfectionEffect, supportsSublimeCraft } from '../../util/recipePerfectionEffect';
import { harmonyConfigs, getUnlockedHarmonies } from '../../harmony';
import { itemKindHasHarmonyStat } from '../../util/harmonyAugment';
import { pathOfSublimeCraftingComplete } from '../../data/quests/pathOfSublimeCrafting';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { t } from '../../util/translation';
import { realmScaling } from '../../types/realm';
import { HarmonySelectDialog } from '../../components/game/recipes/HarmonySelectDialog';
import { sublimeButtonTextSx } from '../../components/game/recipes/sublimeButtonTextSx';
import { RecipeHarmonyType } from '../../types/crafting';

export const EventCraftingConfirmationComponent: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const { dispatch, currentStep, player, flags, eventData } = useEventData();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const characters = useSelector((state: RootState) => state.characters);

  const playSfx = usePlaySfx();

  // Event crafts normally can't pick a harmony (the event locks you into one),
  // but per the issue/clarification every recipe without a hardcoded harmony
  // should let the player choose which harmony to play the minigame with. This
  // also opens the picker for materials/reagents (kinds without harmony stat
  // tables); the dialog then explains the result is the same regardless.
  const [harmonySelectOpen, setHarmonySelectOpen] = useState(false);

  if (currentStep.kind !== 'crafting') {
    return;
  }

  const recipe = { ...(itemMap[currentStep.recipe] as RecipeItem) };
  recipe.basicCraftSkillOverride = currentStep.basicCraftSkill;
  recipe.perfectCraftSkillOverride = currentStep.perfectCraftSkill;
  recipe.sublimeCraftSkillOverride = currentStep.sublimeCraftSkill ?? 2;
  recipe.skipUpdateCraftedState = true;
  // The bar only needs the mark and what to call it. The steps clearing it plays stay on
  // the event step, which is where completeCrafting reads them from, so the recipe sitting
  // in the crafting slice does not carry a whole branch of the event around with it.
  recipe.customThreshold = currentStep.customThreshold
    ? {
        name: currentStep.customThreshold.name,
        threshold: currentStep.customThreshold.threshold,
        tooltip: currentStep.customThreshold.tooltip,
      }
    : undefined;
  // Any quality mark needs Perfection beyond the recipe's normal perfect or
  // sublime thresholds. `calculateMaxValueWithBonus` only honours the realm
  // cap when `canOvercraft` is true; lift it here so marks below three stars
  // are reachable too, including marks that also require a sublime result.
  if (recipe.customThreshold && recipe.customThreshold.threshold > 0) {
    recipe.canOvercraft = true;
  }

  const recipeStats = deriveRecipeDifficulty(recipe, flags);
  const difficulty = estimateRecipeStars(
    recipe,
    getPlayerCraftingEntity(),
    flags,
  );

  const recipeItem = recipe.perfectItem;

  let perfectionEffect: 'none' | 'quality' | 'stacks' =
    recipe.perfectionEffectOverride ??
    (recipeItem?.kind ? recipePerfectionEffect[recipeItem.kind] : 'none');
  if (perfectionEffect === 'stacks' && recipeItem?.stacks === 1) {
    perfectionEffect = 'none';
  }

  const forceSublimeCrafting =
    currentStep.forceSublimeCrafting === true || recipe.forceSublimeCrafting === true;

  const canSublime =
    (flags[pathOfSublimeCraftingComplete] === 1 && supportsSublimeCraft(recipe)) ||
    forceSublimeCrafting;

  const craftingLoadoutEmpty = player.craftingLoadout.length === 0;

  // Used by the conditional Harmony Type row below; only rendered when the
  // recipe pins a specific harmony (e.g. sublime tutorial recipes). Recipes
  // without an override go through HarmonySelectDialog so pre-displaying the
  // helper default here would be redundant.
  const harmonyEffect = recipeStats.harmonyType;

  // Days for the harmony picker preview. Event crafts have no room modifier,
  // so it is just the realm-scaled day count.
  const days = Math.floor(realmScaling[recipe.realm]);

  // Whether the chosen harmony will actually grant a unique reward on the
  // crafted item. Picker shows the "nothing unique" copy for kinds without
  // a harmony stat table (materials, reagents, pills, etc.).
  const kindForHarmony =
    recipe.sublimeItem?.kind ?? recipe.perfectItem?.kind ?? recipe.baseItem?.kind;
  const noUniqueReward = !!kindForHarmony && !itemKindHasHarmonyStat(kindForHarmony);

  // Builds the crafting entity (loadout, buffs, companions) and dispatches the
  // start of the craft. A recipe override takes precedence; otherwise keep the
  // harmony the player chose in the picker.
  const beginCraft = (harmony?: RecipeHarmonyType) => {
    const selectedHarmony =
      harmony === undefined ? undefined : (recipe.harmonyTypeOverride ?? harmony);
    const entity = createPlayerCraftingEntity(
      player,
      breakthrough,
      characters,
      {
        noCompanionBuff: currentStep.noCompanionBuff,
      },
      flags,
    );

    if (currentStep.buffs) {
      entity.buffs.push(...currentStep.buffs);
    }

    if (eventData.craftingTeamUpOverride) {
      entity.buffs.push(eventData.craftingTeamUpOverride);
    }

    if (eventData.empathyCraftingOverride) {
      entity.buffs.push({
        ...eventData.empathyCraftingOverride,
        stacks: 1,
      });
    }

    dispatch(
      initCrafting({
        player: entity,
        recipe: {
          ...recipe,
          sublimeItem: selectedHarmony ? recipe.sublimeItem : undefined,
          isSublimeCraft: selectedHarmony !== undefined,
        },
        gameFlags: flags,
        recipeStatsOverride: selectedHarmony ? { harmonyType: selectedHarmony } : undefined,
      }),
    );

    setHarmonySelectOpen(false);
    playSfx('Confirm');
  };

  return (
    <GameDialog id="event-crafting-confirmation" width="sm" height="60vh" removePad>
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          mt: 5,
        }}
      >
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '200%',
            fontWeight: 600,
          }}
        >
          {t(recipe.displayName ?? recipe.name)}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            flexGrow: 1,
            flexBasis: 0,
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      'The amount of <name>Completion</name> and <name>Perfection</name> required to craft and perfect the recipe. Based on your current statistics, this recipe is rated at a difficulty of <num>{difficulty}</num>.',
                      { difficulty: difficulty.base + difficulty.perfect },
                    ),
                  )}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                mt: 1,
              }}
            >
              <Box
                sx={{
                  width: '50%',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    textAlign: 'right',
                    mb: '-5px',
                    mr: 3,
                  }}
                >
                  {t('Complexity')}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: '50%',
                  display: 'flex',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                      fontWeight: 600,
                      mb: '-5px',
                      width: '75px',
                    }}
                  >
                    {formatNumber(recipeStats.completion)}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                  }}
                >
                  <DifficultyStars
                    difficulty={difficulty.base + difficulty.perfect}
                    showNumber={true}
                    compact={true}
                    maxWidth="100px"
                  />
                </Box>
              </Box>
            </Box>
          </GameTooltip>

          {recipe.sublimeItem && canSublime && (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>
                    {parseTooltipLine(
                      perfectionEffect === 'stacks'
                        ? t(
                            'The effect that going beyond <num>100%</num> perfection will have on the result. This recipe will grant you bonus stacks of the item.',
                          )
                        : perfectionEffect === 'quality'
                          ? t(
                              'The effect that going beyond <num>100%</num> perfection will have on the result. This recipe will increase the quality of the item (Max {max}).',
                              { max: 3 + realms.indexOf(player.realm) },
                            )
                          : t(
                              'The effect that going beyond <num>100%</num> perfection will have on the result. This recipe has no additional effect.',
                            ),
                    )}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  mt: 1,
                }}
              >
                <Box
                  sx={{
                    width: '50%',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                      textAlign: 'right',
                      mb: '-5px',
                      mr: 3,
                    }}
                  >
                    {t('Perfection Effect')}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: '50%',
                    display: 'flex',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '120%',
                        fontWeight: 600,
                        mb: '-5px',
                        width: '75px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {perfectionEffect === 'stacks'
                        ? t('Stacks')
                        : perfectionEffect === 'quality'
                          ? t('Quality (Max {max})', {
                              max: 3 + realms.indexOf(player.realm),
                            })
                          : t('None')}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </GameTooltip>
          )}

          {recipe.sublimeItem && canSublime && recipe.harmonyTypeOverride && (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>
                    {parseTooltipLine(t(harmonyConfigs[harmonyEffect].description))}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  mt: 1,
                }}
              >
                <Box
                  sx={{
                    width: '50%',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                      textAlign: 'right',
                      mb: '-5px',
                      mr: 3,
                    }}
                  >
                    {t('Harmony Type')}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: '50%',
                    display: 'flex',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '120%',
                        fontWeight: 600,
                        mb: '-5px',
                        width: '75px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {t(harmonyConfigs[harmonyEffect].name)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </GameTooltip>
          )}

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      'The stability you have available to craft the recipe. When stability reaches <num>0</num> the craft ends.',
                    ),
                  )}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                mt: 1,
              }}
            >
              <Box
                sx={{
                  width: '50%',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    textAlign: 'right',
                    mb: '-5px',
                    mr: 3,
                  }}
                >
                  {t('Stability')}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: '50%',
                  display: 'flex',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                      fontWeight: 600,
                      mb: '-5px',
                      width: '75px',
                    }}
                  >
                    {recipeStats.stability}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <RecipeConditionEffectTooltip conditionType={recipeStats.conditionType} />
            )}
          >
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                mt: 1,
              }}
            >
              <Box
                sx={{
                  width: '50%',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    textAlign: 'right',
                    mb: '-5px',
                    mr: 3,
                  }}
                >
                  {t('Condition Type')}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: '50%',
                  display: 'flex',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                      fontWeight: 600,
                      mb: '-5px',
                      width: '75px',
                    }}
                  >
                    {t(recipeStats.conditionType.displayName ?? recipeStats.conditionType.name)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </GameTooltip>

          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 600,
              mt: 5,
              textAlign: 'center',
            }}
          >
            {t('Produces')}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-evenly',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                  textAlign: 'center',
                }}
              >
                {t('Normal', {}, 'recipeCraftTier')}
              </Typography>
              <GameTooltip
                provider={() => (
                  <ItemTooltip
                    item={recipe.baseItem}
                    equipped={undefined}
                    entity={getPlayerCombatEntity()}
                    craftingEntity={getPlayerCraftingEntity()}
                    player={player}
                  />
                )}
              >
                <Box>
                  <ItemComponent item={recipe.baseItem} equipped={false} />
                </Box>
              </GameTooltip>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                  textAlign: 'center',
                }}
              >
                {t('Perfect')}
              </Typography>
              <GameTooltip
                provider={() => (
                  <ItemTooltip
                    item={recipe.perfectItem}
                    equipped={undefined}
                    entity={getPlayerCombatEntity()}
                    craftingEntity={getPlayerCraftingEntity()}
                    player={player}
                  />
                )}
              >
                <Box>
                  <ItemComponent item={recipe.perfectItem} equipped={false} />
                </Box>
              </GameTooltip>
            </Box>

            {recipe.sublimeItem && canSublime && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {t('Sublime')}
                </Typography>
                <GameTooltip
                  provider={() => (
                    <ItemTooltip
                      item={recipe.sublimeItem!}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player}
                    />
                  )}
                >
                  <Box>
                    <ItemComponent item={recipe.sublimeItem} equipped={false} />
                  </Box>
                </GameTooltip>
              </Box>
            )}
          </Box>
        </Box>

        {currentStep.buffs && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '10px',
              mt: 2,
              mb: 1,
            }}
          >
            <Typography
              sx={{
                alignSelf: 'center',
              }}
            >
              {t('Buffs')}:
            </Typography>
            {currentStep.buffs.map((e) => (
              <GameTooltip
                provider={() => (
                  <CraftingBuffTooltip
                    buff={e}
                    entity={getPlayerCraftingEntity()}
                    recipe={defaultRecipeStats}
                    progressState={defaultProgressState}
                  />
                )}
              >
                <Badge
                  badgeContent={
                    <Box
                      sx={{
                        background: 'black',
                        color: 'white',
                        borderRadius: '50%',
                        p: 0.25,
                        marginTop: '-15px',
                        marginRight: '20px',
                        width: '16px',
                        height: '16px',
                        border: '1px outset gold',
                      }}
                    >
                      <Typography
                        sx={{
                          textAlign: 'center',
                          fontSize: '90%',
                          lineHeight: '12px',
                          ml: '-1px',
                        }}
                      >
                        {e.stacks}
                      </Typography>
                    </Box>
                  }
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                >
                  <Avatar
                    sx={{
                      width: '36px',
                      height: '36px',
                      border: '1px outset gold',
                      background: 'rgb(50,50,50)',
                    }}
                    src={e.icon}
                  />
                </Badge>
              </GameTooltip>
            ))}
          </Box>
        )}

        {(player.storedCraftingLoadouts?.length ?? 0) > 1 && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                alignSelf: 'center',
                whiteSpace: 'nowrap',
                opacity: 0.7,
              }}
            >
              {t('Current Loadout')}:
            </Typography>
            <GameTooltip
              placement="avoid"
              provider={() => (
                <GameTooltipBox removeWidthLimit>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: '120%',
                        alignSelf: 'center',
                      }}
                    >
                      {player.currentCraftingLoadout?.name ??
                        generateCraftingLoadoutName(player.craftingLoadout)}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                      }}
                    >
                      {player.craftingLoadout
                        .map((e) => craftingTechniqueMap[e])
                        .filter((e) => e !== undefined)
                        .map((e) => (
                          <CraftingActionComponent technique={e} successChance={1} />
                        ))}
                    </Box>
                  </Box>
                </GameTooltipBox>
              )}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                  alignSelf: 'center',
                  ml: 1,
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  minWidth: 0,
                  maxWidth: 240,
                }}
              >
                {player.currentCraftingLoadout?.name ??
                  generateCraftingLoadoutName(player.craftingLoadout)}
              </Typography>
            </GameTooltip>
            <PopoverButton
              onMouseEnter={() => playSfx('Hover')}
              buttonContent={
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '120%',
                        }}
                      >
                        {t('Change Crafting Loadout')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <AutorenewOutlined sx={{ width: '16px', height: '16px' }} />
                </GameTooltip>
              }
              buttonStyle="icon"
              size="small"
              sx={{ alignSelf: 'center' }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                }}
              >
                {player.storedCraftingLoadouts
                  ?.map((e, i) => ({ e, i }))
                  .map(({ e, i }) => (
                    <GameTooltip
                      placement="avoid"
                      provider={() => (
                        <GameTooltipBox removeWidthLimit>
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                            }}
                          >
                            <Typography
                              sx={{
                                fontWeight: 600,
                                fontSize: '120%',
                                alignSelf: 'center',
                              }}
                            >
                              {e.name ?? generateCraftingLoadoutName(e.loadout)}
                            </Typography>
                            <Box
                              sx={{
                                display: 'flex',
                                flexWrap: 'wrap',
                              }}
                            >
                              {e.loadout
                                .map((e) => craftingTechniqueMap[e])
                                .filter((e) => e !== undefined)
                                .map((e) => (
                                  <CraftingActionComponent technique={e} successChance={1} />
                                ))}
                            </Box>
                          </Box>
                        </GameTooltipBox>
                      )}
                    >
                      <Box
                        key={i}
                        sx={{
                          display: 'flex',
                          p: 1,
                          background: 'rgba(0,0,0,0.1)',
                          cursor: 'pointer',

                          '&:hover': {
                            background: 'rgba(0,0,0,0.2)',
                          },
                        }}
                      >
                        <Box
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            dispatch(changeCraftingLoadout(e.id));
                            playSfx('ChangeTab');
                          }}
                          onMouseEnter={() => playSfx('Hover')}
                          sx={{
                            display: 'flex',
                            flexGrow: 1,
                            mr: 1,
                          }}
                        >
                          <Done
                            sx={{
                              alignSelf: 'center',
                              mr: 1,
                            }}
                            style={{
                              opacity: e.id === player.currentCraftingLoadout?.id ? 1 : 0,
                            }}
                          />
                          <Typography sx={{ pointerEvents: 'none', alignSelf: 'center' }}>
                            {e.name}
                          </Typography>
                        </Box>
                      </Box>
                    </GameTooltip>
                  ))}
              </Box>
            </PopoverButton>
          </Box>
        )}
        {craftingLoadoutEmpty && (
          <Typography
            data-testid="event-craft-missing-loadout-hint"
            sx={{
              color: 'darkred',
              textAlign: 'center',
              fontSize: '120%',
              fontWeight: 600,
              mb: 2,
            }}
          >
            {t('Open the crafting loadout and assign some crafting actions to begin.')}
          </Typography>
        )}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mb: 1,
            gap: 5,
          }}
        >
          {/* Single entry point. When harmony crafting is available this opens
              the picker, which also carries the basic craft option. */}
          <GameButton
            disabled={craftingLoadoutEmpty}
            keybinding="Enter"
            onClick={() => {
              if (canSublime) {
                setHarmonySelectOpen(true);
              } else {
                beginCraft();
              }
            }}
          >
            {craftingLoadoutEmpty ? (
              t('Begin Craft (No Crafting Actions Set)')
            ) : canSublime ? (
              <Typography
                sx={[
                  {
                    fontSize: '120%',
                  },
                  sublimeButtonTextSx(),
                ]}
              >
                {t('Choose Harmony & Begin Craft')}
              </Typography>
            ) : (
              t('Begin Craft')
            )}
          </GameButton>
        </Box>
      </Box>
      {harmonySelectOpen && (
        <HarmonySelectDialog
          unlockedHarmonies={
            recipe.harmonyTypeOverride ? [recipe.harmonyTypeOverride] : getUnlockedHarmonies(flags)
          }
          item={recipe.sublimeItem ?? recipe.perfectItem ?? recipe.baseItem}
          recipe={recipe}
          days={days}
          craftingBuffs={currentStep.buffs}
          noUniqueReward={noUniqueReward}
          onSelect={beginCraft}
          basicItem={forceSublimeCrafting ? undefined : (recipe.perfectItem ?? recipe.baseItem)}
          onSelectBasic={forceSublimeCrafting ? undefined : () => beginCraft()}
          onClose={() => setHarmonySelectOpen(false)}
        />
      )}
    </GameDialog>
  );
};
