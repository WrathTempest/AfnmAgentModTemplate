import { getNeutralTechniqueLabel } from '../../../util/getNeutralTechniqueLabel';
import { Search } from '@mui/icons-material';
import {
  Box,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Checkbox,
  Chip,
  Divider,
  Tab,
  TextField,
  Typography,
  CircularProgress,
} from '@mui/material';
import React, { useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { techniqueMap } from '../../../data/techniques/techniques';
import type { RootState } from '../../../store';
import { defaultTechniqueFilters } from '../../../store/slices/characterUiPreferencesSlice';
import {
  TechniqueFilterPreferenceScope,
  useTechniqueFilterState,
} from './TechniqueFilterContext';
import { elementToName, techniqueElements } from '../../../types/element';
import { rarities } from '../../../types/rarity';
import { Realm, realmToName, realmToTier, realms } from '../../../types/realm';
import { KnownTechnique, Technique } from '../../../types/technique';
import { getFullMasteryPool } from '../../../data/techniques/mastery/mastery';
import { getMasteryRealm } from '../../../util/masteryUtils';
import { groupTechniquesGrid } from '../../../util/groupItems';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { getTechniqueTypes, isOriginTechnique } from '../../../util/techniqueTypes';
import { passesTechniqueFilter } from '../../../util/techniqueFilter';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameButton } from '../../mui/GameButton';
import { PopoverButton } from '../../mui/PopoverButton';
import { TechniqueSearchContext } from './TechniqueSearchIndex';
import { useTechniqueSearch } from './useTechniqueSearch';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import GestureGroupedVirtuoso from '../../mui/GestureGroupedVirtuoso';
import { ScrollableTabs } from '../../mui/ScrollableTabs';
import { getSeparatorBackground } from '../../../util/getSeparatorBackground';
import {
  getTechniqueEffectFilterKeys,
  getTechniqueEffectFilters,
} from '../../../util/techniqueEffectFilter';
import { t } from '../../../util/translation';
import type { StoredStance } from '../../../types/entity';
import type { ControllerTabButtons } from '../../../types/controller';

const EMPTY_FAVOURITE_TECHNIQUES: string[] = [];

type TechniqueEffectFilterGroup = 'requirements' | 'consumes' | 'produces' | 'converts' | 'effects';

const techniqueEffectFilterGroupOrder: TechniqueEffectFilterGroup[] = [
  'requirements',
  'consumes',
  'produces',
  'converts',
  'effects',
];

const techniqueEffectFilterGroupLabels: Record<TechniqueEffectFilterGroup, string> = {
  requirements: 'Requirements',
  consumes: 'Consumes',
  produces: 'Produces',
  converts: 'Converts',
  effects: 'Combat Effects',
};

interface FilteredTechniqueGridProps {
  knownTechniques: KnownTechnique[];
  columns: number;
  realm: Realm;
  stances: StoredStance[];
  cycleId?: string;
  filterPreferenceScope?: TechniqueFilterPreferenceScope;
  controllerButtons: ControllerTabButtons;
  renderTechnique: (
    technique: Technique,
    first: boolean,
    matchesFilter: boolean,
  ) => React.ReactNode;
}

export const FilteredTechniqueGrid = ({
  knownTechniques,
  columns,
  realm,
  stances,
  cycleId,
  filterPreferenceScope = 'player',
  controllerButtons,
  renderTechnique,
}: FilteredTechniqueGridProps) => {
  const playSfx = usePlaySfx();
  const index = useContext(TechniqueSearchContext);
  if (!index) throw new Error('TechniqueSearchProvider is missing');
  const {
    filter,
    filterMode,
    filters: techniqueFilters,
    setFilter,
    setFilterMode,
    setFilters,
  } = useTechniqueFilterState(filterPreferenceScope);
  const {
    usedInStance: filterToUsedInStance,
    notUsedInCycle: filterToNotUsedInCycle = false,
    masteries: selectedMasteries,
    text: contentFilter,
    effects: selectedEffectFilters,
    excludeEffects: excludeSelectedEffects = false,
  } = techniqueFilters;
  const masteryLabelId = useId();
  const filterIgnoreMasteries = selectedMasteries.includes('ignoreMasteries');
  const favouriteTechniques = useSelector(
    (state: RootState) => state.player.player.favouriteTechniques ?? EMPTY_FAVOURITE_TECHNIQUES,
  );
  const [effectFilterSearch, setEffectFilterSearch] = useState<string>('');
  const previousTechniqueFilter = useRef(filter);
  // Debounce the raw input so the (potentially expensive) filter pipeline
  // only re-runs after the player pauses typing, instead of on every
  // keystroke. 150 ms is short enough to feel live and long enough to
  // coalesce normal typing into a single recomputation.
  const debouncedContentFilter = useDebouncedValue(contentFilter, 150);

  const actualTechniques = useMemo(
    () => knownTechniques.filter((known) => techniqueMap[known.name]).map(techniqueFromKnown),
    [knownTechniques],
  );
  let hasOrigin = false;
  const categories = new Set<string>();
  const noneCategories: string[] = [];
  for (const technique of actualTechniques) {
    const types = getTechniqueTypes(technique);

    if (technique.noneType) {
      if (!noneCategories.includes(technique.noneType)) {
        noneCategories.push(technique.noneType);
      }
    }

    if (isOriginTechnique(technique)) {
      hasOrigin = true;
    } else {
      for (const el of types) {
        if (el !== 'none') categories.add(el);
      }
    }
  }
  const tabs = [
    { value: 'all', label: t('All') },
    ...(favouriteTechniques.length
      ? [{ value: 'favourites', label: t('Favourites', {}, 'favourites') }]
      : []),
    ...techniqueElements
      .filter((element) => categories.has(element))
      .map((element) => ({
        value: element,
        label: t(elementToName[element], {}, 'element'),
      })),
    ...(hasOrigin ? [{ value: 'origin', label: t('Origin') }] : []),
    ...noneCategories.map((value) => ({ value, label: getNeutralTechniqueLabel(value) })),
  ];
  const validTab = tabs.some((tab) => tab.value === filter);
  useEffect(() => {
    if (!validTab) setFilter('all');
  }, [validTab, setFilter]);

  const categoryTechniques = useMemo(
    () =>
      actualTechniques.filter((technique) =>
        filter === 'favourites'
          ? favouriteTechniques.includes(technique.name) && !isOriginTechnique(technique)
          : passesTechniqueFilter(technique, filter),
      ),
    [actualTechniques, favouriteTechniques, filter],
  );
  const effectFilterTechniques = useMemo(() => {
    if (!filterIgnoreMasteries) return categoryTechniques;

    const knownByName = new Map<string, KnownTechnique>(
      knownTechniques
        .filter((known) => techniqueMap[known.name])
        .map((known) => [known.name, known]),
    );
    return categoryTechniques.map((technique) => {
      const known = knownByName.get(technique.name);
      return known
        ? techniqueFromKnown({ name: known.name, enhancement: known.enhancement })
        : technique;
    });
  }, [categoryTechniques, filterIgnoreMasteries, knownTechniques]);
  const effectFilters = useMemo(
    () => getTechniqueEffectFilters(effectFilterTechniques, filterIgnoreMasteries),
    [effectFilterTechniques, filterIgnoreMasteries],
  );
  const filteredEffectFilters = useMemo(() => {
    const query = effectFilterSearch.trim().toLowerCase();
    return effectFilters.filter((option) => !query || option.label.toLowerCase().includes(query));
  }, [effectFilterSearch, effectFilters]);

  useEffect(() => {
    if (previousTechniqueFilter.current !== filter) {
      previousTechniqueFilter.current = filter;
      setFilters({ effects: [], excludeEffects: false });
    }
    setEffectFilterSearch('');
  }, [filter, setFilters]);
  const masteryOptions = [
    { value: 'notMastered', label: t('Not fully mastered'), chip: t('Missing Mastery') },
    { value: 'weakMastery', label: t('Below max mastery'), chip: t('Weak Mastery') },
    { value: 'ignoreMasteries', label: t('Ignore masteries'), chip: t('Ignore Masteries') },
  ];
  const matchingEffects = useMemo(() => {
    if (!selectedEffectFilters.length) return categoryTechniques;
    const availableEffectKeys = new Set(effectFilters.map(({ key }) => key));
    const activeEffectFilters = selectedEffectFilters.filter((key) => availableEffectKeys.has(key));
    if (!activeEffectFilters.length) return categoryTechniques;
    const effectTechniquesByName = new Map(
      effectFilterTechniques.map((technique) => [technique.name, technique]),
    );
    return categoryTechniques.filter((technique) => {
      const effectTechnique = effectTechniquesByName.get(technique.name) ?? technique;
      const keys = getTechniqueEffectFilterKeys(effectTechnique, filterIgnoreMasteries);
      return excludeSelectedEffects
        ? !activeEffectFilters.some((key) => keys.has(key))
        : activeEffectFilters.every((key) => keys.has(key));
    });
  }, [
    categoryTechniques,
    effectFilters,
    effectFilterTechniques,
    selectedEffectFilters,
    excludeSelectedEffects,
    filterIgnoreMasteries,
  ]);
  const candidates = useMemo(() => {
    // Build a name → known technique lookup so the 'weak mastery' filter can
    // resolve each mastery slot's masterable rarity from the pool. The original
    // `knownTechniques[i].mastery[j].name` is lost after `techniqueFromKnown`,
    // so we look it up here.
    const knownByName = new Map<string, KnownTechnique>(
      knownTechniques.filter((k) => techniqueMap[k.name]).map((k) => [k.name, k]),
    );
    return matchingEffects.filter((e) => {
      if (selectedMasteries.includes('notMastered')) {
        if (realms.indexOf(getMasteryRealm(realm)) === (e.mastery?.length ?? 0)) {
          return false;
        }
      }
      if (selectedMasteries.includes('weakMastery')) {
        if (e.mastery && e.mastery.length > 0) {
          const known = knownByName.get(e.name);
          // A mastery slot is "weak" when its current tier is below the slot's
          // masterable max rarity. Hide the technique only when every slot
          // already matches its max.
          const allAtMax = e.mastery.every((m, i) => {
            const knownMastery = known?.mastery?.[i];
            if (!knownMastery) return true;
            const pool = getFullMasteryPool(e, realms[i + 1]);
            const masteryEntry = pool[knownMastery.name];
            if (!masteryEntry) return true;
            const currentIdx = rarities.indexOf(m.rarity ?? 'mundane');
            const maxIdx = rarities.indexOf(masteryEntry.rarity);
            return currentIdx >= maxIdx;
          });
          if (allAtMax) {
            return false;
          }
        }
      }
      if (filterToUsedInStance) {
        if (!stances.some((s) => s.techniques.includes(e.name))) {
          return false;
        }
      }
      if (
        filterToNotUsedInCycle &&
        cycleId &&
        stances.some(
          (s) =>
            s.stanceRule?.kind === 'conditionalRotation' &&
            s.stanceRule.cycleId === cycleId &&
            s.techniques.includes(e.name),
        )
      ) {
        return false;
      }
      return true;
    });
  }, [
    matchingEffects,
    knownTechniques,
    selectedMasteries,
    realm,
    filterToUsedInStance,
    filterToNotUsedInCycle,
    cycleId,
    stances,
  ]);
  const candidateNames = new Set(candidates.map((entry) => entry.name));
  const { matchingTechniques, searching } = useTechniqueSearch(
    index,
    knownTechniques,
    debouncedContentFilter.toLowerCase(),
    filterIgnoreMasteries,
  );
  const matches = (name: string) => candidateNames.has(name) && matchingTechniques.has(name);
  const showHighlights = filterMode === 'highlight';
  const grouped = groupTechniquesGrid(
    showHighlights ? actualTechniques : matchingEffects,
    columns,
    (technique) => showHighlights || matches(technique.name),
  );
  return (
    <>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
        }}
      >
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
              tooltip={t('Filter techniques')}
            >
              <Box
                sx={{
                  m: 1,
                  width: '360px',
                  maxWidth: 'calc(100vw - 32px)',
                  maxHeight: '80vh',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                }}
              >
                <Box
                  sx={{
                    display: 'grid',
                    gridAutoRows: 'max-content',
                    gap: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    px: 0.5,
                    py: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '150%',
                      fontWeight: 600,
                      textAlign: 'center',
                    }}
                  >
                    {t('Technique Filters')}
                  </Typography>
                  <FormControl fullWidth size="small" color="secondary">
                    <InputLabel id={`${masteryLabelId}-display`}>{t('Filter display')}</InputLabel>
                    <Select
                      labelId={`${masteryLabelId}-display`}
                      label={t('Filter display')}
                      value={filterMode}
                      onChange={(event) => {
                        setFilterMode(event.target.value === 'highlight' ? 'highlight' : 'hide');
                        playSfx('ChangeTab');
                      }}
                    >
                      <MenuItem value="hide">{t('Hide non-matching')}</MenuItem>
                      <MenuItem value="highlight">{t('Dim non-matching')}</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControlLabel
                    label={t('Used in a stance')}
                    control={
                      <Checkbox
                        color="secondary"
                        checked={filterToUsedInStance}
                        onChange={(event) => {
                          setFilters({ usedInStance: event.target.checked });
                          playSfx('ChangeTab');
                        }}
                      />
                    }
                  />
                  {cycleId && (
                    <FormControlLabel
                      label={t('Not used in this cycle')}
                      control={
                        <Checkbox
                          color="secondary"
                          checked={filterToNotUsedInCycle}
                          onChange={(event) => {
                            setFilters({ notUsedInCycle: event.target.checked });
                            playSfx('ChangeTab');
                          }}
                        />
                      }
                    />
                  )}
                  <FormControl fullWidth size="small" color="secondary" sx={{ minWidth: 0 }}>
                    <InputLabel id={masteryLabelId}>{t('Masteries')}</InputLabel>
                    <Select
                      multiple
                      labelId={masteryLabelId}
                      label={t('Masteries')}
                      value={selectedMasteries}
                      onChange={(event) => {
                        const value = event.target.value;
                        setFilters({
                          masteries: typeof value === 'string' ? value.split(',') : value,
                        });
                        playSfx('ChangeTab');
                      }}
                      renderValue={(selected) =>
                        masteryOptions
                          .filter((option) => selected.includes(option.value))
                          .map((option) => option.label)
                          .join(', ')
                      }
                    >
                      {masteryOptions.map(({ value, label }) => (
                        <MenuItem key={value} value={value}>
                          <Checkbox
                            checked={selectedMasteries.includes(value)}
                            tabIndex={-1}
                            disableRipple
                            color="secondary"
                          />
                          {label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Box
                    sx={{
                      display: 'flex',
                    }}
                  >
                    <TextField
                      label={t('Filter')}
                      placeholder={t('Filter techniques, prefix with - to hide')}
                      fullWidth
                      autoFocus
                      color="secondary"
                      value={contentFilter}
                      onChange={(e) => setFilters({ text: e.target.value })}
                    />
                  </Box>
                  {filter !== 'favourites' && effectFilters.length > 0 && (
                    <>
                      <Divider />
                      <Typography sx={{ fontSize: '140%', fontWeight: 600, textAlign: 'center' }}>
                        {effectFilterSearch.trim()
                          ? t('Technique Effects ({shown} of {total})', {
                              shown: filteredEffectFilters.length,
                              total: effectFilters.length,
                            })
                          : t('Technique Effects ({count})', { count: effectFilters.length })}
                      </Typography>
                      <Typography sx={{ opacity: 0.75, textAlign: 'center' }}>
                        {excludeSelectedEffects
                          ? t('Techniques must not have any selected effects')
                          : t('Techniques must match every selected effect')}
                      </Typography>
                      <FormControlLabel
                        label={t('Exclude selected effects')}
                        control={
                          <Checkbox
                            color="secondary"
                            checked={excludeSelectedEffects}
                            onChange={(event) => {
                              setFilters({ excludeEffects: event.target.checked });
                              playSfx('ChangeTab');
                            }}
                          />
                        }
                      />
                      <TextField
                        label={t('Search effects')}
                        placeholder={t('Type to find effects')}
                        size="small"
                        color="secondary"
                        value={effectFilterSearch}
                        onChange={(event) => setEffectFilterSearch(event.target.value)}
                      />
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          minHeight: 0,
                          maxHeight: '32vh',
                          minWidth: 0,
                          overflowY: 'auto',
                          overscrollBehaviorY: 'contain',
                          scrollbarGutter: 'stable',
                          scrollbarWidth: 'thin',
                          scrollbarColor: 'rgba(255, 215, 0, 0.8) rgba(139, 69, 19, 0.3)',
                          '&::-webkit-scrollbar': { width: '8px' },
                          '&::-webkit-scrollbar-track': {
                            background: 'rgba(139, 69, 19, 0.3)',
                            borderRadius: '4px',
                          },
                          '&::-webkit-scrollbar-thumb': {
                            background: 'rgba(255, 215, 0, 0.8)',
                            borderRadius: '4px',
                            border: '1px solid rgba(139, 69, 19, 0.5)',
                          },
                          '&::-webkit-scrollbar-thumb:hover': {
                            background: 'rgba(255, 215, 0, 1)',
                          },
                        }}
                      >
                        {techniqueEffectFilterGroupOrder.map((group) => {
                          const groupFilters = filteredEffectFilters.filter(
                            (option) => option.group === group,
                          );
                          if (groupFilters.length === 0) return null;
                          const totalGroupFilters = effectFilters.filter(
                            (option) => option.group === group,
                          ).length;

                          return (
                            <Box key={group} sx={{ mb: 1 }}>
                              <Typography
                                sx={{
                                  fontWeight: 600,
                                  borderBottom: '1px solid',
                                  borderColor: 'divider',
                                  mb: 0.5,
                                }}
                              >
                                {t(techniqueEffectFilterGroupLabels[group])} (
                                {effectFilterSearch.trim()
                                  ? `${groupFilters.length} / ${totalGroupFilters}`
                                  : totalGroupFilters}
                                )
                              </Typography>
                              {groupFilters.map(({ key, label }) => (
                                <FormControlLabel
                                  key={key}
                                  label={label}
                                  sx={{ mx: 0, display: 'flex' }}
                                  control={
                                    <Checkbox
                                      color="secondary"
                                      checked={selectedEffectFilters.includes(key)}
                                      onChange={(event) => {
                                        setFilters({
                                          effects: event.target.checked
                                            ? [...selectedEffectFilters, key]
                                            : selectedEffectFilters.filter(
                                                (selectedKey) => selectedKey !== key,
                                              ),
                                        });
                                        playSfx('ChangeTab');
                                      }}
                                    />
                                  }
                                />
                              ))}
                            </Box>
                          );
                        })}
                        {filteredEffectFilters.length === 0 && (
                          <Typography sx={{ opacity: 0.75, py: 1 }}>
                            {t('No effects match this search')}
                          </Typography>
                        )}
                      </Box>
                      {selectedEffectFilters.length > 0 && (
                        <GameButton
                          onClick={() => {
                            setFilters({ effects: [], excludeEffects: false });
                            playSfx('ChangeTab');
                          }}
                        >
                          {t('Clear Effect Filters')}
                        </GameButton>
                      )}
                    </>
                  )}
                </Box>
                <GameButton
                  sx={{ flexShrink: 0 }}
                  onClick={() => {
                    setFilters(defaultTechniqueFilters);
                    setEffectFilterSearch('');
                    playSfx('ChangeTab');
                  }}
                >
                  {t('Clear Filters')}
                </GameButton>
              </Box>
            </PopoverButton>
          </Box>
          <ScrollableTabs
            controllerButtons={controllerButtons}
            value={filter}
            onChange={(e, val) => {
              setFilter(val);
              playSfx('ChangeTab');
            }}
            textColor="secondary"
            indicatorColor="secondary"
            variant="scrollable"
            scrollButtons="auto"
          >
            {tabs.map(({ value, label }) => (
              <Tab
                key={value}
                value={value}
                label={
                  <Typography onMouseEnter={() => playSfx('Hover')} sx={{ fontWeight: 600 }}>
                    {label}
                  </Typography>
                }
              />
            ))}
          </ScrollableTabs>
        </Box>
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          mt: 1,
          gap: 1,
        }}
      >
        {filterToUsedInStance && (
          <Chip
            label={t('In Stance')}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              setFilters({ usedInStance: false });
              playSfx('ChangeTab');
            }}
          />
        )}
        {cycleId && filterToNotUsedInCycle && (
          <Chip
            label={t('Not in Cycle')}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              setFilters({ notUsedInCycle: false });
              playSfx('ChangeTab');
            }}
          />
        )}
        {masteryOptions
          .filter((option) => selectedMasteries.includes(option.value))
          .map(({ value, chip }) => (
            <Chip
              key={value}
              label={chip}
              sx={{ alignSelf: 'center' }}
              onDelete={() => {
                setFilters({ masteries: selectedMasteries.filter((key) => key !== value) });
                playSfx('ChangeTab');
              }}
            />
          ))}
        {contentFilter && (
          <Chip
            label={t('Filter: {value}', { value: contentFilter })}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              setFilters({ text: '' });
              playSfx('ChangeTab');
            }}
          />
        )}
        {selectedEffectFilters.map((key) => {
          const effectFilter = effectFilters.find((option) => option.key === key);
          return effectFilter ? (
            <Chip
              key={key}
              label={
                excludeSelectedEffects
                  ? t('Exclude: {value}', { value: effectFilter.label })
                  : effectFilter.label
              }
              sx={{ alignSelf: 'center' }}
              onDelete={() => {
                setFilters({
                  effects: selectedEffectFilters.filter((selectedKey) => selectedKey !== key),
                });
                playSfx('ChangeTab');
              }}
            />
          ) : null;
        })}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
        }}
      >
        {/* Show available matches while the remaining tooltip text is indexed. */}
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
                  {grouped.rows[index].map((technique, column) => (
                    <React.Fragment key={technique.name}>
                      {renderTechnique(
                        technique,
                        index === 0 && column === 0,
                        !showHighlights || matches(technique.name),
                      )}
                    </React.Fragment>
                  ))}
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
        ) : searching ? (
          <CircularProgress size={24} />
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
              <i>{t('No techniques match filters')}</i>
            </Typography>
          </Box>
        )}
      </Box>
    </>
  );
};
