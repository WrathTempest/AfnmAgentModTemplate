import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { cssVariableStyle } from '../../util/inlineStyles';
import {
  Box,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListSubheader,
  Tab,

  Typography,
} from '@mui/material';
import Star from '@mui/icons-material/Star';
import StarBorder from '@mui/icons-material/StarBorder';
import React, { ReactNode, useContext, useMemo, useState } from 'react';
import { ReactReduxContext, useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { AutoUseEnabledCheckbox } from '../../components/game/AutoUseControls';
import { GameDialog } from '../../components/game/GameDialog';
import ItemComponent from '../../components/game/ItemComponent';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { describeCraftingTechniqueEffects } from '../../components/tooltip/describeCraftingTechniqueEffects';
import {
  parseTooltipLine,
  extractNumericPlaceholders,
  finalizeTooltip,
} from '../../components/tooltip/tooltipUtils';
import {
  getCraftingBuffsFromEffects,
  isCraftingBuffAlreadyActive,
} from '../../components/tooltip/craftingBuffUtils';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { pillButton } from '../../data/tutorial/tutorialIds';
import type { RootState } from '../../store';
import { consumePill } from '../../store/slices/crafting/craftingSlice';
import { setCraftingAutoUseEnabled, updatePlayer } from '../../store/slices/playerSlice';
import { getCraftingVariables } from '../../util/craftingUtils';
import { getCraftingAutoUsePreview } from '../../util/getAvailableCraftingAutoUseItems';
import { removeItem } from '../../store/slices/inventorySlice';
import { CraftingEntity, PlayerEntity } from '../../types/entity';
import {
  CraftingPillItem,
  CraftingReagentItem,
  Item,
  itemKindPluralToName,
} from '../../types/item';
import { rarityCostScaling } from '../../types/rarity';
import { realmScaling, realmToName, realmToTier, realms } from '../../types/realm';
import type { Realm } from '../../types/realm';
import { getFullItem } from '../../util/getFullItem';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import { insertNumericPlaceholders, t } from '../../util/translation';
import { getEffectivePillToxicity } from '../../util/getEffectivePillToxicity';
import { getToxicityMultiplier } from '../../util/getResistance';
import { canReagentImproveRecipe } from '../../util/craftingReagentRecipeCompatibility';

const ConsumePillButton: React.FC = () => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const consumedPills = useSelector((state: RootState) => state.crafting.consumedPills);
  const toxicity = useSelector((state: RootState) => state.crafting.player?.stats.toxicity ?? 0);
  const maxtoxicity = useSelector(
    (state: RootState) => state.crafting.player?.stats.maxtoxicity ?? 0,
  );
  const toxMultiplier = useSelector((state: RootState) =>
    getToxicityMultiplier(
      getCraftingVariables(
        state.crafting.player!,
        state.crafting.recipeStats!,
        state.crafting.progressState!,
      )['resistance'],
    ),
  );
  const pillsPerRound = useSelector(
    (state: RootState) =>
      getCraftingVariables(
        state.crafting.player!,
        state.crafting.recipeStats!,
        state.crafting.progressState!,
      )['pillsPerRound'] ?? 1,
  );
  const recipeStats = useSelector((state: RootState) => state.crafting.recipeStats);
  const recipeRealm = useSelector((state: RootState) => state.crafting.recipe?.realm);
  const progressState = useSelector((state: RootState) => state.crafting.progressState);
  const trainingMode = useSelector((state: RootState) => state.crafting.trainingMode !== undefined);
  const playerRealm = useSelector(
    (state: RootState) => (state.crafting.player?.realm ?? 'bodyForging') as Realm,
  );

  const getDisplayedPillToxicity = (item: { toxicity: number; realm: Realm | 'any' }): number => {
    if (item.toxicity === 0) return 0;
    return Math.max(1, Math.floor(getEffectivePillToxicity(item, playerRealm, toxMultiplier)));
  };

  const reduxState = useContext(ReactReduxContext);

  const gamePlayer = useSelector((state: RootState) => state.player.player);
  const craftingPlayer = useSelector((state: RootState) => state.crafting.player);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);

  const craftingAutoUseEnabled = gamePlayer.craftingAutoUseEnabled ?? true;

  // The upcoming auto-use items estimated to fire over the next crafting turns,
  // badged with the turn each lands on, mirroring the combat auto-use bar. The
  // future is simulated forward (see getCraftingAutoUsePreview).
  const autoUseItemsForDisplay = useMemo(() => {
    if (!craftingPlayer || !recipeStats || !progressState) return [];
    const slots = gamePlayer.currentCraftingAutoUseLoadout?.slots;
    if (!slots || slots.length === 0) return [];
    return getCraftingAutoUsePreview(
      slots,
      craftingPlayer,
      recipeStats,
      progressState,
      inventoryItems,
      {
        recipeRealm,
        consumedPills,
        pillsPerRound,
        availableToxicity: maxtoxicity - toxicity,
        getItemToxicity: getDisplayedPillToxicity,
      },
      // Hide the forecast chips when the player has disabled the loadout. The
      // consumption path in ActionList is gated by the same flag.
      craftingAutoUseEnabled,
    );
  }, [
    craftingPlayer,
    recipeStats,
    recipeRealm,
    progressState,
    gamePlayer.currentCraftingAutoUseLoadout,
    craftingAutoUseEnabled,
    inventoryItems,
    consumedPills,
    pillsPerRound,
    maxtoxicity,
    toxicity,
    toxMultiplier,
    playerRealm,
  ]);

  const [showPillDialog, setShowPillDialog] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'pills' | 'reagents'>('reagents');

  const getValue = (item: Item): number => {
    return realmScaling[item.realm] * rarityCostScaling[item.rarity] * (item.valueTier ?? 1);
  };

  const createPillList = (
    pills: CraftingPillItem[] | CraftingReagentItem[],
    entity: CraftingEntity,
    player: PlayerEntity,
  ) => {
    const output: ReactNode[] = [];

    for (let i = realms.length - 1; i >= 0; i--) {
      const realm = realms[i];

      const realmPills = pills.filter((e) => e.realm === realm);

      if (realmPills.length === 0) {
        continue;
      }

      output.push(
        <li key={`section-${realm}`}>
          <ul style={{ margin: 0, padding: 0 }}>
            <ListSubheader
              disableGutters
              sx={(theme) => ({
                background: getSeparatorBackground(theme),
              })}
            >
              <Box
                key={realm}
                sx={{
                  display: 'flex',
                  mt: 4,
                  mb: 2,
                }}
              >
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                <Typography
                  sx={{
                    fontSize: '120%',
                    alignSelf: 'center',
                  }}
                >
                  {t(`${realmToName[realm]} (${realmToTier[realm]})`)}
                </Typography>
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
              </Box>
            </ListSubheader>
            {realmPills.map((e) => {
              const buffs = getCraftingBuffsFromEffects(e.effects);
              const hasNonStackingBuff = isCraftingBuffAlreadyActive(buffs, entity);
              const quickAccess = gamePlayer.craftingQuickAccess ?? [];
              const isInQuickAccess = quickAccess.includes(e.name);
              const emptyQuickAccessSlot = Array.from({ length: 16 }, (_, slot) => slot).find(
                (slot) => !quickAccess[slot],
              );
              const quickAccessLabel = isInQuickAccess
                ? t('Remove from Quick Access')
                : emptyQuickAccessSlot === undefined
                  ? t('Quick Access Full')
                  : t('Add to Quick Access');

              return (
                <ListItem
                  key={e.name}
                  disablePadding
                  disableGutters
                  sx={{ position: 'relative', mt: 1 }}
                >
                  <ListItemButton
                    disableGutters
                    onClick={() => {
                      if (hasNonStackingBuff) return; // Prevent clicking on disabled items

                      const copy = { ...e };
                      copy.stacks = 1;

                      if (copy.kind === 'pill' || copy.kind === 'reagent') {
                        dispatch(consumePill(copy as CraftingPillItem | CraftingReagentItem));
                        // Only remove from inventory if NOT in training mode
                        // In training mode (Furnace), items should not be consumed
                        if (!trainingMode) {
                          dispatch(removeItem(copy));
                        }

                        // Only close the dialog if the player is out of item uses for the round
                        if (consumedPills + 1 >= pillsPerRound) {
                          setShowPillDialog(false);
                        }
                        playSfx(copy.kind === 'pill' ? 'Eat' : 'Drink');
                      }
                    }}
                    onMouseEnter={() => playSfx('Hover')}
                    sx={{
                      display: 'flex',
                      pl: 1,
                      background: 'rgba(0,0,0,0.2)',
                      border: '1px solid rgba(0,0,0,0.5)',
                      borderRadius: '4px',
                      '&:hover': {
                        background: 'var(--afnm-consumepillbutton-8-0)',
                      },
                      opacity: 'var(--afnm-consumepillbutton-8-1)',
                    }}
                    style={cssVariableStyle({
                      '--afnm-consumepillbutton-8-0': hasNonStackingBuff
                        ? 'rgba(0,0,0,0.05)'
                        : 'rgba(0,0,0,0.1)',
                      '--afnm-consumepillbutton-8-1': hasNonStackingBuff ? 0.5 : 1,
                      cursor: hasNonStackingBuff ? 'not-allowed' : 'pointer',
                    })}
                  >
                    <GameTooltip
                      provider={() => (
                        <ItemTooltip
                          item={e}
                          equipped={undefined}
                          entity={undefined}
                          craftingEntity={entity}
                          player={player}
                        />
                      )}
                    >
                      <Box
                        onMouseEnter={() => playSfx('Hover')}
                        style={{
                          cursor: hasNonStackingBuff ? 'not-allowed' : 'pointer',
                        }}
                        sx={{
                          display: 'flex',
                          flexGrow: 1,
                        }}
                      >
                        <ItemComponent item={e} equipped={false} />
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            ml: 3,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '120%',
                              fontWeight: 600,
                            }}
                          >
                            {t(e.name)}
                          </Typography>
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              fontSize: '80%',
                              opacity: 0.8,
                            }}
                          >
                            <TooltipLine>
                              {(() => {
                                const rawTooltip = describeCraftingTechniqueEffects(
                                  e.tooltip,
                                  e.effects,
                                  () => {},
                                  getCraftingVariables(entity, recipeStats!, progressState!),
                                );
                                const { template, values } = extractNumericPlaceholders(rawTooltip);
                                const translated = t(template);
                                const final = insertNumericPlaceholders(translated, values);
                                return parseTooltipLine(finalizeTooltip(final));
                              })()}
                            </TooltipLine>
                            {hasNonStackingBuff && (
                              <Typography
                                color="error"
                                sx={{
                                  fontWeight: 600,
                                }}
                              >
                                {t('Effect already active')}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <Box
                          sx={{
                            flexGrow: 1,
                          }}
                        />
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            mr: 3,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '90%',
                              opacity: 0.7,
                            }}
                          >
                            {t('Toxicity', {}, 'stat')}
                          </Typography>
                          <Typography
                            sx={[
                              {
                                textAlign: 'center',
                              },
                              (theme) => ({
                                color: theme.palette.mode === 'dark' ? '#29d629ff' : 'darkgreen',
                                fontWeight: 600,
                                fontSize: '150%',
                              }),
                            ]}
                          >
                            {getDisplayedPillToxicity(e)}
                          </Typography>
                        </Box>
                      </Box>
                    </GameTooltip>
                  </ListItemButton>
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <TooltipLine>{quickAccessLabel}</TooltipLine>
                      </GameTooltipBox>
                    )}
                  >
                    <Box
                      component="span"
                      sx={{
                        display: 'inline-flex',
                        // Overlay the portrait, without taking width from the item row.
                        position: 'absolute',
                        top: '9px',
                        left: 'calc(1px + 8px + 75px - 28px)',
                        width: 28,
                        height: 28,
                        zIndex: 1,
                      }}
                    >
                      <GameIconButton
                        aria-label={quickAccessLabel}
                        aria-pressed={isInQuickAccess}
                        disabled={!isInQuickAccess && emptyQuickAccessSlot === undefined}
                        clickSfx={isInQuickAccess ? 'RemoveItem' : 'SelectItem'}
                        onClick={(event) => {
                          event.stopPropagation();
                          const nextQuickAccess = [...quickAccess];
                          if (isInQuickAccess) {
                            for (let slot = 0; slot < nextQuickAccess.length; slot += 1) {
                              if (nextQuickAccess[slot] === e.name) {
                                nextQuickAccess[slot] = undefined;
                              }
                            }
                          } else if (emptyQuickAccessSlot !== undefined) {
                            nextQuickAccess[emptyQuickAccessSlot] = e.name;
                          }
                          dispatch(
                            updatePlayer({ ...gamePlayer, craftingQuickAccess: nextQuickAccess }),
                          );
                        }}
                        sx={{
                          width: 28,
                          height: 28,
                          p: 0.5,
                          '& .MuiSvgIcon-root': { fontSize: 18 },
                          '&:focus-visible': { outline: '2px solid #ffd75e', outlineOffset: 2 },
                          color: isInQuickAccess ? '#ffd75e' : 'rgba(232, 212, 160, 0.7)',
                        }}
                      >
                        {isInQuickAccess ? (
                          <Star fontSize="small" />
                        ) : (
                          <StarBorder fontSize="small" />
                        )}
                      </GameIconButton>
                    </Box>
                  </GameTooltip>
                </ListItem>
              );
            })}
          </ul>
        </li>,
      );
    }

    output.push(
      <Box
        sx={{
          mt: 10,
        }}
      />,
    );

    return output;
  };

  const createPillDialog = () => {
    const state: RootState = reduxState?.store.getState();
    const player = state.crafting.player!;
    const playerEntity = state.player.player;
    const inventory = state.inventory.items;
    const isFirstStep = state.crafting.progressState?.step === 0;

    // Reset to pills tab if not on first step
    if (!isFirstStep && activeTab === 'reagents') {
      setActiveTab('pills');
    }

    const pillItems = inventory
      .map(getFullItem)
      .filter(
        (e) =>
          e.kind === 'pill' &&
          e.pillKind === 'crafting' &&
          getDisplayedPillToxicity(e) + toxicity <= maxtoxicity,
      )
      .sort((a, b) => getValue(b) - getValue(a)) as CraftingPillItem[];

    const reagentItems = isFirstStep
      ? (inventory
          .map(getFullItem)
          .filter(
            (e) =>
              e.kind === 'reagent' &&
              (recipeRealm === undefined || canReagentImproveRecipe(e, recipeRealm)) &&
              getDisplayedPillToxicity(e) + toxicity <= maxtoxicity,
          )
          .sort((a, b) => getValue(b) - getValue(a)) as CraftingReagentItem[])
      : [];

    const displayItems: CraftingPillItem[] | CraftingReagentItem[] =
      activeTab === 'pills' ? pillItems : reagentItems;

    return (
      <GameDialog
        id="consume-pill"
        onClose={() => setShowPillDialog(false)}
        showBackdrop={true}
        width="sm"
        removePad
        title={t('Use Item')}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            mt: 2,
          }}
        >
          {isFirstStep && (
            <Box>
              <ScrollableTabs
                value={activeTab}
                onChange={(e, val) => {
                  setActiveTab(val);
                  playSfx('ChangeTab');
                }}
                textColor="secondary"
                indicatorColor="secondary"
                centered
              >
                <Tab
                  value="pills"
                  label={
                    <Typography
                      onMouseEnter={() => playSfx('Hover')}
                      sx={{
                        fontWeight: 600,
                      }}
                    >
                      {t(itemKindPluralToName['pill'])}
                    </Typography>
                  }
                />
                <Tab
                  value="reagents"
                  label={
                    <Typography
                      onMouseEnter={() => playSfx('Hover')}
                      sx={{
                        fontWeight: 600,
                      }}
                    >
                      {t(itemKindPluralToName['reagent'])}
                    </Typography>
                  }
                />
              </ScrollableTabs>
            </Box>
          )}

          <Typography
            sx={{
              mt: 2,
              ml: 3,
              fontSize: '120%',
              fontWeight: 600,
            }}
          >
            {t('Available Toxicity: {toxicity}', {
              toxicity: maxtoxicity - toxicity,
            })}
          </Typography>
          {displayItems.length === 0 ? (
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <Typography
                sx={{
                  textAlign: 'center',
                  fontSize: '150%',
                }}
              >
                <i>
                  {activeTab === 'pills' ? t('No available pills') : t('No available reagents')}
                </i>
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                position: 'relative',
                flexGrow: 1,
              }}
            >
              <List
                disablePadding
                sx={{
                  width: '100%',
                  height: '100%',
                  position: 'absolute',
                  overflowY: 'auto',
                  overflowX: 'hidden',
                }}
                subheader={<li />}
              >
                {createPillList(displayItems, player, playerEntity)}
              </List>
            </Box>
          )}
        </Box>
      </GameDialog>
    );
  };

  return (
    <>
      <TutorialWrapper elementId={pillButton}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            mt: 10,
          }}
        >
          <GameButton
            onClick={() => {
              setShowPillDialog(true);
              playSfx('ChangeTab');
            }}
            disabled={consumedPills >= pillsPerRound}
            sx={{
              p: 0,
              display: 'flex',
              flexDirection: 'column',
              pointerEvents: 'all',
            }}
          >
            <Typography
              sx={{
                color: consumedPills >= pillsPerRound ? 'grey' : 'white',
                fontSize: '100%',
                fontWeight: 600,
                my: 1,
                mx: 5,
              }}
            >
              {t('Use Item ({consumed} / {max})', {
                consumed: consumedPills,
                max: pillsPerRound,
              })}
            </Typography>
            <Box
              sx={{ height: '25px', width: '100%', position: 'relative' }}
              style={{
                color: consumedPills >= pillsPerRound ? 'lightgrey' : 'white',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  height: '100%',
                  background: 'green',
                }}
                style={{
                  width: (toxicity / maxtoxicity) * 100 + '%',
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  borderTop: '2px outset darkgrey',
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '80%',
                  }}
                >
                  {t('{current} / {max}', {
                    current: toxicity,
                    max: maxtoxicity,
                  })}
                </Typography>
              </Box>
            </Box>
          </GameButton>

          {autoUseItemsForDisplay.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                pointerEvents: 'all',
                mt: '5px',
                maxWidth: '236px',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px',
                  justifyContent: 'center',
                }}
              >
                {autoUseItemsForDisplay.map(({ item, round }, index) => (
                  <GameTooltip
                    key={index}
                    provider={() => (
                      <>
                        <ItemTooltip
                          item={item}
                          equipped={undefined}
                          entity={undefined}
                          player={gamePlayer}
                          craftingEntity={craftingPlayer ?? undefined}
                        />
                        <GameTooltipBox isAux={true}>
                          <Typography
                            sx={{
                              fontSize: '95%',
                            }}
                          >
                            {round === 1
                              ? t('Will be used before the next crafting action.')
                              : t('Will be used before crafting action {action} in the queue.', {
                                  action: round,
                                })}
                          </Typography>
                        </GameTooltipBox>
                      </>
                    )}
                  >
                    <Box
                      style={{
                        opacity: round === 1 ? 1 : 0.5,
                      }}
                      sx={{
                        position: 'relative',
                        transition: 'opacity 0.2s',
                      }}
                    >
                      <ItemComponent
                        item={{ ...item, stacks: round }}
                        equipped={false}
                        size="36px"
                        showIfZero
                      />
                    </Box>
                  </GameTooltip>
                ))}
              </Box>
              {/* Kill switch for the crafting auto-use loadout, the same control
                the combat auto-use bar carries, so it can be turned off without
                leaving the craft. */}
              <AutoUseEnabledCheckbox
                enabled={craftingAutoUseEnabled}
                onToggleEnabled={(enabled) => dispatch(setCraftingAutoUseEnabled(enabled))}
                sx={{ mt: 0.25 }}
              />
            </Box>
          )}
        </Box>
      </TutorialWrapper>
      {showPillDialog && createPillDialog()}
    </>
  );
};
export const MemoConsumePillButton = React.memo(ConsumePillButton);
