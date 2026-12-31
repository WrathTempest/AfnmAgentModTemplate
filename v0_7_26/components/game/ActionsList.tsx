import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';
import { calculatePoolCost } from '../../util/getActionCost';
﻿import { Box, Checkbox, Divider, Tab, Typography, TextField, Chip } from '@mui/material';
import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { getCraftingVariables } from '../../util/craftingUtils';
import { CraftingTechnique, craftingTechniqueType } from '../../types/craftingTechnique';
import { realmToName, realmToTier, realms } from '../../types/realm';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { groupActionsGrid } from '../../util/groupItems';
import { usePlaySfx } from '../audio/usePlaySfx';
import { CraftingTechniqueTooltip } from '../tooltip/CraftingTechniqueTooltip';
import { GameTooltip } from '../tooltip/GameTooltip';
import CraftingActionComponent from './CraftingActionComponent';
import { defaultProgressState, defaultRecipeStats } from '../tooltip/defaultCraftingState';
import GestureGroupedVirtuoso from '../mui/GestureGroupedVirtuoso';
import { craftingTechniqueFromKnown } from '../../util/craftingTechniqueFromKnown';
import { unknownAction } from '../../data/crafting/unknownAction';
import { GameDialog } from './GameDialog';
import { EditCraftingTechnique } from './techniques/EditCraftingTechnique';
import { craftingTechniqueTypeToName } from '../../types/crafting';
import { ScrollableTabs } from '../mui/ScrollableTabs';
import { Search } from '@mui/icons-material';
import { PopoverButton } from '../mui/PopoverButton';
import { GameButton } from '../mui/GameButton';
import { matchesFilter } from '../../util/fuzzyMatch';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { createTooltipSearchText } from '../tooltip/tooltipSearchText';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import { simpleFusionTechnique } from '../../data/tutorial/tutorialIds';
import { simpleFusion } from '../../data/crafting/newGameActions';
import TutorialWrapper from '../tutorial/TutorialWrapper';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { t } from '../../util/translation';
import {
  getReferencedBuffNames,
  getFrequentlyReferencedBuffNames,
} from '../tooltip/craftingBuffUtils';
import { questHighlightSx } from './questHighlightSx';
import { getMasteryRealm } from '../../util/masteryUtils';

const buffFilterPrefix = 'buff:';

const isBuffFilterKey = (key: string): boolean => key.startsWith(buffFilterPrefix);

const buffNameFromFilterKey = (key: string): string => key.slice(buffFilterPrefix.length);

export const ActionsList: React.FC<{ highlightCraftingMasteryStep?: boolean }> = ({
  highlightCraftingMasteryStep = false,
}) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<string | undefined>(undefined);
  const [contentFilter, setContentFilter] = useState<string>('');
  const [filterToUsedInLoadout, setFilterToUsedInLoadout] = useState<boolean>(false);
  const [filterToNotFullyMastered, setFilterToNotFullyMastered] = useState<boolean>(false);

  const player = useSelector((state: RootState) => state.player.player);
  const craftingEntity = getPlayerCraftingEntity();

  const variables = getCraftingVariables(craftingEntity, defaultRecipeStats, defaultProgressState);

  const knownTechniques = useMemo(() => {
    // Drop the unknownAction placeholder for techniques whose name has been
    // removed from craftingTechniqueMap (stale saves, renamed/removed actions).
    // The placeholder renders as "Unknown Action" with successChance 0 and a
    // broken mastery dialog ("Mastery not found." on every slot), so it must
    // never be exposed to the player. Mirrors the combat stance pattern where
    // unknown techniques are skipped in getTechniquesInStance.
    return player.craftingTechniques
      .map(craftingTechniqueFromKnown)
      .filter((t) => t.name !== unknownAction.name && t.icon !== unknownAction.icon);
  }, [player.craftingTechniques]);

  // Debounce so the filter pipeline only re-runs after the player pauses
  // typing instead of on every keystroke.
  const debouncedContentFilter = useDebouncedValue(contentFilter, 150);

  // The player searches over the same text the tooltip shows them. Nothing
  // renders until a search term exists, and each action's text is cached from
  // then on, so the per-keystroke work is a substring check.
  const searchText = createTooltipSearchText<CraftingTechnique>((technique) => (
    <CraftingTechniqueTooltip
      technique={technique}
      entity={craftingEntity}
      recipe={defaultRecipeStats}
      progressState={defaultProgressState}
    />
  ));

  const techniqueCategories = new Set<string>();
  for (const technique of knownTechniques) {
    techniqueCategories.add(technique.type);
  }
  const buffCategories = getFrequentlyReferencedBuffNames(knownTechniques);
  const matchesTechniqueFilter = (technique: CraftingTechnique): boolean => {
    if (filter === 'all') return true;
    if (isBuffFilterKey(filter)) {
      const buffName = buffNameFromFilterKey(filter);
      return getReferencedBuffNames(technique).includes(buffName);
    }
    return technique.type === filter;
  };
  const visibleActions = knownTechniques
    .filter((e) => {
      if (!matchesTechniqueFilter(e)) return false;

      // Filter to loadout
      if (filterToUsedInLoadout) {
        if (!player.craftingLoadout?.find((l) => e.name === l)) {
          return false;
        }
      }

      if (
        filterToNotFullyMastered &&
        (e.mastery?.length ?? 0) >= realms.indexOf(getMasteryRealm(player.realm))
      ) {
        return false;
      }

      // Apply content filter
      if (debouncedContentFilter) {
        if (!matchesFilter(searchText(e), debouncedContentFilter.toLowerCase())) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const grouped = groupActionsGrid(visibleActions, 14, filter);
  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <GameFlowBinding flow={() => choiceFlow('inspect_crafting_technique', selected ?? '', knownTechniques.map(technique => ({ id: technique.name, label: technique.name, select: () => {
        setSelected(technique.name);
        playSfx('ChangeTab');
        if (technique.name === simpleFusion.name) dispatch(advanceTutorial(simpleFusionTechnique));
      } })))} />
      <Box
        sx={{
          display: 'flex',
        }}
      >
        <Box
          sx={{
            mr: -2,
            zIndex: 2,
          }}
        >
          <PopoverButton
            buttonContent={<Search />}
            buttonStyle="icon"
            tooltip={t('Filter actions')}
          >
            <Box
              sx={{
                m: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <Typography
                sx={{
                  fontSize: '150%',
                  fontWeight: 600,
                  textAlign: 'center',
                }}
              >
                {t('Action Filters')}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <TextField
                  label={t('Filter')}
                  placeholder={t('Filter actions, prefix with - to hide')}
                  fullWidth
                  autoFocus
                  color="secondary"
                  value={contentFilter}
                  onChange={(e) => setContentFilter(e.target.value)}
                />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <Checkbox
                  color="secondary"
                  checked={filterToUsedInLoadout}
                  onChange={(e) => {
                    setFilterToUsedInLoadout(e.target.checked);
                    playSfx('ChangeTab');
                  }}
                />
                <Typography
                  sx={{
                    alignSelf: 'center',
                  }}
                >
                  {t('Used in loadout')}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <Checkbox
                  color="secondary"
                  checked={filterToNotFullyMastered}
                  onChange={(e) => {
                    setFilterToNotFullyMastered(e.target.checked);
                    playSfx('ChangeTab');
                  }}
                />
                <Typography
                  sx={{
                    alignSelf: 'center',
                  }}
                >
                  {t('Not fully mastered')}
                </Typography>
              </Box>
              <GameButton
                onClick={() => {
                  setContentFilter('');
                  setFilterToUsedInLoadout(false);
                  setFilterToNotFullyMastered(false);
                  playSfx('ChangeTab');
                }}
              >
                {t('Clear Filters')}
              </GameButton>
            </Box>
          </PopoverButton>
        </Box>
        <ScrollableTabs
          controllerButtons="triggers"
          value={filter}
          onChange={(e, val) => {
            setFilter(val as string);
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
          {craftingTechniqueType
            .filter((e) => techniqueCategories.has(e))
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
                    {t(craftingTechniqueTypeToName[e], {}, 'craftingTechniqueType')}
                  </Typography>
                }
                value={e}
              />
            ))}
          {Array.from(buffCategories)
            .sort((a, b) => a.localeCompare(b))
            .map((buffName) => (
              <Tab
                key={buffFilterPrefix + buffName}
                label={
                  <Typography
                    onMouseEnter={() => playSfx('Hover')}
                    sx={{
                      fontWeight: 600,
                    }}
                  >
                    {t(buffName)}
                  </Typography>
                }
                value={buffFilterPrefix + buffName}
              />
            ))}
        </ScrollableTabs>
      </Box>
      <Box
        sx={{
          display: 'flex',
          mt: 1,
          gap: 1,
        }}
      >
        {filterToUsedInLoadout && (
          <Chip
            label={t('In Loadout')}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              setFilterToUsedInLoadout(false);
              playSfx('ChangeTab');
            }}
          />
        )}
        {filterToNotFullyMastered && (
          <Chip
            label={t('Not fully mastered')}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              setFilterToNotFullyMastered(false);
              playSfx('ChangeTab');
            }}
          />
        )}
        {contentFilter && (
          <Chip
            label={t('Filter: {value}', { value: contentFilter })}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              setContentFilter('');
              playSfx('ChangeTab');
            }}
          />
        )}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
        }}
      >
        {grouped.rows.length > 0 ? (
          <GestureGroupedVirtuoso
            style={{ width: '100%', height: '100%', position: 'absolute' }}
            groupCounts={grouped.groups.map((e) => e.count)}
            itemContent={(index, groupIndex) => {
              return (
                <Box
                  key={grouped.groups[groupIndex].realm + 'items' + index}
                  sx={{
                    display: 'flex',
                  }}
                >
                  {grouped.rows[index].map((technique) => {
                    const successChance =
                      technique.successChance + (variables.successChanceBonus || 0);

                    let poolCost = technique.poolCost;

                    poolCost = calculatePoolCost(poolCost, variables.qiCostReduction, 0, variables.qiCostPenalty);

                    return (
                      <GameTooltip
                        provider={() => (
                          <CraftingTechniqueTooltip
                            technique={technique}
                            entity={craftingEntity}
                            recipe={defaultRecipeStats}
                            progressState={defaultProgressState}
                          />
                        )}
                      >
                        <TutorialWrapper
                          key={technique.name}
                          elementId={simpleFusionTechnique}
                          enabled={Boolean(technique.name === simpleFusion.name)}
                        >
                          <Box
                            onMouseEnter={() => playSfx('Hover')}
                            sx={
                              highlightCraftingMasteryStep && technique.name === simpleFusion.name
                                ? { '& > [role="button"]': questHighlightSx }
                                : undefined
                            }
                          >
                            <CraftingActionComponent
                              technique={technique}
                              successChance={successChance}
                              canUse
                              onClick={(technique) => {
                                setSelected(technique.name);
                                playSfx('ChangeTab');
                                dispatch(advanceTutorial(simpleFusionTechnique));
                              }}
                              flipPad
                              overridePoolCost={poolCost}
                            />
                          </Box>
                        </TutorialWrapper>
                      </GameTooltip>
                    );
                  })}
                </Box>
              );
            }}
            groupContent={(i) => (
              <Box
                key={grouped.groups[i].realm}
                sx={[
                  {
                    display: 'flex',
                  },
                  (theme) => ({
                    background: getSeparatorBackground(theme),
                    mx: 2,
                  }),
                ]}
              >
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                <Typography
                  sx={{
                    fontSize: '90%',
                    alignSelf: 'center',
                    opacity: 0.8,
                  }}
                >
                  {t(
                    `${realmToName[grouped.groups[i].realm]} (${realmToTier[grouped.groups[i].realm]})`,
                  )}
                </Typography>
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
              </Box>
            )}
          />
        ) : (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                alignSelf: 'center',
                fontSize: '120%',
                mt: 10,
              }}
            >
              <i>{t('No actions match filters')}</i>
            </Typography>
          </Box>
        )}
      </Box>
      {selected && (
        <GameDialog
          id="actions-list-edit-crafting-action"
          onClose={() => setSelected(undefined)}
          width="lg"
          showBackdrop
          title={t('Edit Crafting Action')}
        >
          <EditCraftingTechnique
            technique={player.craftingTechniques.find((e) => e.technique === selected)!}
            highlightMasteryButton={
              highlightCraftingMasteryStep && selected === simpleFusion.name
            }
          />
        </GameDialog>
      )}
    </Box>
  );
};
