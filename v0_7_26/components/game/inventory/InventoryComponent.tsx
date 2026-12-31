import { GameFlowBinding } from '../../../mcp/GameFlowBinding';
import { itemSelectionFlow } from '../../../mcp/itemSelectionFlow';
import { inspectItem } from '../../../mod/inventoryInspection';
import { useInventoryActionDialogs } from './inventoryActionDialogs';
import { Box, Checkbox, Chip, Divider, Tab, TextField, Typography, useTheme } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import { getIconStroke } from '../../../util/getIconStroke';
import { equipmentRow } from '../../../data/tutorial/tutorialIds';
import { t } from '../../../util/translation';
import { Item, ItemKind, itemKinds, itemKindPluralToName } from '../../../types/item';
import { realms } from '../../../types/realm';
import { formatNumber } from '../../../util/formatNumber';
import { getFullItem } from '../../../util/getFullItem';
import { groupItemsGrid } from '../../../util/groupItems';
import { useInventoryActionContext } from './useInventoryActionContext';
import { matchesInventorySummary, useInventoryFilters } from './useInventoryFilters';
import { PopoverButton } from '../../mui/PopoverButton';
import { GameButton } from '../../mui/GameButton';
import { fuzzyMatch } from '../../../util/fuzzyMatch';
import { ScrollableTabs } from '../../mui/ScrollableTabs';
import { EquipmentComponent } from '../EquipmentComponent';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { VirtualInventoryGrid } from './VirtualInventoryGrid';

import { Diamond, Search, Sell } from '@mui/icons-material';
import { unknownItem } from '../../../data/items/unknownItem';
import { getItemKey } from '../../../util/itemMatching';
import { useModTabs } from '../../../mod/useModTabs';
import { ModTabContent } from '../../../mod/ModTabContent';

export const InventoryComponent: React.FC = () => {
  const actionContext = useInventoryActionContext();
  const { player, breakthrough, inventory, playSfx } = actionContext;
  const {
    filters: { isUsableItem, matchesInventoryCategory },
    searchText,
  } = useInventoryFilters(player, breakthrough, actionContext);
  const theme = useTheme();
  const { openingCrystal } = useInventoryActionDialogs();

  const [category, setCategory] = useState<'all' | 'favourites' | 'usable' | ItemKind | string>(
    'all',
  );
  const modTabs = useModTabs('inventory');


  const [hideLowerRealm, setHideLowerRealm] = useState<boolean>(false);
  const [filter, setFilter] = useState<string>('');
  const [searchResults, setSearchResults] = useState<{
    filter: string;
    source: Item[];
    matches: Item[];
  } | null>(null);

  const fullItems = useMemo(() => inventory.items.map(getFullItem), [inventory.items]);

  const eligibleItems = useMemo(
    () =>
      fullItems.filter(
        (item) =>
          item.name !== unknownItem.name &&
          (!hideLowerRealm ||
            item.kind === 'transport_seal' ||
            item.realm === 'any' ||
            realms.indexOf(item.realm) >= realms.indexOf(player.realm)),
      ),
    [fullItems, hideLowerRealm, player.realm],
  );

  const quickMatches = useMemo(() => {
    if (!filter) {
      return eligibleItems;
    }

    return eligibleItems.filter((item) => matchesInventorySummary(item, filter));
  }, [eligibleItems, filter]);

  useEffect(() => {
    if (!filter) {
      setSearchResults(null);
      return;
    }

    const query = filter.toLowerCase();
    const quickMatchSet = new Set(quickMatches);
    const matches = [...quickMatches];

    if (eligibleItems.every((item) => quickMatchSet.has(item) || searchText.isCached(item))) {
      setSearchResults({
        filter,
        source: fullItems,
        matches: eligibleItems.filter(
          (item) => quickMatchSet.has(item) || fuzzyMatch(searchText(item), query),
        ),
      });
      return;
    }

    let index = 0;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    setSearchResults({ filter, source: fullItems, matches: [...matches] });

    const searchBatch = () => {
      if (cancelled) {
        return;
      }

      const batchEnd = Math.min(index + 4, eligibleItems.length);
      while (index < batchEnd) {
        const item = eligibleItems[index];
        index += 1;

        if (!quickMatchSet.has(item) && fuzzyMatch(searchText(item), query)) {
          matches.push(item);
        }
      }

      setSearchResults({ filter, source: fullItems, matches: [...matches] });

      if (index < eligibleItems.length) {
        timeout = setTimeout(searchBatch, 0);
      }
    };

    timeout = setTimeout(searchBatch, 0);

    return () => {
      cancelled = true;
      if (timeout !== undefined) {
        clearTimeout(timeout);
      }
    };
  }, [eligibleItems, filter, fullItems, quickMatches, searchText]);

  const items = useMemo(() => {
    if (!filter) {
      return eligibleItems;
    }

    if (searchResults?.filter === filter && searchResults.source === fullItems) {
      return searchResults.matches;
    }

    return quickMatches;
  }, [eligibleItems, filter, fullItems, quickMatches, searchResults]);

  const usableItems = useMemo(
    () => category === 'usable' ? items.filter(isUsableItem) : undefined,
    [category, items, isUsableItem],
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      set.add(item.kind);
      if (matchesInventoryCategory(item, 'favourites')) set.add('favourites');
    }
    if (usableItems ? usableItems.length > 0 : items.some(isUsableItem)) set.add('usable');
    return set;
  }, [items, isUsableItem, matchesInventoryCategory, usableItems]);

  useEffect(() => {
    const isModTab = modTabs.some((entry) => entry.id === category);
    if (filter && !categories.has(category) && !isModTab) {
      setCategory('all');
    }
  }, [filter, categories, category, modTabs]);

  const groupedItems = useMemo(
    () =>
      groupItemsGrid(
        usableItems ?? items,
        14,
        player.realm,
        category === 'usable' ? 'all' : (category as 'all' | 'favourites' | ItemKind),
        inventory.favoritedItems ? new Set(inventory.favoritedItems) : undefined,
      ),
    [items, player.realm, usableItems, category, inventory.favoritedItems],
  );

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        pt: 3,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          gap: '50px',
        }}
      >
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 600,
              alignSelf: 'center',
            }}
          >
            {t('Spirit Stones')}
          </Typography>
          <Diamond
            sx={{
              color: 'gold',
              strokeWidth: '1px',
              alignSelf: 'center',
              mx: 1,
            }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
          <Typography
            sx={{
              color: 'white',
              fontSize: '120%',
              fontWeight: 600,
              alignSelf: 'center',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {formatNumber(inventory.money)}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 600,
              alignSelf: 'center',
            }}
          >
            {t('Sect Favour')}
          </Typography>
          <Sell
            sx={{
              color: 'gold',
              strokeWidth: '1px',
              alignSelf: 'center',
              mx: 1,
            }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
          <Typography
            sx={{
              color: 'white',
              fontSize: '120%',
              fontWeight: 600,
              alignSelf: 'center',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {formatNumber(inventory.favour)}
          </Typography>
        </Box>
      </Box>
      <TutorialWrapper elementId={equipmentRow}>
        <Box
          sx={{
            mt: -3,
          }}
        >
          <EquipmentComponent loadoutHeaderMaxWidth="28%" />
        </Box>
      </TutorialWrapper>
      <Divider />
      <Box
        sx={{
          display: 'flex',
        }}
      >
        <Box
          sx={{
            mr: -2,
          }}
        >
          <PopoverButton buttonStyle="icon" buttonContent={<Search />} tooltip={t('Filter items')}>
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
                {t('Item Filters')}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <Checkbox
                  color="secondary"
                  checked={hideLowerRealm}
                  onChange={(e) => {
                    setHideLowerRealm(e.target.checked);
                    playSfx('ChangeTab');
                  }}
                />
                <Typography
                  sx={{
                    alignSelf: 'center',
                  }}
                >
                  {t('Hide lower realm items')}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <TextField
                  label={t('Filter')}
                  placeholder={t('Type to filter items')}
                  fullWidth
                  autoFocus
                  color="secondary"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </Box>
              <GameButton
                onClick={() => {
                  setHideLowerRealm(false);
                  setFilter('');
                  playSfx('ChangeTab');
                }}
              >
                {t('Clear Filters')}
              </GameButton>
            </Box>
          </PopoverButton>
        </Box>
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
          {categories.has('usable') && (
            <Tab
              label={
                <Typography
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {t('Usable')}
                </Typography>
              }
              value="usable"
            />
          )}
          {categories.has('favourites') && (
            <Tab
              label={
                <Typography
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {t('Favourites', {}, 'favourites')}
                </Typography>
              }
              value="favourites"
            />
          )}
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
          {modTabs.map((modTab) => (
            <Tab
              key={modTab.key}
              value={modTab.id}
              label={
                <Typography
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {t(modTab.title)}
                </Typography>
              }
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
        {hideLowerRealm && (
          <Chip
            label={t('Hide lower realm')}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              setHideLowerRealm(false);
              playSfx('ChangeTab');
            }}
          />
        )}
        {filter && (
          <Chip
            label={t('Filter: ') + filter}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              setFilter('');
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
        {(() => {
          const activeModTab = modTabs.find((entry) => entry.id === category);
          if (activeModTab) {
            return <ModTabContent key={activeModTab.key} tab={activeModTab} />;
          }
          return <VirtualInventoryGrid groupedItems={groupedItems} />;
        })()}
      </Box>
      <GameFlowBinding flow={() => itemSelectionFlow(fullItems.map((item) => ({
        id: getItemKey(item),
        item,
        disabled: openingCrystal,
        select: () => inspectItem(item),
      })))} />
    </Box>
  );
};
