import { addMetric } from '../util/playerMetrics';
import { z } from 'zod';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { defineGameFlow } from '../mcp/gameFlows';
import { mechanics } from '../mcp/gameMechanics';
import { Search } from '@mui/icons-material';
import { Box, Chip, Divider, List, ListSubheader, Tab, TextField, Typography } from '@mui/material';
import { ReactNode, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import background from '../assets/screens/recipeLibrary/background.png';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { GameDialog } from '../components/game/GameDialog';
import { RecipeScrollCard } from '../components/game/recipes/RecipeScrollCard';
import PlayerComponent from '../components/game/PlayerComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { GameButton } from '../components/mui/GameButton';
import { PopoverButton } from '../components/mui/PopoverButton';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import { itemMap } from '../data/items/items';
import { locationMap } from '../data/locations/locations';
import type { RootState } from '../store';
import { addRecipeBatch, removeFavour, removeMoney } from '../store/slices/inventorySlice';
import { navigate } from '../store/slices/screenSlice';
import {
  Item,
  ItemKind,
  RecipeItem,
  buyItemCostMap,
  itemKindPluralToName,
  itemKinds,
} from '../types/item';
import { GameLocation, RecipeLibraryBuilding } from '../types/location';
import { rarities, rarityCostScaling } from '../types/rarity';
import { realmScaling, realmToName, realmToTier, realms } from '../types/realm';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../components/hooks/usePlayerCraftingEntities';
import { ScrollableTabs } from '../components/mui/ScrollableTabs';
import { setFlag } from '../store/slices/gameDataSlice';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { observerRecipes } from '../data/flags/guildFlags';
import { formatNumber } from '../util/formatNumber';
import { getSeparatorBackground } from '../util/getSeparatorBackground';

export const RecipeLibraryScreen: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const { flags } = useGameFlags();

  const locationName = useSelector((state: RootState) => state.location.current);
  const location: GameLocation = locationMap[locationName];

  const buildingDef: RecipeLibraryBuilding = location.buildings?.find(
    (e) => e.kind === 'recipe',
  ) as RecipeLibraryBuilding;

  const [filter, setFilter] = useState<'all' | ItemKind>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');

  const [learnt, setLearnt] = useState<string>();

  const baseRealm = player.realmOverride ?? player.realm;
  const contentRealm = player.contentRealmOverride;
  const effectiveRealm =
    contentRealm && realms.indexOf(contentRealm) > realms.indexOf(baseRealm)
      ? contentRealm
      : baseRealm;
  const playerRealmIndex = Math.max(1, realms.indexOf(effectiveRealm));

  let activityMessage: string;
  let titleMessage: string;
  if (location.name === 'Nine Mountain Sect') {
    activityMessage = t('Browsing the sect recipe library');
    titleMessage = t('Sect Recipe Library');
  } else if (location.name === 'Falling Star Observatory') {
    activityMessage = t("Browsing the Star Observer's recipe library");
    titleMessage = t("Star Observer's Recipe Library");
  } else {
    activityMessage = t('Browsing a recipe library');
    titleMessage = t('Recipe Library', undefined, 'screenLabel');
  }
  useDiscordPresence(activityMessage);

  const knownRecipes = new Set(inventory.recipes.map((recipe) => recipe.name));
  const floors = realms.slice(0, playerRealmIndex + 1).reverse().map((realm) => {
    const recipes = (buildingDef?.recipePool[realm] ?? [])
      .map((name) => itemMap[name])
      .filter((item): item is RecipeItem => item?.kind === 'recipe' && !knownRecipes.has(item.name))
      .sort(
        (a, b) =>
          itemKinds.indexOf(a.baseItem.kind) - itemKinds.indexOf(b.baseItem.kind) ||
          rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) ||
          a.name.localeCompare(b.name),
      );
    return { realm, recipes };
  });
  const recipes = floors.flatMap((floor) => floor.recipes);
  const categories = new Set(recipes.map((recipe) => recipe.baseItem.kind));
  const activeFilter = filter === 'all' || categories.has(filter) ? filter : 'all';

  useEffect(() => {
    if (filter !== activeFilter) {
      setFilter(activeFilter);
    }
  }, [activeFilter, filter]);

  const getItemCost = (item: Item) => {
    return Math.floor(
      buyItemCostMap[item.kind] *
        realmScaling[item.realm] *
        rarityCostScaling[item.rarity] *
        (item.valueTier ?? 1) *
        0.5,
    );
  };

  const usesTokens = location.name === 'Falling Star Observatory';
  const usesFavour = location.name === 'Nine Mountain Sect';
  const balance = usesTokens ? (flags[observerRecipes] ?? 0) : usesFavour ? inventory.favour : inventory.money;
  const canAfford = (cost: number) => balance >= cost || (!usesTokens && balance < 0);
  const price = (item: RecipeItem) => usesTokens ? 1 : getItemCost(item);
  const search = searchFilter.trim().toLowerCase();
  const visibleFloors = floors.map(({ realm, recipes }) => ({
    realm,
    recipes: recipes.filter((item) =>
      (activeFilter === 'all' || item.baseItem.kind === activeFilter) &&
      (!search || t(item.name.replace(' Recipe', '')).toLowerCase().includes(search)),
    ),
  }));
  const visibleRecipes = [...new Set(visibleFloors.flatMap((floor) => floor.recipes))];
  const total = visibleRecipes.reduce((sum, item) => sum + price(item), 0);
  const currencyLabel = usesTokens ? t('Recipe Tokens') : usesFavour ? t('Sect Favour') : t('Spirit Stones');

  const buyRecipes = (items: RecipeItem[]) => {
    const cost = items.reduce((sum, item) => sum + price(item), 0);
    if (!items.length || !canAfford(cost)) return;
    dispatch(addRecipeBatch(items.map((item) => item.name)));
    if (usesTokens) dispatch(setFlag({ flag: observerRecipes, value: balance - cost }));
    else if (usesFavour) dispatch(removeFavour(cost));
    else dispatch(removeMoney(cost));
    addMetric('recipeLibraryPurchases/' + location.name, items.length);
    const currency = usesTokens ? 'Recipe Tokens' : usesFavour ? 'Sect Favour' : 'Spirit Stones';
    addMetric('recipeLibrarySpending/' + currency, cost);
    setLearnt(items.length === 1
      ? t('Learnt {count}', { count: items[0].name })
      : t('Learnt {count} recipes', { count: String(items.length) }));
    playSfx('SelectItem');
  };

  const createRecipeItem = (item: RecipeItem) => {
    const cost = price(item);
    const disabled = !canAfford(cost);

    return (
      <GameTooltip
        key={item.name}
        provider={() => (
          <ItemTooltip
            item={item}
            equipped={undefined}
            entity={getPlayerCombatEntity()}
            craftingEntity={getPlayerCraftingEntity()}
            player={player}
          />
        )}
      >
        <Box sx={{ minWidth: 0 }}>
          <RecipeScrollCard
            recipe={item}
            cost={usesTokens ? undefined : cost}
            disabled={disabled}
            onPurchase={() => {
              if (disabled) return;
              buyRecipes([item]);
            }}
          />
        </Box>
      </GameTooltip>
    );
  };

  const createRecipes = () => {
    if (!buildingDef) {
      return null;
    }

    const output: ReactNode[] = [];

    for (const { realm, recipes: floorRecipes } of visibleFloors) {
      if (floorRecipes.length === 0) {
        continue;
      }
      output.push(
        <li key={`section-${realm}`}>
          <ul style={{ margin: 0, padding: 0 }}>
            <ListSubheader
              disableGutters
              sx={(theme) => ({
                background: getSeparatorBackground(theme),
                mx: 2,
              })}
            >
              <Box
                key={realm}
                sx={{
                  display: 'flex',
                  mt: 1,
                  mb: 1,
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
            <Box
              key={realm + 'recipes'}
              sx={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fill, minmax(min(100%, max(150px, 9.375em, calc((100% - 60px) / 6))), 1fr))',
                gap: '8px 12px',
                px: 2,
                pb: 2,
              }}
            >
              {floorRecipes.map((item) => createRecipeItem(item))}
            </Box>
          </ul>
        </li>,
      );
    }

    output.push(
      <Box
        key="catalogue-bottom-space"
        sx={{
          mt: 2,
        }}
      />,
    );

    if (output.length === 1 && searchFilter.trim() !== '') {
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 6,
          }}
        >
          <Typography
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('No recipes found')}
          </Typography>
        </Box>
      );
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
        id="recipe-library"
        onClose={() => dispatch(navigate('location'))}
        removePad
        closeSfx="BuildingLeave"
        title={titleMessage}
      >
        <GameFlowBinding flow={() => {
          const currency = usesTokens ? 'recipeTokens' : usesFavour ? 'favour' : 'money';
          return defineGameFlow(z.object({ recipe: z.string(), maxCost: z.number().nonnegative() }).strict(), {
            name: 'learn_library_recipe',
            description: 'Search every unlocked floor of the recipe library and learn an unknown recipe with a spending ceiling.',
            priority: 0,
            state: { currency, balance },
            options: recipes.map(item => ({ id: item.name, realm: item.realm, kind: item.baseItem.kind, cost: price(item) })),
            optionDetails: option => {
              const recipe = recipes.find(item => item.name === option.id);
              return recipe ? { recipe: mechanics(recipe), result: mechanics(recipe.baseItem) } : {};
            },
            plan(input) {
              const item = recipes.find(item => item.name === input.recipe);
              if (!item) throw new Error('Recipe unavailable or already learned.');
              const cost = price(item);
              if (!canAfford(cost) || cost > input.maxCost) throw new Error('Insufficient funds or spending ceiling exceeded.');
              return { summary: { recipe: item.name, cost, currency }, commit: () => buyRecipes([item]) };
            },
          });
        }} />
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            mt: 2,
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
              }}
            >
              <PopoverButton
                buttonStyle="icon"
                buttonContent={<Search />}
                tooltip={t('Filter recipes')}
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
                    {t('Recipe Filters')}
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                    }}
                  >
                    <TextField
                      label={t('Filter')}
                      placeholder={t('Type to filter recipes by name')}
                      fullWidth
                      autoFocus
                      color="secondary"
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                    />
                  </Box>
                  <GameButton
                    onClick={() => {
                      setSearchFilter('');
                      playSfx('ChangeTab');
                    }}
                  >
                    {t('Clear Filters')}
                  </GameButton>
                </Box>
              </PopoverButton>
            </Box>
            <ScrollableTabs
              value={activeFilter}
              onChange={(e, val) => {
                setFilter(val);
                setSearchFilter('');
                playSfx('ChangeTab');
              }}
              textColor="secondary"
              indicatorColor="secondary"
              variant="scrollable"
              scrollButtons="auto"
              sx={{ mr: 10, mt: 1 }}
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
          </Box>
          {location.name === 'Falling Star Observatory' && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                mr: 10,
                mt: 1,
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('Recipe Tokens: {count}', {
                  count: String(flags[observerRecipes] ?? 0),
                })}
              </Typography>
            </Box>
          )}
          <Box
            sx={{
              display: 'flex',
              mt: 1,
              gap: 1,
            }}
          >
            {searchFilter && (
              <Chip
                label={t('Filter: {value}', { value: searchFilter })}
                sx={{ alignSelf: 'center' }}
                onDelete={() => {
                  setSearchFilter('');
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
            <List
              data-controller-grid
              data-controller-region="recipe-library"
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
              {createRecipes()}
            </List>
          </Box>
          {visibleRecipes.length > 0 && (
            <Box sx={{
              mx: 2,
              px: 1,
              py: 1,
              borderTop: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
            }}>
              <Typography variant="body2" color="text.secondary" sx={{ mr: 'auto' }}>
                {visibleRecipes.length === 1
                  ? t('1 recipe')
                  : t('{count} recipes', { count: String(visibleRecipes.length) })}
              </Typography>
              <Typography variant="body2">
                {t('{amount} {currency}', { amount: formatNumber(total), currency: currencyLabel })}
              </Typography>
              <GameButton disabled={!canAfford(total)} onClick={() => buyRecipes(visibleRecipes)}>
                {usesTokens ? t('Learn All') : t('Buy All')}
              </GameButton>
            </Box>
          )}
        </Box>
      </GameDialog>
      {learnt && (
        <GameDialog
          id="recipe-library-learnt"
          onClose={() => setLearnt(undefined)}
          showBackdrop
          width="xs"
          height="30vh"
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Typography
              sx={{
                fontSize: '150%',
                alignSelf: 'center',
              }}
            >
              {learnt}
            </Typography>
          </Box>
        </GameDialog>
      )}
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
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>
    </Box>
  );
};
