import { tutorialContexts } from '../data/tutorial/tutorialContexts';
import { Badge, Box, Divider, Tab, Typography } from '@mui/material';
import React, { ReactNode, useState } from 'react';
import { z } from 'zod';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { defineGameFlow } from '../mcp/gameFlows';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { navigate } from '../store/slices/screenSlice';
import TutorialWrapper from '../components/tutorial/TutorialWrapper';
import { researchMaterials, researchQueue } from '../data/tutorial/tutorialIds';
import { useDispatch, useSelector } from 'react-redux';
import { t } from '../util/translation';
import { getRecipeDisplayItem } from '../util/recipeDisplayItem';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { buildingTypeToName } from '../types/location';

import background from '../assets/screens/research/background.png';
import type { AppDispatch, RootState } from '../store';
import { researchableMap } from '../data/items/researchable';
import { realms, Realm, realmToName, realmToTier } from '../types/realm';
import ItemComponent from '../components/game/ItemComponent';
import { itemMap } from '../data/items/items';
import { Item, RecipeItem } from '../types/item';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { parseTooltipLine } from '../components/tooltip/tooltipUtils';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../components/hooks/usePlayerCraftingEntities';
import { GameButton } from '../components/mui/GameButton';
import { MonthEndDialog } from '../components/game/MonthEndDialog';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { useAnalytics } from '../components/hooks/analytics/AnalyticsContext';
import { ScrollableTabs } from '../components/mui/ScrollableTabs';
import { getItemBorderCol } from '../util/getItemBorderCol';
import {
  cancelResearch,
  clearPendingDiscoveries,
  reorderResearchQueue,
  startResearch,
} from '../store/slices/researchSlice';
import { researchSpeedMultiplier } from '../data/research/researchConfig';
import { ResearchQueue } from './research/ResearchQueue';
import { ResearchGlyphNodes } from './research/ResearchGlyphNodes';
import { ResearchMaterialTile } from './research/ResearchMaterialTile';
import { ResearchUnveilDialog } from './research/ResearchUnveilDialog';
import { RESEARCH_GOLD_TEXT } from './research/researchTheme';
import { getResearchableMaterials, pendingDiscoveries } from './research/researchUtils';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from '../util/HTML5Backend';

/** Row label above each of the vault's three sections, with an optional hint. */
const sectionHeading = (title: string, hint?: string) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      pt: 0.5,
    }}
  >
    <Typography
      sx={{
        color: RESEARCH_GOLD_TEXT,
        fontFamily: 'fancyFont',
        fontSize: '130%',
        whiteSpace: 'nowrap',
        letterSpacing: '2px',
        textShadow: '0 1px 2px #000',
      }}
    >
      {title}
    </Typography>
    {hint && (
      <Typography
        sx={{
          fontSize: '100%',
          color: 'text.secondary',
          whiteSpace: 'nowrap',
        }}
      >
        {hint}
      </Typography>
    )}
    <Divider sx={{ flexGrow: 1 }} />
  </Box>
);

export const ResearchScreen: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const research = useSelector((state: RootState) => state.research);
  const month = useSelector((state: RootState) => state.month);
  const calendar = useSelector((state: RootState) => state.calendar);
  const [tab, setTab] = useState<'vault' | 'discovered'>('vault');
  const [unveiling, setUnveiling] = useState<string[] | undefined>(undefined);
  const analytics = useAnalytics();
  const playSfx = usePlaySfx();

  useDiscordPresence(t('Researching'));

  const speed = researchSpeedMultiplier(research.glyphs.length);
  const pending = pendingDiscoveries(research.queue);

  const openUnveil = () => {
    if (pending.length === 0) return;
    setUnveiling(pending);
    playSfx('Destiny');
  };

  const loadMaterial = (material: string, recipes: string[], index?: number) => {
    dispatch(startResearch(material, recipes, index));
    analytics.addDesignEvent([player.realm, 'research'], {
      item: material,
      recipes: recipes.length,
      age: player.socialStats.age + calendar.month / 12,
    });
    playSfx('Confirm');
  };

  const flowMaterials = getResearchableMaterials(inventory, research.queue);
  const researchFlow = () =>
    defineGameFlow(
      z
        .object({
          materials: z.array(z.string().min(1)).max(100),
        })
        .strict(),
      {
        name: 'research_queue',
        description:
          "Set the complete ordered research queue by material ID. Adds held materials, reorders existing work and withdraws omitted entries through the normal research actions. Withdrawing loses that entry's progress. Unveil pending discoveries before removing those entries.",
        priority: 1,
        state: {
          speed,
          pendingDiscoveries: pending.length,
          queue: research.queue.map((entry) => ({
            id: entry.material,
            progress: entry.progress,
            remaining: entry.remaining.length,
            discovered: entry.discovered.length,
          })),
        },
        options: flowMaterials.map(({ item, recipes }) => ({
          id: item.name,
          name: t(item.displayName ?? item.name),
          undiscoveredRecipes: recipes.length,
          held: inventory.items
            .filter((held) => held.name === item.name)
            .reduce((sum, held) => sum + held.stacks, 0),
        })),
        plan: ({ materials }) => {
          if (new Set(materials).size !== materials.length)
            throw new Error('Materials must be unique.');
          const removed = research.queue.filter((entry) => !materials.includes(entry.material));
          if (removed.some((entry) => entry.discovered.length || !entry.remaining.length))
            throw new Error('Unveil completed discoveries before withdrawing their materials.');
          const added = materials
            .filter((name) => !research.queue.some((entry) => entry.material === name))
            .map((name) => {
              const material = flowMaterials.find((entry) => entry.item.name === name);
              if (
                !material ||
                !inventory.items.some((item) => item.name === name && item.stacks > 0)
              )
                throw new Error(`Material unavailable: ${name}`);
              return material;
            });
          return {
            summary: {
              materials,
              added: added.map((entry) => entry.item.name),
              withdrawn: removed.map((entry) => entry.material),
            },
            commit: () => {
              removed.forEach((entry) => dispatch(cancelResearch(entry.material)));
              added.forEach((entry) =>
                loadMaterial(
                  entry.item.name,
                  entry.recipes.map((recipe) => recipe.name),
                ),
              );
              materials.forEach((material, toIndex) =>
                dispatch(reorderResearchQueue({ material, toIndex })),
              );
            },
          };
        },
      },
    );

  // The highest realm to consider: the player's realm, or higher if a
  // higher-realm recipe has already been unlocked.
  const getMaxRealmIndex = () => {
    let maxIndex = realms.indexOf(player.realm);
    for (const recipeList of Object.values(researchableMap)) {
      for (const recipe of recipeList) {
        if (recipe.realm === 'any') continue;
        if (!inventory.recipes.some((r) => r.name === recipe.name)) continue;
        const idx = realms.indexOf(recipe.realm as Realm);
        if (idx > maxIndex) maxIndex = idx;
      }
    }
    return maxIndex;
  };

  const getResearchPercentage = () => {
    const maxRealmIndex = getMaxRealmIndex();

    // Get all unique researchable recipes from the researchableMap
    const allResearchableRecipes = new Set<string>();
    for (const recipeList of Object.values(researchableMap)) {
      for (const recipe of recipeList) {
        // Only include recipes at or below the effective max realm
        if (recipe.realm === 'any') {
          allResearchableRecipes.add(recipe.name);
        } else {
          const recipeRealmIndex = realms.indexOf(recipe.realm as Realm);
          if (recipeRealmIndex <= maxRealmIndex) {
            allResearchableRecipes.add(recipe.name);
          }
        }
      }
    }

    const discoveredCount = [...allResearchableRecipes].filter((recipeName) =>
      inventory.recipes.some((r) => r.name === recipeName),
    ).length;

    const totalCount = allResearchableRecipes.size;
    const percentage = totalCount > 0 ? Math.floor((discoveredCount / totalCount) * 100) : 0;

    return { discoveredCount, totalCount, percentage };
  };

  const researchStats = getResearchPercentage();
  const researchable = getResearchableMaterials(inventory, research.queue);

  const getResearchable = () => {
    if (researchable.length === 0) {
      return (
        <Typography
          sx={{
            textAlign: 'center',
            width: '100%',
          }}
        >
          <i>{t('No researchable materials in spatial ring')}</i>
        </Typography>
      );
    }

    return researchable.map(({ item, recipes }) => (
      <ResearchMaterialTile
        key={item.name}
        item={item}
        recipes={recipes}
        onLoad={() =>
          loadMaterial(
            item.name,
            recipes.map((recipe) => recipe.name),
          )
        }
      />
    ));
  };

  const getDiscovered = () => {
    const maxRealmIndex = getMaxRealmIndex();

    // Build sorted list of source items with their recipes, grouped by realm
    const groups: {
      realm: Realm;
      items: { sourceItem: Item; recipes: RecipeItem[] }[];
    }[] = [];
    const groupByRealm = new Map<Realm, { sourceItem: Item; recipes: RecipeItem[] }[]>();

    for (const [itemName, recipeList] of Object.entries(researchableMap)) {
      // Filter recipes to those at or below the effective max realm
      const realmRecipes = recipeList.filter((recipe) => {
        if (recipe.realm === 'any') return true;
        const idx = realms.indexOf(recipe.realm as Realm);
        return idx <= maxRealmIndex;
      });

      if (realmRecipes.length === 0) continue;

      // Only show a material if the player holds it, has it loaded into the
      // vault, or has unlocked at least one of its recipes.
      const heldByPlayer = inventory.items.some((i) => i.name === itemName);
      const inVault = research.queue.some((e) => e.material === itemName);
      const anyRecipeUnlocked = realmRecipes.some((recipe) =>
        inventory.recipes.some((inv) => inv.name === recipe.name),
      );
      if (!heldByPlayer && !inVault && !anyRecipeUnlocked) continue;

      const sourceItem = itemMap[itemName];
      if (!sourceItem) continue;

      // Determine the realm group for this source item (lowest realm among its recipes)
      let minRealmIdx = Infinity;
      for (const r of realmRecipes) {
        if (r.realm === 'any') {
          minRealmIdx = Math.min(minRealmIdx, 0);
        } else {
          const idx = realms.indexOf(r.realm as Realm);
          if (idx >= 0) minRealmIdx = Math.min(minRealmIdx, idx);
        }
      }
      const groupRealm = realms[minRealmIdx === Infinity ? 0 : minRealmIdx];

      if (!groupByRealm.has(groupRealm)) {
        groupByRealm.set(groupRealm, []);
      }
      groupByRealm.get(groupRealm)!.push({ sourceItem, recipes: realmRecipes });
    }

    // Sort groups by realm index
    const sortedRealms = [...groupByRealm.keys()].sort(
      (a, b) => realms.indexOf(b) - realms.indexOf(a),
    );

    for (const realm of sortedRealms) {
      const items = groupByRealm.get(realm)!;
      // Sort items within group by name
      items.sort((a, b) =>
        t(a.sourceItem.displayName ?? a.sourceItem.name).localeCompare(
          t(b.sourceItem.displayName ?? b.sourceItem.name),
        ),
      );
      groups.push({ realm, items });
    }

    const output: ReactNode[] = [];

    for (const group of groups) {
      output.push(
        <Box
          key={group.realm}
          sx={[
            {
              display: 'flex',
              mt: 2,
              mb: 1,
            },
            (theme) => ({
              background: `linear-gradient(to right, transparent, ${theme.palette.divider}, transparent)`,
              mx: 2,
            }),
          ]}
        >
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
          <Typography
            sx={{
              fontSize: '110%',
              alignSelf: 'center',
              color: 'text.secondary',
            }}
          >
            {t(`${realmToName[group.realm]} (${realmToTier[group.realm]})`)}
          </Typography>
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
        </Box>,
      );

      for (const { sourceItem, recipes } of group.items) {
        const discoveredRecipes = recipes.filter((r) =>
          inventory.recipes.some((inv) => inv.name === r.name),
        );
        const undiscoveredCount = recipes.length - discoveredRecipes.length;

        output.push(
          <Box
            key={sourceItem.name}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 0.5,
              borderRadius: 1,
            }}
          >
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={sourceItem}
                  equipped={undefined}
                  entity={getPlayerCombatEntity()}
                  craftingEntity={getPlayerCraftingEntity()}
                  player={player}
                />
              )}
            >
              <Box>
                <ItemComponent item={sourceItem} equipped={false} />
              </Box>
            </GameTooltip>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                minWidth: '300px',
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: '100%',
                }}
              >
                {t(sourceItem.displayName ?? sourceItem.name)}
              </Typography>
              <Typography
                sx={[
                  {
                    color: undiscoveredCount === 0 ? 'success.main' : 'text.secondary',
                  },
                  {
                    fontSize: '85%',
                  },
                  undiscoveredCount === 0
                    ? (theme) => ({
                        '& .tooltip-num': { color: theme.palette.success.main },
                      })
                    : {},
                ]}
              >
                {parseTooltipLine(
                  t('<num>{discovered}</num>/{total} discovered', {
                    discovered: discoveredRecipes.length,
                    total: recipes.length,
                  }),
                )}
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 0.5,
                flexGrow: 1,
              }}
            >
              {discoveredRecipes.map((recipe) => (
                <GameTooltip
                  key={recipe.name}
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
                    <ItemComponent
                      item={getRecipeDisplayItem(recipe)}
                      equipped={false}
                      removeOverlays
                    />
                  </Box>
                </GameTooltip>
              ))}
              {Array.from({ length: undiscoveredCount }).map((_, i) => (
                <Box
                  key={`unknown-${i}`}
                  style={{
                    border: `5px outset ${getItemBorderCol('recipe')}`,
                  }}
                  sx={{
                    alignSelf: 'center',
                    width: '75px',
                    height: '75px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    background: 'rgb(50,50,50)',
                  }}
                >
                  <Typography
                    sx={{
                      color: 'white',
                      textAlign: 'center',
                      fontSize: '400%',
                      fontFamily: 'unknown',
                    }}
                  >
                    {t('?')}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>,
        );
      }
    }

    return output;
  };

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={background} screenEffect="dust" />
      <GameDialog
        id={tutorialContexts.research}
        onClose={() => dispatch(navigate('location'))}
        closeSfx="BuildingLeave"
        width="lg"
        height="76vh"
        title={t(buildingTypeToName.research, undefined, 'location')}
      >
        <GameFlowBinding flow={researchFlow} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            pt: 2,
            flexGrow: 1,
            gap: 1,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mt: 1,
              px: 2,
            }}
          >
            <ScrollableTabs
              value={tab}
              onChange={(_e, val) => {
                setTab(val);
                playSfx('ChangeTab');
              }}
              textColor="secondary"
              indicatorColor="secondary"
              centered
            >
              <Tab
                value="vault"
                label={
                  <Typography
                    onMouseEnter={() => playSfx('Hover')}
                    sx={{
                      fontWeight: 600,
                    }}
                  >
                    {t('Vault')}
                  </Typography>
                }
              />
              <Tab
                value="discovered"
                label={
                  <Typography
                    onMouseEnter={() => playSfx('Hover')}
                    sx={{
                      fontWeight: 600,
                    }}
                  >
                    {t('Research Log')}
                  </Typography>
                }
              />
            </ScrollableTabs>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
              }}
            >
              <Typography
                sx={{
                  fontSize: '100%',
                  color: 'text.secondary',
                }}
              >
                {parseTooltipLine(
                  t('Discovered <num>{discovered}</num>/{total} ({percent}%)', {
                    discovered: researchStats.discoveredCount,
                    total: researchStats.totalCount,
                    percent: researchStats.percentage,
                  }),
                )}
              </Typography>
              <Typography
                sx={{
                  fontSize: '100%',
                  color: 'text.secondary',
                }}
              >
                {parseTooltipLine(
                  t('Speed <num>{speed}x</num> from <num>{count}</num> glyphs', {
                    speed: speed.toFixed(2),
                    count: research.glyphs.length,
                  }),
                )}
              </Typography>
            </Box>
          </Box>

          {pending.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Badge badgeContent={pending.length} color="secondary">
                <GameButton data-controller-default="true" fancyBorder onClick={openUnveil}>
                  {t('Unveil Discoveries')}
                </GameButton>
              </Badge>
            </Box>
          )}

          {tab === 'vault' && (
            <DndProvider backend={HTML5Backend}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  flexGrow: 1,
                  minHeight: 0,
                  gap: 1,
                  px: 2,
                  pb: 1,
                }}
              >
                {sectionHeading(t('Glyphs'))}
                <ResearchGlyphNodes />

                {sectionHeading(t('Queue'), t('drag to reorder'))}
                <TutorialWrapper elementId={researchQueue}>
                  <Box>
                    <ResearchQueue
                      queue={research.queue}
                      calendar={calendar}
                      speed={speed}
                      onReorder={(fromIndex, toIndex) =>
                        dispatch(
                          reorderResearchQueue({
                            material: research.queue[fromIndex].material,
                            toIndex,
                          }),
                        )
                      }
                      onRemove={(material) => {
                        dispatch(cancelResearch(material));
                        playSfx('ChangeTab');
                      }}
                      onDropMaterial={loadMaterial}
                      onCollect={openUnveil}
                    />
                  </Box>
                </TutorialWrapper>

                {sectionHeading(t('Materials', {}, 'itemKindPlural'), t('drag one onto the queue'))}
                <TutorialWrapper elementId={researchMaterials}>
                  <Box
                    data-controller-region="research-materials"
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignContent: 'flex-start',
                      gap: 1.5,
                      flexGrow: 1,
                      minHeight: 0,
                      pt: 0.5,
                      pb: 1,
                      overflowY: 'auto',
                    }}
                  >
                    {getResearchable()}
                  </Box>
                </TutorialWrapper>
              </Box>
            </DndProvider>
          )}
          {tab === 'discovered' && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                pb: 1,
                overflowY: 'auto',
              }}
            >
              {getDiscovered()}
            </Box>
          )}
        </Box>
      </GameDialog>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
            pointerEvents: 'auto',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>
      {unveiling && (
        <ResearchUnveilDialog
          discoveries={unveiling}
          player={player}
          breakthrough={breakthrough}
          onClose={() => {
            setUnveiling(undefined);
            dispatch(clearPendingDiscoveries());
            playSfx('TakeItem');
          }}
        />
      )}
      {month.monthEnd && !unveiling && <MonthEndDialog />}
    </Box>
  );
};
