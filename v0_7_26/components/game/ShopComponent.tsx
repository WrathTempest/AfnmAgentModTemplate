import { getEquippedFlames } from '../../util/equippedFlames';
import { findFlameSlot, getFlameSlots } from '../../util/getFlameSlots';
import { cssVariableStyle } from '../../util/inlineStyles';
import { useGameFlow } from '../../mcp/useGameFlow';
import { shopFlow } from '../../mcp/shopFlow';
import {
  Favorite,
  FavoriteBorder,
  FirstPage,
  KeyboardArrowLeft,
  KeyboardArrowRight,
  LastPage,
  Search,
} from '@mui/icons-material';
import {
  Box,
  Divider,
  IconButton,
  InputAdornment,
  Tab,
  TextField,
  Typography,
} from '@mui/material';
import { ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import {
  AffinityFruitItem,
  Item,
  ItemCostMap,
  ItemDesc,
  ItemKind,
  itemKinds,
  itemKindPluralToName,
} from '../../types/item';
import { rarities, rarityCostScaling } from '../../types/rarity';
import { Realm, realmScaling, realms } from '../../types/realm';
import { reputationTierToName } from '../../types/stat';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { getCharismaDiscount } from '../../util/getCharismaDiscount';
import { getFullItem } from '../../util/getFullItem';
import { getReputationTierName } from '../../util/getReputationTierName';
import { usePlaySfx } from '../audio/usePlaySfx';
import { GameButton } from '../mui/GameButton';
import { GameSplitButton } from '../mui/GameSplitButton';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import { GameDialog } from './GameDialog';
import ItemComponent from './ItemComponent';
import { RealmGroupHeader } from './RealmGroupHeader';
import { getQuestCurrentStep } from '../../store/slices/questSlice';
import { useGameFlags } from '../hooks/useGameFlags';
import { formatNumber } from '../../util/formatNumber';
import { NumericField } from '../mui/NumericField';
import GestureGroupedVirtuoso from '../mui/GestureGroupedVirtuoso';
import { compareItem, itemBelongsInRealmGroup } from '../../util/groupItems';
import { ScrollableTabs } from '../mui/ScrollableTabs';
import { getItemMinStacks, isItemInEquipmentLoadout } from '../../util/isItemInEquipmentLoadout';
import { itemsMatch, getItemKey } from '../../util/itemMatching';
import { t } from '../../util/translation';
import { techniqueElements } from '../../types/element';
import { calcAffinityFruitsNeeded } from '../../util/calcAffinityFruitsNeeded';
import { buildPinnedIngredientMap } from '../../util/buildPinnedIngredientMap';
import { filterKnownShopItems } from './filterKnownShopItems';
import { getShopItemCost, isShopItemSellable } from './getShopItemCost';
import { getShopItemHeldCount } from './getShopItemHeldCount';
import type { ControllerTabButtons } from '../../types/controller';
import { controllerPositionTarget } from '../controller/controllerDom';
import { useControllerActions } from '../controller/useControllerActions';
import { formationPartFlag } from '../../data/items/combatConsumables/formationParts/formationFlag';

interface ShopComponentProps {
  controllerButtons?: ControllerTabButtons;
  items: { item: Item; reputation: number; valueModifier: number }[];
  valueMap: ItemCostMap;
  money: number;
  moneyName: string;
  moneyIcon: ReactNode;
  mode: 'buy' | 'sell' | 'deposit' | 'withdraw';
  moneyAction: string;
  costMultiplier: number;
  charisma: number;
  onPurchase: (items: Item[], itemCost: Record<string, number>, totalCost: number) => void;
  refreshMonths: number;
  reputation: number;
  reputationGroup: string;

  /**
   * If set in BUY mode, the BUY price is floored to never drop below the
   * equivalent SELL price (computed using this value map and multiplier, with no
   * charisma discount). This is what guarantees BUY >= SELL in markets where the
   * player can both buy and sell, even when charisma discounts the buy price.
   */
  minValueMap?: ItemCostMap;
  minValueMultiplier?: number;

  storageMode?: boolean;

  tokenCostOverrides?: Record<string, number>;
  /**
   * Names of items in the shop stock that are sold as a bundle: cost shown is for
   * the entire stack and the buy button moves the full stack atomically.
   */
  buyAsStackOverrides?: Set<string>;
  /**
   * Stable item keys (see `getItemKey`) the player has favourited in this shop.
   * Only meaningful in BUY mode: the per-item star toggle and the "Add all
   * favourites" split button appear when this prop is provided. The parent
   * owns persistence via the store.
   */
  favorites?: string[];
  /**
   * Toggle whether the given item key is a favourite in this shop. Required
   * whenever `favorites` is supplied so the per-item star stays interactive.
   */
  onToggleFavorite?: (itemKey: string) => void;
}

interface InventoryItem {
  item: Item;
  reputation: number;
  valueModifier: number;
}

export const ShopComponent: React.FC<ShopComponentProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const shopRef = useRef<HTMLDivElement>(null);

  const player = useSelector((state: RootState) => state.player.player);
  const knownManuals = useSelector((state: RootState) => state.player.knownManuals);
  const playerInventory = useSelector((state: RootState) => state.inventory);
  const calender = useSelector((state: RootState) => state.calendar);
  const quests = useSelector((state: RootState) => state.quests);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const playerState = getPlayerCombatEntity();
  const flags = useGameFlags().flags;
  const pinnedRecipes = useSelector(
    (state: RootState) => state.characterUiPreferences.recipeFilters.pinnedRecipes,
  );
  const pinnedReforgeItems =
    useSelector((state: RootState) => state.characterUiPreferences.pinnedReforgeItems) ?? [];

  // Map of item name -> array of pinned recipe/reforge names that need it
  const pinnedIngredientMap = useMemo(
    () => buildPinnedIngredientMap(pinnedRecipes, pinnedReforgeItems, flags),
    [pinnedRecipes, pinnedReforgeItems, flags],
  );

  const [category, setCategory] = useState<'all' | 'favourites' | ItemKind>('all');
  const [search, setSearch] = useState('');

  const favoriteKeys = useMemo(() => new Set(props.favorites ?? []), [props.favorites]);
  const isFavoriteItem = (item: Item) => favoriteKeys.has(getItemKey(item));
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [selection, setSelection] = useState<InventoryItem[]>([]);
  const stockRef = useRef<HTMLDivElement>(null);
  const lastStockFocus = useRef<HTMLElement | null>(null);
  const [itemsPerRow, setItemsPerRow] = useState(5);
  useLayoutEffect(() => {
    const stock = stockRef.current;
    if (!stock) return;
    const update = () =>
      setItemsPerRow(Math.max(1, Math.min(5, Math.floor((stock.clientWidth + 8) / 188))));
    const observer = new ResizeObserver(update);
    observer.observe(stock);
    update();
    return () => observer.disconnect();
  }, []);

  const restoreStockFocus = () => {
    if (document.documentElement.dataset.controllerActive !== 'true') return;
    const targets = [
      ...(stockRef.current?.querySelectorAll<HTMLElement>('[data-controller-position]') ?? []),
    ];
    const region = targets[0]?.closest<HTMLElement>('[data-controller-region]') ?? null;
    controllerPositionTarget(lastStockFocus.current, region, targets)?.focus({
      preventScroll: true,
    });
  };

  const [buyItem, setBuyItem] = useState<InventoryItem | undefined>(undefined);
  const [buyCount, setBuyCount] = useState<number>(1);

  const knownRecipeNames = new Set(playerInventory.recipes.map((r) => r.name));
  const knownManualNames = new Set(knownManuals?.map((manual) => manual.name));
  const knownCraftingTechniqueNames = new Set(player.craftingTechniques.map((t) => t.technique));
  const knownTechniqueNames = new Set(player.knownTechniques.map((t) => t.name));
  // Condensation arts in the player's inventory also count as "already owned"
  // so they cannot re-buy duplicates (see issue #11223). The selected
  // breakthrough art is mirrored into the same set (see issue #8628).
  const knownArtNames = new Set<string>();
  if (breakthrough.qiCondensation?.art?.name) {
    knownArtNames.add(breakthrough.qiCondensation.art.name);
  }
  for (const item of playerInventory.items) {
    if (!item.stacks || item.stacks <= 0) continue;
    if (getFullItem(item).kind === 'condensation_art') {
      knownArtNames.add(item.name);
    }
  }

  const getRawItemCost = (
    item: InventoryItem,
    valueMap: ItemCostMap,
    costMultiplier: number,
    charismaDiscount: number,
  ): number => {
    return getShopItemCost(
      item.item,
      valueMap,
      costMultiplier,
      item.valueModifier,
      charismaDiscount,
    );
  };

  const getItemCost = (item: InventoryItem) => {
    if (props.tokenCostOverrides && props.tokenCostOverrides[item.item.name] !== undefined) {
      return props.tokenCostOverrides[item.item.name];
    }

    if (!props.valueMap) {
      return 1;
    }

    if (props.mode === 'sell' && !isShopItemSellable(item.item)) {
      return 0;
    }

    let rawItemCost = getRawItemCost(
      item,
      props.valueMap,
      props.costMultiplier,
      props.mode === 'sell' ? 1 : getCharismaDiscount(props.charisma, item.item.realm),
    );

    if (props.minValueMap && props.minValueMultiplier) {
      const minValue = getRawItemCost(item, props.minValueMap, props.minValueMultiplier, 1);

      if (rawItemCost < minValue) {
        rawItemCost = minValue;
      }
    }

    return rawItemCost;
  };

  const knownStock = filterKnownShopItems(
    props.items,
    props.mode,
    player.realm,
    knownRecipeNames,
    knownCraftingTechniqueNames,
    knownTechniqueNames,
    knownArtNames,
    knownManualNames,
  );
  const availableStock =
    props.mode === 'sell' && !props.storageMode
      ? knownStock.filter((entry) => getItemCost(entry) > 0)
      : knownStock;
  const hasFavoritesInStock =
    (props.mode === 'buy' || props.mode === 'sell') &&
    availableStock.some((e) => isFavoriteItem(e.item));

  // If the last favourite is removed while its tab is open, fall back to "All"
  // rather than leaving the tab strip pointing at a tab that no longer renders.
  const activeCategory = category === 'favourites' && !hasFavoritesInStock ? 'all' : category;

  useEffect(() => {
    setInventory([
      ...availableStock.map((e) => ({
        item: { ...e.item },
        reputation: e.reputation,
        valueModifier: e.valueModifier,
      })),
    ]);
    setSelection([]);

    // If the current category is no longer represented in the new items (e.g. after
    // switching Buy/Sell in a market where the previous mode had a kind that the
    // new mode doesn't stock), fall back to "All" so the list isn't filtered down
    // to nothing.
    if (category !== 'all' && category !== 'favourites') {
      const availableKinds = new Set<string>();
      for (const item of availableStock) {
        availableKinds.add(item.item.kind);
      }
      if (!availableKinds.has(category)) {
        setCategory('all');
      }
    }
    // NOTE: `category` is intentionally excluded from the dependency array.
    // Switching tabs must not rebuild the inventory or clear the cart. The
    // user expects their selection to survive moving between category tabs.
    // The category fallback above still runs correctly when the underlying
    // items or mode change.
  }, [
    JSON.stringify(
      availableStock.map(({ item, reputation, valueModifier }) => [
        getItemKey(item),
        item.stacks,
        reputation,
        valueModifier,
      ]),
    ),
    props.mode,
    player.realm,
    knownRecipeNames.size,
    knownCraftingTechniqueNames.size,
    knownTechniqueNames.size,
    knownArtNames.size,
    knownManuals,
  ]);

  const categories = new Set<string>();
  for (const item of availableStock) {
    categories.add(item.item.kind);
  }

  const isBuyAsStack = (item: Item) => props.buyAsStackOverrides?.has(item.name) ?? false;

  useGameFlow(shopRef, () =>
    shopFlow({
      mode: props.mode,
      currency: props.moneyName,
      balance: props.storageMode ? -1 : props.money,
      cartOccupied: selection.length > 0,
      options: availableStock.map((entry) => {
        const item = entry.item;
        const id = getItemKey(item);
        const cost = props.storageMode ? 0 : getItemCost(entry);
        const protectedItem =
          props.mode === 'sell' && (playerInventory.favoritedItems ?? []).includes(id);
        const maxQuantity = protectedItem
          ? 0
          : Math.max(
              0,
              item.stacks -
                (props.mode === 'sell'
                  ? getItemMinStacks(item, player.storedEquipmentLoadouts)
                  : 0),
            );
        return {
          id,
          name: t(item.displayName ?? item.name),
          kind: item.kind,
          realm: item.realm,
          rarity: item.rarity,
          quantity: item.stacks,
          maxQuantity,
          unitCost: cost,
          bundle: isBuyAsStack(item),
          blockedReason:
            entry.reputation > props.reputation
              ? 'Insufficient reputation'
              : maxQuantity <= 0
                ? 'Protected or unavailable stock'
                : cost <= 0 && !props.storageMode
                  ? 'Not tradable'
                  : undefined,
        };
      }),
      item: (id) => availableStock.find((entry) => getItemKey(entry.item) === id)?.item,
      purchase: (items, costs, total) => {
        props.onPurchase(items, costs, total);
        setSelection([]);
        playSfx('BuySell');
      },
    }),
  );

  const getStackTotalCost = (item: InventoryItem) =>
    isBuyAsStack(item.item) ? getItemCost(item) : getItemCost(item) * item.item.stacks;

  const confirmSelection = () => {
    const validItems = selection.filter((e) => e.item.stacks > 0);
    if (validItems.length === 0) return;

    const itemCost: Record<string, number> = {};
    let totalCost = 0;
    for (const item of validItems) {
      const cost = getStackTotalCost(item);
      itemCost[item.item.name] = cost;
      totalCost += cost;
    }
    restoreStockFocus();
    props.onPurchase(
      validItems.map((e) => e.item),
      itemCost,
      totalCost,
    );
    setSelection([]);
    playSfx('BuySell');
  };

  useControllerActions(shopRef, () =>
    selection.some((e) => e.item.stacks > 0)
      ? {
          submit: {
            label: `${t('Confirm')} ${t(props.moneyAction)}`,
            run: confirmSelection,
          },
        }
      : {},
  );

  const currentSelectionCost = selection
    .map((e) => getStackTotalCost(e))
    .reduce((p, c) => p + c, 0);

  const moveItem = (
    item: InventoryItem,
    count: number,
    source: InventoryItem[],
    target: InventoryItem[],
  ) => {
    if (count <= 0) {
      return;
    }

    const sourceItem = source.find((e) => itemsMatch(e.item, item.item));

    if (sourceItem) {
      sourceItem.item = { ...sourceItem.item, stacks: sourceItem.item.stacks - count };
      if (sourceItem.item.stacks <= 0) {
        const sourceIndex = source.findIndex((e) => itemsMatch(e.item, item.item));
        source.splice(sourceIndex, 1);
      }
    }

    const targetItem = target.find((e) => itemsMatch(e.item, item.item));
    if (targetItem) {
      targetItem.item = { ...targetItem.item, stacks: targetItem.item.stacks + count };
    } else {
      target.push({ ...item, item: { ...item.item, stacks: count } });
    }
  };

  const buyAllStacks = (item: InventoryItem, cost: number) => {
    const newInventory = inventory.map((e) => ({ ...e }));
    const newSelection = selection.map((e) => ({ ...e }));

    let max = Math.min(
      item.item.stacks,
      props.money > 0 ? Math.floor((props.money - currentSelectionCost) / cost) : item.item.stacks,
    );

    if (props.mode === 'sell') {
      const minStacks = getItemMinStacks(item.item, player.storedEquipmentLoadouts);
      const shouldBlockSale = (playerInventory.favoritedItems ?? []).includes(
        getItemKey(item.item),
      );
      const maxSellable = shouldBlockSale ? 0 : item.item.stacks - minStacks;
      max = Math.min(max, maxSellable);
    }

    moveItem(item, max, newInventory, newSelection);
    setInventory(newInventory);
    setSelection(newSelection);
    playSfx('SelectItem');
  };

  const createInventoryItem = (item: InventoryItem, index: number) => {
    let existing: ItemDesc | undefined = undefined;
    if (item.item.kind === 'clothing') {
      existing = player.clothing;
    } else if (item.item.kind === 'talisman') {
      existing = player.talismans.length > 0 ? player.talismans[0] : undefined;
    } else if (item.item.kind === 'artefact') {
      existing = player.artefacts.length > 0 ? player.artefacts[0] : undefined;
    } else if (item.item.kind === 'cauldron') {
      existing = player.cauldron;
    } else if (item.item.kind === 'flame') {
      const flames = getEquippedFlames(player);
      existing = flames[findFlameSlot(flames, item.item, getFlameSlots(getPlayerCraftingEntity()))];
    } else if (item.item.kind === 'mount') {
      existing = player.mount;
    }

    const itemKey = getItemKey(item.item);
    const isFavorite = favoriteKeys.has(itemKey);

    const cost = getItemCost(item);
    const disabled =
      !props.storageMode &&
      props.money >= 0 &&
      (cost + currentSelectionCost > props.money ||
        (Boolean(item.reputation) && item.reputation > props.reputation));

    if (props.mode !== 'sell' && cost <= 0 && !props.storageMode) {
      return null;
    }

    const held = getShopItemHeldCount(item.item, playerInventory, player);

    const minStacks = getItemMinStacks(item.item, player.storedEquipmentLoadouts);
    const shouldBlockSale =
      props.mode === 'sell' &&
      (playerInventory.favoritedItems ?? []).includes(getItemKey(item.item));
    const maxSellable = shouldBlockSale ? 0 : item.item.stacks - minStacks;
    const inLoadout = isItemInEquipmentLoadout(item.item, player.storedEquipmentLoadouts);

    // Check if this item is needed for any pinned recipes (only show in buy mode)
    const pinnedEntriesForItem =
      props.mode === 'buy' ? (pinnedIngredientMap.get(item.item.name) ?? []) : [];
    const isPinnedIngredient = pinnedEntriesForItem.length > 0;

    // Use pre-computed quantities from pinnedIngredientMap
    const totalNeeded = isPinnedIngredient
      ? pinnedEntriesForItem.reduce((acc, entry) => acc + entry.quantity, 0)
      : 0;
    const alreadyHeld =
      (playerInventory.items.find((e) => e.name === item.item.name)?.stacks ?? 0) +
      (playerInventory.storage.find((e) => e.name === item.item.name)?.stacks ?? 0);
    const stillNeeded = Math.max(0, totalNeeded - alreadyHeld);

    return (
      <Box
        data-controller-item
        data-controller-focusable
        data-controller-key={`shop-${getItemKey(item.item)}`}
        data-controller-position={index}
        data-controller-default={index === 0 ? 'true' : undefined}
        data-controller-confirm-label={t(props.moneyAction)}
        data-controller-favourite-label={
          props.onToggleFavorite ? (isFavorite ? t('Unfavourite') : t('Favourite')) : undefined
        }
        aria-label={t(item.item.displayName ?? item.item.name)}
        tabIndex={-1}
        key={getItemKey(item.item)}
        style={cssVariableStyle({
          '--afnm-shopcomponent-0-0': isFavorite ? 1 : 0,
          background: item.reputation > props.reputation ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.1)',
          border:
            isPinnedIngredient && stillNeeded > 0
              ? '2px outset #84fc8a'
              : item.reputation
                ? '2px outset gold'
                : '2px solid transparent',
        })}
        sx={{
          mb: 2,
          maxWidth: '180px',
          width: '180px',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',

          // Set favourites stay visible; unset stars only appear on hover.
          '& .shopFavouriteToggle': {
            opacity: 'var(--afnm-shopcomponent-0-0)',
          },

          '&:hover .shopFavouriteToggle': { opacity: 1 },
        }}
      >
        {isPinnedIngredient && (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '110%',
                    fontWeight: 600,
                    mb: 0.5,
                  }}
                >
                  {t('Pinned Recipe Ingredient')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '90%',
                    mb: 0.5,
                  }}
                >
                  {t('Held: {held} / Total needed: {needed}', {
                    held: alreadyHeld,
                    needed: totalNeeded,
                  })}
                </Typography>
                {pinnedEntriesForItem.map((entry) => {
                  const displayName = t(entry.recipeDisplayName);
                  return (
                    <Typography
                      key={entry.recipeName}
                      sx={{
                        fontSize: '85%',
                        opacity: 0.8,
                      }}
                    >
                      {t('{operationName}: {needed}', {
                        operationName: displayName,
                        needed: entry.quantity,
                      })}
                    </Typography>
                  );
                })}
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                background: stillNeeded > 0 ? '#9fed3a' : '#15803d',
                animation:
                  stillNeeded > 0 ? 'pinnedIngredientGlow 2s ease-in-out infinite' : undefined,
              }}
              sx={{
                position: 'absolute',
                top: 2,
                right: 2,
                zIndex: 5,
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',

                '@keyframes pinnedIngredientGlow': {
                  '0%': {
                    boxShadow: '0 0 4px 1px rgba(139, 250, 144, 0.5)',
                  },
                  '50%': {
                    boxShadow: '0 0 10px 3px rgba(207, 250, 139, 0.9)',
                  },
                  '100%': {
                    boxShadow: '0 0 4px 1px rgba(148, 250, 139, 0.5)',
                  },
                },
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  fontSize: '70%',
                  fontWeight: 700,
                  lineHeight: 1,
                  textShadow: '0 0 4px rgba(0,0,0,0.8)',
                }}
              >
                {stillNeeded > 0 ? '!' : '✓'}
              </Typography>
            </Box>
          </GameTooltip>
        )}
        {(props.mode === 'buy' || props.mode === 'sell') && props.onToggleFavorite && (
          <Box
            className="shopFavouriteToggle"
            data-controller-ignore
            sx={{
              position: 'absolute',
              top: 4,
              left: 4,
              zIndex: 5,
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography variant="body2">
                    {isFavorite ? t('Unfavourite') : t('Favourite')}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <IconButton
                data-controller-favourite
                aria-pressed={isFavorite}
                size="small"
                aria-label={isFavorite ? t('Unfavourite') : t('Favourite')}
                onClick={(event) => {
                  event.stopPropagation();
                  props.onToggleFavorite?.(itemKey);
                  playSfx(isFavorite ? 'RemoveItem' : 'SelectItem');
                }}
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  color: 'var(--afnm-shopcomponent-12-0)',
                  background: 'rgba(0,0,0,0.45)',
                  '&:hover': { background: 'rgba(0,0,0,0.7)' },
                  padding: '4px',
                }}
                style={cssVariableStyle({
                  '--afnm-shopcomponent-12-0': isFavorite ? 'gold' : 'rgba(255,255,255,0.55)',
                })}
              >
                {isFavorite ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
              </IconButton>
            </GameTooltip>
          </Box>
        )}
        <Box
          style={{
            opacity: item.reputation > props.reputation ? 0.7 : undefined,
          }}
          sx={{
            mt: 2,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={item.item}
                equipped={existing ? getFullItem(existing) : undefined}
                entity={playerState}
                craftingEntity={getPlayerCraftingEntity()}
                player={player}
              />
            )}
          >
            <Box
              data-controller-item-tooltip
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 1,
              }}
            >
              <ItemComponent item={item.item} equipped={false} inLoadout={inLoadout} />
            </Box>
          </GameTooltip>
          <Box
            sx={{
              minHeight: '40px',
              maxHeight: '40px',
              mt: 1,
              overflow: 'hidden',
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                lineHeight: '20px',
                mx: 0.5,
                lineClamp: 2,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {t(item.item.displayName ?? item.item.name)}
            </Typography>
          </Box>
          {props.mode === 'buy' && (
            <Typography
              style={{
                opacity: held > 0 ? 0.6 : 0.3,
              }}
              sx={{
                mt: '5px',
                lineHeight: '10px',
                textAlign: 'center',
                fontSize: '90%',
              }}
            >
              {t('Held')} {held}
            </Typography>
          )}
          {!props.storageMode ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                my: 0.5,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                {props.moneyIcon}
                <Typography
                  aria-label={t(`{cost} {moneyName}`, {
                    cost,
                    moneyName: props.moneyName,
                  })}
                >
                  {formatNumber(cost)}
                </Typography>
              </Box>
              {isBuyAsStack(item.item) && (
                <Typography
                  sx={{
                    fontSize: '80%',
                    opacity: 0.75,
                  }}
                >
                  {t('Bundle of {count}', { count: item.item.stacks })}
                </Typography>
              )}
            </Box>
          ) : (
            <Box
              sx={{
                my: 0.5,
              }}
            />
          )}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mb: 1,
            }}
          >
            {item.item.stacks > 1 && !isBuyAsStack(item.item) ? (
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <Typography variant="body2">
                      {t('Right-click or Ctrl+Click to {action} all', {
                        action: t(props.moneyAction),
                      })}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <GameButton
                  data-controller-primary
                  data-controller-context-label={t('All stacks')}
                  disabled={disabled || (props.mode === 'sell' && maxSellable <= 0)}
                  onClick={(event) => {
                    const isRightClick = event.button === 2;
                    const isCtrlClick = event.ctrlKey;
                    if (item.item.stacks === 1 || isRightClick || isCtrlClick) {
                      buyAllStacks(item, cost);
                    } else {
                      setBuyItem(item);
                      setBuyCount(
                        props.mode === 'sell' || props.mode === 'deposit'
                          ? Math.min(item.item.stacks, maxSellable)
                          : 1,
                      );
                      playSfx('Learn');
                    }
                  }}
                  onContextMenu={(event) => {
                    event.preventDefault();
                    buyAllStacks(item, cost);
                  }}
                  sx={{ py: 0 }}
                >
                  {t(props.moneyAction)}
                </GameButton>
              </GameTooltip>
            ) : (
              <GameButton
                data-controller-primary
                data-controller-context-label={t('All stacks')}
                disabled={disabled || (props.mode === 'sell' && maxSellable <= 0)}
                onContextMenu={(event) => {
                  event.preventDefault();
                  buyAllStacks(item, cost);
                }}
                onClick={() => {
                  const newInventory = inventory.map((e) => ({ ...e }));
                  const newSelection = selection.map((e) => ({ ...e }));

                  let max: number;
                  if (isBuyAsStack(item.item)) {
                    max = item.item.stacks;
                  } else {
                    max = Math.min(
                      item.item.stacks,
                      props.money > 0
                        ? Math.floor((props.money - currentSelectionCost) / cost)
                        : item.item.stacks,
                    );
                  }

                  if (props.mode === 'sell') {
                    max = Math.min(max, maxSellable);
                  }

                  moveItem(item, max, newInventory, newSelection);

                  setInventory(newInventory);
                  setSelection(newSelection);
                  playSfx('SelectItem');
                }}
                sx={{ py: 0 }}
              >
                {t(props.moneyAction)}
              </GameButton>
            )}
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            position: 'absolute',
          }}
        >
          <Typography
            aria-hidden={item.reputation ? undefined : 'true'}
            aria-label={
              item.reputation
                ? t(`Requires {reputation} with {group}`, {
                    reputation: t(
                      reputationTierToName[getReputationTierName(item.reputation)],
                      {},
                      'reputationTier',
                    ),
                    group: t(props.reputationGroup),
                  })
                : undefined
            }

            style={{
              opacity: item.reputation ? undefined : 0,
            }}
            sx={{
              color: 'gold',
              lineHeight: '0',
              my: 0.5,
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t(`Requires {reputation}`, {
              reputation: t(
                reputationTierToName[getReputationTierName(item.reputation)],
                {},
                'reputationTier',
              ),
            })}
          </Typography>
          <Typography
            aria-hidden="true"

            style={{
              opacity: item.reputation ? undefined : 0,
            }}
            sx={{
              color: 'gold',
              lineHeight: '20px',
              my: 0.5,
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t(props.reputationGroup)}
          </Typography>
        </Box>
      </Box>
    );
  };

  const createSelectionItem = (item: InventoryItem, index: number) => {
    let existing: ItemDesc | undefined = undefined;
    if (item.item.kind === 'clothing') {
      existing = player.clothing;
    } else if (item.item.kind === 'talisman') {
      existing = player.talismans.length > 0 ? player.talismans[0] : undefined;
    } else if (item.item.kind === 'artefact') {
      existing = player.artefacts.length > 0 ? player.artefacts[0] : undefined;
    } else if (item.item.kind === 'cauldron') {
      existing = player.cauldron;
    } else if (item.item.kind === 'flame') {
      const flames = getEquippedFlames(player);
      existing = flames[findFlameSlot(flames, item.item, getFlameSlots(getPlayerCraftingEntity()))];
    } else if (item.item.kind === 'mount') {
      existing = player.mount;
    }

    return (
      <Box
        data-controller-item
        data-controller-focusable
        data-controller-key={`cart-${getItemKey(item.item)}`}
        data-controller-position={index}
        data-controller-confirm-label={t('Remove')}
        aria-label={t(item.item.displayName ?? item.item.name)}
        tabIndex={-1}
        key={getItemKey(item.item)}
        sx={{
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            mt: 1,
            px: 2,
            display: 'flex',
            flexDirection: 'column',
            background: 'rgba(0,0,0,0.1)',
          }}
        >
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={item.item}
                equipped={existing ? getFullItem(existing) : undefined}
                entity={playerState}
                craftingEntity={getPlayerCraftingEntity()}
                player={player}
              />
            )}
          >
            <Box
              data-controller-item-tooltip
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 1,
              }}
            >
              <ItemComponent item={item.item} equipped={false} />
            </Box>
          </GameTooltip>
          {!props.storageMode ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                my: 0.5,
              }}
            >
              {props.moneyIcon}
              <Typography>{formatNumber(getItemCost(item))}</Typography>
            </Box>
          ) : (
            <Box
              sx={{
                my: 0.5,
              }}
            />
          )}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mb: 1,
            }}
          >
            <GameButton
              data-controller-primary
              onClick={() => {
                const newInventory = inventory.map((e) => ({ ...e }));
                const newSelection = selection.map((e) => ({ ...e }));

                if (selection.length === 1) restoreStockFocus();
                moveItem(item, item.item.stacks ?? 1, newSelection, newInventory);
                setInventory(newInventory);
                setSelection(newSelection);

                playSfx('RemoveItem');
              }}
              sx={{ py: 0 }}
            >
              {t('Remove')}
            </GameButton>
          </Box>
        </Box>
      </Box>
    );
  };

  const createBuyItem = () => {
    if (!buyItem) {
      return null;
    }

    let existing: ItemDesc | undefined = undefined;
    if (buyItem.item.kind === 'clothing') {
      existing = player.clothing;
    } else if (buyItem.item.kind === 'talisman') {
      existing = player.talismans.length > 0 ? player.talismans[0] : undefined;
    } else if (buyItem.item.kind === 'artefact') {
      existing = player.artefacts.length > 0 ? player.artefacts[0] : undefined;
    } else if (buyItem.item.kind === 'cauldron') {
      existing = player.cauldron;
    } else if (buyItem.item.kind === 'flame') {
      const flames = getEquippedFlames(player);
      existing = flames[findFlameSlot(flames, buyItem.item, getFlameSlots(getPlayerCraftingEntity()))];
    } else if (buyItem.item.kind === 'mount') {
      existing = player.mount;
    }

    const cost = getItemCost(buyItem);
    const minStacks = getItemMinStacks(buyItem.item, player.storedEquipmentLoadouts);
    const shouldBlockSale =
      (props.mode === 'sell' || props.mode === 'deposit') &&
      (playerInventory.favoritedItems ?? []).includes(getItemKey(buyItem.item));
    const maxSellable = shouldBlockSale ? 0 : buyItem.item.stacks - minStacks;

    let max =
      props.money > 0
        ? Math.min(buyItem.item.stacks, Math.floor((props.money - currentSelectionCost) / cost))
        : buyItem.item.stacks;

    // For selling, respect loadout minimum
    if (props.mode === 'sell' || props.mode === 'deposit') {
      max = Math.min(max, maxSellable);
    }

    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          justifyContent: 'center',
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
              textAlign: 'center',
              fontSize: '200%',
              fontWeight: 600,
            }}
          >
            {t('Quantity')}
          </Typography>
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={buyItem.item}
                equipped={existing ? getFullItem(existing) : undefined}
                entity={playerState}
                craftingEntity={getPlayerCraftingEntity()}
                player={player}
              />
            )}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 1,
              }}
            >
              <ItemComponent
                item={buyItem.item}
                equipped={false}
                inLoadout={isItemInEquipmentLoadout(buyItem.item, player.storedEquipmentLoadouts)}
              />
            </Box>
          </GameTooltip>
          {props.storageMode ? (
            <Box
              sx={{
                my: 0.5,
              }}
            />
          ) : (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                my: 0.5,
              }}
            >
              {props.moneyIcon}
              <Typography>{formatNumber(cost)}</Typography>
            </Box>
          )}
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <IconButton
              disabled={buyCount === 1}
              onClick={() => {
                setBuyCount(1);
                playSfx('RemoveItem');
              }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <FirstPage />
            </IconButton>
            <IconButton
              disabled={buyCount === 1}
              onClick={() => {
                setBuyCount(Math.max(1, buyCount - 10));
                playSfx('RemoveItem');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ position: 'relative' }}
            >
              <KeyboardArrowLeft />
              <Typography
                sx={{
                  position: 'absolute',
                  bottom: '-5px',
                }}
              >
                10
              </Typography>
            </IconButton>
            <IconButton
              disabled={buyCount === 1}
              onClick={() => {
                setBuyCount(Math.max(1, buyCount - 1));
                playSfx('RemoveItem');
              }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <KeyboardArrowLeft />
            </IconButton>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <NumericField
                slotProps={{
                  htmlInput: {
                    'data-controller-default': 'true',
                    'aria-label': t('Quantity'),
                    style: {
                      textAlign: 'center',
                      fontWeight: 600,
                      padding: '0',
                    },
                  },
                }}
                currentValue={'' + buyCount}
                onNumericChange={(value) => {
                  let intVal = parseInt(value);
                  if (intVal < 1) {
                    intVal = 1;
                  }
                  if (intVal > max) {
                    intVal = max;
                  }

                  setBuyCount(intVal);
                }}
                numericType="integer"
              />
            </Box>
            <IconButton
              disabled={buyCount === max}
              onClick={() => {
                setBuyCount(Math.min(max, buyCount + 1));
                playSfx('SelectItem');
              }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <KeyboardArrowRight />
            </IconButton>
            <IconButton
              disabled={buyCount === max}
              onClick={() => {
                setBuyCount(Math.min(max, buyCount + 10));
                playSfx('SelectItem');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ position: 'relative' }}
            >
              <KeyboardArrowRight />
              <Typography
                sx={{
                  position: 'absolute',
                  bottom: '-5px',
                }}
              >
                10
              </Typography>
            </IconButton>
            <IconButton
              disabled={buyCount === max}
              onClick={() => {
                setBuyCount(max);
                playSfx('SelectItem');
              }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <LastPage />
            </IconButton>
          </Box>
          {props.storageMode ? (
            <Box
              sx={{
                my: 0.5,
              }}
            />
          ) : (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                my: 0.5,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                }}
              >
                {t('Total: {amount} {currency}', {
                  amount: formatNumber(buyCount * cost),
                  currency: props.moneyName,
                })}
              </Typography>
            </Box>
          )}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mb: 1,
            }}
          >
            <GameButton
              onClick={() => {
                const newInventory = inventory.map((e) => ({ ...e }));
                const newSelection = selection.map((e) => ({ ...e }));

                moveItem(buyItem, buyCount, newInventory, newSelection);
                setInventory(newInventory);
                setSelection(newSelection);
                setBuyItem(undefined);
                playSfx('SelectItem');
              }}
              sx={{ py: 0 }}
              keybinding="Enter"
            >
              {t(props.moneyAction)}
            </GameButton>
            <GameButton
              onClick={() => {
                setBuyItem(undefined);
                playSfx('DialogClose');
              }}
              sx={{ py: 0, ml: 2 }}
              keybinding="Escape"
            >
              {t('Cancel')}
            </GameButton>
          </Box>
        </Box>
      </Box>
    );
  };

  const getRefreshMessage = () => {
    if (props.refreshMonths < 0 || props.storageMode) {
      return null;
    }

    if (props.refreshMonths > 1) {
      return (
        <Typography
          sx={{
            ml: 8,
          }}
        >
          {t('Stock refreshes in {refreshMonths} months', {
            refreshMonths: props.refreshMonths,
          })}
        </Typography>
      );
    }

    return (
      <Typography
        sx={{
          ml: 8,
        }}
      >
        {t('Stock refreshes in {days} [[{days} | 1 : day | days]]', {
          days: 30 - calender.day,
        })}
      </Typography>
    );
  };

  const getValue = (item: InventoryItem): number => {
    return (
      realmScaling[item.item.realm] *
      rarityCostScaling[item.item.rarity] *
      (item.item.valueTier ?? 1) *
      (item.item.enchantment ? 1.3 : 1) *
      (item.item.harmonyAugment?.quality ? 1 + item.item.harmonyAugment.quality * 0.15 : 1)
    );
  };

  const getGroupedItems = () => {
    const output: {
      rows: InventoryItem[][];
      groups: { realm?: Realm; title?: string; count: number }[];
    } = {
      groups: [],
      rows: [],
    };

    const trimmedSearch = search.trim().toLowerCase();
    const matchesSearch = (e: InventoryItem) => {
      if (!trimmedSearch) return true;
      const name = t(e.item.displayName ?? e.item.name).toLowerCase();
      return name.includes(trimmedSearch);
    };

    let itemsToGroup = inventory;
    if (activeCategory === 'all') {
      const favoriteItems = inventory
        .filter((item) => isFavoriteItem(item.item) && matchesSearch(item))
        .filter((item) =>
          realms.some((realm) => itemBelongsInRealmGroup(item.item, realm, player.realm)),
        )
        .sort(
          (a, b) =>
            itemKinds.indexOf(a.item.kind) - itemKinds.indexOf(b.item.kind) ||
            rarities.indexOf(b.item.rarity) - rarities.indexOf(a.item.rarity) ||
            compareItem(a.item, b.item) ||
            getValue(b) - getValue(a),
        );

      if (favoriteItems.length > 0) {
        const rows: InventoryItem[][] = [];
        for (let i = 0; i < favoriteItems.length; i += itemsPerRow) {
          rows.push(favoriteItems.slice(i, i + itemsPerRow));
        }
        output.groups.push({ title: t('Favourites', {}, 'favourites'), count: rows.length });
        output.rows.push(...rows);
      }

      const pinnedFavorites = new Set(favoriteItems);
      itemsToGroup = inventory.filter((item) => !pinnedFavorites.has(item));
    }

    for (let i = realms.length - 1; i >= 0; i--) {
      const realm = realms[i];

      const realmItems = itemsToGroup
        .filter((e) =>
          activeCategory === 'all'
            ? true
            : activeCategory === 'favourites'
              ? isFavoriteItem(e.item)
              : e.item.kind === activeCategory,
        )
        .filter(matchesSearch)
        .filter((e) => itemBelongsInRealmGroup(e.item, realm, player.realm))
        .sort(
          (a, b) =>
            itemKinds.indexOf(a.item.kind) - itemKinds.indexOf(b.item.kind) ||
            rarities.indexOf(b.item.rarity) - rarities.indexOf(a.item.rarity) ||
            compareItem(a.item, b.item) ||
            getValue(b) - getValue(a),
        );

      if (realmItems.length === 0) {
        continue;
      }

      const rows: InventoryItem[][] = [];

      let row: InventoryItem[] = [];
      for (let i = 0; i < realmItems.length; i++) {
        row.push(realmItems[i]);
        if (row.length === itemsPerRow) {
          rows.push(row);
          row = [];
        }
      }

      if (row.length > 0) {
        rows.push(row);
      }

      output.groups.push({ realm, count: rows.length });
      output.rows.push(...rows);
    }

    return output;
  };

  const createAddAllButton = () => {
    const isMaterial = (e: InventoryItem) => e.item.kind === 'material';

    const isTechniqueShard = (e: InventoryItem) =>
      e.item.kind === 'technique' && e.item.subKind === 'shard';

    const isRecipe = (e: InventoryItem) => e.item.kind === 'recipe';

    const isLocalMap = (e: InventoryItem) => e.item.kind === 'local_map';

    const isElixir = (e: InventoryItem) => e.item.kind === 'elixir';

    const isFormationPart = (e: InventoryItem) =>
      e.item.kind === 'consumable' &&
      e.item.effects.some(
        (effect) => effect.kind === 'buffSelf' && effect.buff.flag === formationPartFlag,
      );

    const isPill = (e: InventoryItem) => e.item.kind === 'pill';

    const isUsableFruit = (e: InventoryItem) => {
      if (e.item.kind !== 'fruit') return false;
      if (e.item.subKind === 'lifespan') return true;
      const fruit = e.item;
      return techniqueElements.some((el) => fruit.amounts[el] && player.affinities[el] < fruit.max);
    };

    const withinReputation = (e: InventoryItem) =>
      !e.reputation || e.reputation <= props.reputation;

    const isFavorite = (e: InventoryItem) => isFavoriteItem(e.item);

    const hasMaterials = !!inventory.find((e) => isMaterial(e) && withinReputation(e));
    const hasShards = !!inventory.find((e) => isTechniqueShard(e) && withinReputation(e));
    const hasRecipes = !!inventory.find((e) => isRecipe(e) && withinReputation(e));
    const hasFruits = !!inventory.find((e) => isUsableFruit(e) && withinReputation(e));
    const hasMaps = !!inventory.find((e) => isLocalMap(e) && withinReputation(e));
    const hasFavorites = !!inventory.find((e) => isFavorite(e) && withinReputation(e));
    const hasElixirs = !!inventory.find((e) => isElixir(e) && withinReputation(e));
    const hasFormationParts = !!inventory.find((e) => isFormationPart(e) && withinReputation(e));
    const hasPills = !!inventory.find((e) => isPill(e) && withinReputation(e));
    const hasItems = inventory.some(withinReputation);

    if (!hasItems) {
      return null;
    }

    const addItemsWhere = (predicate: (e: InventoryItem) => boolean) => {
      const newInventory = inventory.map((e) => ({ ...e }));
      const newSelection = selection.map((e) => ({ ...e }));

      const items = inventory.filter((e) => predicate(e) && withinReputation(e));

      let remainingMoney = props.money - currentSelectionCost;

      for (const item of items) {
        const cost = getItemCost(item);
        if (cost <= 0) continue;

        if (isBuyAsStack(item.item)) {
          if (cost > remainingMoney) continue;
          moveItem(item, item.item.stacks, newInventory, newSelection);
          remainingMoney -= cost;
          continue;
        }

        const count = Math.min(item.item.stacks, Math.floor(remainingMoney / cost));
        if (count <= 0) continue;

        moveItem(item, count, newInventory, newSelection);
        remainingMoney -= cost * count;
      }

      setInventory(newInventory);
      setSelection(newSelection);

      playSfx('SelectItem');
    };

    /** Add affinity and lifespan fruits, capping affinity fruit at what is actually needed. */
    const addFruits = () => {
      const newInventory = inventory.map((e) => ({ ...e }));
      const newSelection = selection.map((e) => ({ ...e }));
      let remainingMoney = props.money - currentSelectionCost;

      // Lifespan fruits — no cap logic, add all affordable stacks
      for (const item of inventory.filter(
        (e) => e.item.kind === 'fruit' && e.item.subKind === 'lifespan' && withinReputation(e),
      )) {
        const cost = getItemCost(item);
        if (cost <= 0) continue;
        const count = Math.min(item.item.stacks, Math.floor(remainingMoney / cost));
        if (count <= 0) continue;
        moveItem(item, count, newInventory, newSelection);
        remainingMoney -= cost * count;
      }

      // Affinity fruits — figure out how many shop fruits are needed on top
      // of whatever the player already has in their cart.
      const alreadySelected = selection
        .filter((e) => e.item.kind === 'fruit' && e.item.subKind === 'affinity')
        .map((e) => e.item as AffinityFruitItem);

      // Use the shared utility to simulate already-selected fruits and get
      // projected affinities (avoids duplicating the capping / ordering logic).
      const { projectedAffinities } = calcAffinityFruitsNeeded(alreadySelected, player.affinities);

      const shopAffFruits = inventory
        .filter(
          (e) => e.item.kind === 'fruit' && e.item.subKind === 'affinity' && withinReputation(e),
        )
        .map((e) => e.item as AffinityFruitItem);

      const { needed: neededMap } = calcAffinityFruitsNeeded(shopAffFruits, projectedAffinities);

      for (const fruit of [...shopAffFruits].sort((a, b) => a.max - b.max)) {
        const needed = neededMap.get(fruit) ?? 0;
        if (needed <= 0) continue;

        const invItem = inventory.find((e) => itemsMatch(e.item, fruit));
        if (!invItem) continue;

        const cost = getItemCost(invItem);
        if (cost <= 0) continue;

        const count = Math.min(needed, Math.floor(remainingMoney / cost));
        if (count <= 0) continue;

        moveItem(invItem, count, newInventory, newSelection);
        remainingMoney -= cost * count;
      }

      setInventory(newInventory);
      setSelection(newSelection);
      playSfx('SelectItem');
    };

    const categoryOptions = [
      ...(hasMaterials
        ? [
            {
              label: t('Materials', {}, 'itemKindPlural'),
              onClick: () => addItemsWhere(isMaterial),
              covers: isMaterial,
            },
          ]
        : []),
      ...(hasShards
        ? [
            {
              label: t('Shards'),
              onClick: () => addItemsWhere(isTechniqueShard),
              covers: isTechniqueShard,
            },
          ]
        : []),
      ...(hasRecipes
        ? [
            {
              label: t('Recipes', {}, 'itemKindPlural'),
              onClick: () => addItemsWhere(isRecipe),
              covers: isRecipe,
            },
          ]
        : []),
      ...(hasFruits
        ? [{ label: t('Fruit', {}, 'itemKind'), onClick: addFruits, covers: isUsableFruit }]
        : []),
      ...(hasMaps
        ? [
            {
              label: t('Maps', {}, 'itemKindPlural'),
              onClick: () => addItemsWhere(isLocalMap),
              covers: isLocalMap,
            },
          ]
        : []),
      ...(hasElixirs
        ? [
            {
              label: t('Elixirs', {}, 'itemKindPlural'),
              onClick: () => addItemsWhere(isElixir),
              covers: isElixir,
            },
          ]
        : []),
      ...(hasFormationParts
        ? [
            {
              label: t('Formation Parts'),
              onClick: () => addItemsWhere(isFormationPart),
              covers: isFormationPart,
            },
          ]
        : []),
      ...(hasPills
        ? [
            {
              label: t(itemKindPluralToName['pill'], {}, 'itemKindPlural'),
              onClick: () => addItemsWhere(isPill),
              covers: isPill,
            },
          ]
        : []),
    ];

    const eligibleItems = inventory.filter(withinReputation);
    const singleCategoryCoversAllItems =
      !hasFavorites &&
      categoryOptions.length === 1 &&
      eligibleItems.every(categoryOptions[0].covers);
    const addAllOptions = singleCategoryCoversAllItems
      ? categoryOptions.map(({ label, onClick }) => ({ label, onClick }))
      : [
          {
            label: t('All'),
            onClick: () => addItemsWhere(() => true),
          },
          ...(hasFavorites
            ? [
                {
                  label: t('Favourites', {}, 'favourites'),
                  onClick: () => addItemsWhere(isFavorite),
                },
              ]
            : []),
          ...categoryOptions.map(({ label, onClick }) => ({ label, onClick })),
        ];

    return (
      <GameSplitButton
        sx={{ mb: 1, mr: 1, alignSelf: 'center', fontSize: '80%' }}
        label={t('Add all')}
        options={addAllOptions}
        appendSingleOptionLabel={addAllOptions[0]?.label !== t('All')}
      />
    );
  };

  const createSellAllButton = () => {
    const sellFavourites = () => {
      const newInventory = inventory.map((e) => ({ ...e }));
      const newSelection = selection.map((e) => ({ ...e }));

      for (const item of inventory.filter((e) => isFavoriteItem(e.item))) {
        if (!isShopItemSellable(item.item)) continue;
        const minStacks = getItemMinStacks(item.item, player.storedEquipmentLoadouts);
        const shouldBlockSale = (playerInventory.favoritedItems ?? []).includes(
          getItemKey(item.item),
        );
        const maxSellable = shouldBlockSale ? 0 : item.item.stacks - minStacks;
        if (maxSellable <= 0) continue;
        moveItem(item, maxSellable, newInventory, newSelection);
      }

      setInventory(newInventory);
      setSelection(newSelection);

      playSfx('SelectItem');
    };

    const sellTreasure = () => {
      const newInventory = inventory.map((e) => ({ ...e }));
      const newSelection = selection.map((e) => ({ ...e }));

      const treasure = inventory.filter((e) => e.item.kind === 'treasure' && !e.item.isCollectible);

      const questItems = new Set<string>();
      for (const quest of quests.quests) {
        const currentStep = getQuestCurrentStep(quest, flags);
        if (currentStep.kind === 'collect') {
          questItems.add(currentStep.item);
          if (currentStep.alternates) {
            for (const alt of currentStep.alternates) {
              questItems.add(alt);
            }
          }
        }
      }

      for (const item of treasure) {
        if (questItems.has(item.item.name)) {
          continue;
        }

        moveItem(item, item.item.stacks, newInventory, newSelection);
      }

      setInventory(newInventory);
      setSelection(newSelection);

      playSfx('SelectItem');
    };

    const hasTreasure = inventory.some((e) => e.item.kind === 'treasure' && !e.item.isCollectible);
    const options = [
      ...(hasFavoritesInStock
        ? [
            {
              label: t('Favourites', {}, 'favourites'),
              onClick: sellFavourites,
            },
          ]
        : []),
      ...(hasTreasure
        ? [
            {
              label: t('Treasures', {}, 'itemKindPlural'),
              onClick: sellTreasure,
            },
          ]
        : []),
    ];

    if (options.length === 0) {
      return null;
    }

    return (
      <GameSplitButton
        sx={{ mb: 1, mr: 1, alignSelf: 'center', fontSize: '80%' }}
        label={t('Sell all')}
        options={options}
      />
    );
  };

  const groupedItems = getGroupedItems();
  const stockPositions = new Map(
    groupedItems.rows.flat().map((item, position) => [item, position]),
  );

  return (
    <Box
      ref={shopRef}
      sx={{
        display: 'flex',
        flexGrow: 1,
      }}
    >
      <Box
        ref={stockRef}
        sx={{
          flexGrow: 1,
          flexBasis: 0,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            width: '100%',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              height: '100%',
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
              }}
            >
              <ScrollableTabs
                controllerButtons={props.controllerButtons}
                value={activeCategory}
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
                {hasFavoritesInStock && (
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
              </ScrollableTabs>
            </Box>
          </Box>
          {props.storageMode && (
            <TextField
              size="small"
              color="secondary"
              placeholder={t('Search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ minWidth: 180, maxWidth: 240 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        </Box>
        <Box
          data-controller-region="shop-stock"
          onFocusCapture={(event) => {
            const item = event.target.closest<HTMLElement>('[data-controller-position]');
            if (item) lastStockFocus.current = item;
          }}
          sx={{
            flexGrow: 1,
            position: 'relative',
          }}
        >
          {props.mode === 'buy' && availableStock.length === 0 && (
            <Typography align="center" sx={{ mt: 4 }}>
              {props.items.length > 0
                ? t('None of the current teachings are available to learn.')
                : t('There are no items for sale.')}
            </Typography>
          )}
          <GestureGroupedVirtuoso
            controllerRegion="shop-stock"
            controllerContainHorizontal={false}
            key={activeCategory}
            style={{ width: '100%', height: '100%', position: 'absolute' }}
            groupCounts={groupedItems.groups.map((e) => e.count)}
            itemContent={(index, groupIndex) => {
              return (
                <Box
                  key={`${groupIndex}-items-${index}`}
                  sx={{
                    display: 'flex',
                    width: '100%',
                    justifyContent: 'center',
                    gap: 1,
                    mt: 1,
                  }}
                >
                  {groupedItems.rows[index].map((item) =>
                    createInventoryItem(item, stockPositions.get(item) ?? 0),
                  )}
                </Box>
              );
            }}
            groupContent={(i) => (
              <RealmGroupHeader
                key={groupedItems.groups[i].title ?? groupedItems.groups[i].realm}
                realm={groupedItems.groups[i].realm}
                title={groupedItems.groups[i].title}
              />
            )}
          />
        </Box>
        {getRefreshMessage()}
      </Box>
      <Divider orientation="vertical" />
      <Box
        data-controller-region="shop-cart"
        data-controller-layout="spatial"
        data-controller-axis="vertical"
        sx={{
          width: '200px',
          minWidth: '200px',
          maxWidth: '200px',
          display: 'flex',
          flexDirection: 'column',
          pl: 1,
        }}
      >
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
            }}
          >
            {selection.map(createSelectionItem)}
          </Box>
        </Box>
        {props.mode === 'buy' && createAddAllButton()}
        {props.mode === 'sell' && createSellAllButton()}
        {!props.storageMode && (
          <Typography
            sx={{
              fontWeight: 600,
              mr: 1,
            }}
          >
            {t('Total: {amount} {currency}', {
              amount: formatNumber(currentSelectionCost),
              currency: props.moneyName,
            })}
          </Typography>
        )}
        {props.money > 0 ? (
          <Typography
            sx={{
              fontWeight: 600,
              mr: 1,
            }}
          >
            {t('Available: {amount}', { amount: formatNumber(props.money) })}
          </Typography>
        ) : null}

        <GameButton
          sx={{ alignSelf: 'center', mb: 2 }}
          disabled={selection.length === 0 || selection.every((e) => e.item.stacks <= 0)}
          onClick={confirmSelection}
        >
          {t('Confirm')} {t(props.moneyAction)}
        </GameButton>
      </Box>
      {buyItem && (
        <GameDialog
          id="shop-buy-item"
          onClose={() => setBuyItem(undefined)}
          showBackdrop
          width="sm"
          height="50vh"
        >
          {createBuyItem()}
        </GameDialog>
      )}
    </Box>
  );
};
