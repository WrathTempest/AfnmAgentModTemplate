import { addMetric } from '../util/playerMetrics';
import { tutorialContexts } from '../data/tutorial/tutorialContexts';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { choiceFlow } from '../mcp/choiceFlow';
import { Diamond } from '@mui/icons-material';
import { Box, Tab, Typography, useTheme } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { ScrollableTabs } from '../components/mui/ScrollableTabs';
import { useDispatch, useSelector } from 'react-redux';
import { getIconStroke } from '../util/getIconStroke';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import { ShopComponent } from '../components/game/ShopComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { locationMap } from '../data/locations/locations';
import type { RootState } from '../store';
import {
  addItemBatch,
  addMoney,
  addRecipe,
  removeItemBatch,
  removeMoney,
  toggleFavoriteSellItem,
} from '../store/slices/inventorySlice';
import {
  getUpdatedMarketShopState,
  toggleShopItemFavorite,
  updateBuildingState,
} from '../store/slices/locationSlice';
import { recordAddMoney } from '../store/slices/monthSlice';
import { addCraftingTechnique, addTechnique, learnManual } from '../store/slices/playerSlice';
import { navigate } from '../store/slices/screenSlice';
import { Item, buyItemCostMap, sellItemCostMap } from '../types/item';
import { MarketBuilding } from '../types/location';
import { realms } from '../types/realm';
import { reputationTierToReputation } from '../types/stat';
import { getCharisma } from '../util/getCharisma';
import { getFullItem } from '../util/getFullItem';
import { itemsMatch } from '../util/itemMatching';
import { getReputationDiscount } from '../util/getReputationDiscount';
import { getDestinies } from '../util/getDestinies';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { markQuestItemSale } from '../store/slices/questSlice';

export const MarketScreen: React.FC = () => {
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const locationData = useSelector((state: RootState) => state.location);
  const inventory = useSelector((state: RootState) => state.inventory);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player);
  const screen = useSelector((state: RootState) => state.screen.screen);
  const selectedMarket = useSelector((state: RootState) => state.screen.selectedMarket);
  const calendar = useSelector((state: RootState) => state.calendar);
  const dispatch = useDispatch();
  const { flags } = useGameFlags();

  const lastSelectedMarket = useRef(selectedMarket);
  if (screen === 'market') lastSelectedMarket.current = selectedMarket;
  const marketSelection = screen === 'market' ? selectedMarket : lastSelectedMarket.current;

  const location = locationMap[locationData.current];

  useDiscordPresence(
    t('Browsing the {locationName} Market', {
      locationName: location.displayName ?? location.name,
    }),
  );

  const charisma = getCharisma(player.player, breakthrough);

  const reputation = player.player.reputation?.[location.reputationName ?? ''] ?? 0;
  let costMultiplier = getReputationDiscount(reputation);

  for (const destiny of getDestinies(player.player)) {
    if (destiny.locationDiscount) {
      const discount = destiny.locationDiscount[location.reputationName ?? ''];
      if (discount) {
        costMultiplier += discount;
      }
    }
  }

  const marketDef = location.buildings?.find(
    (building): building is MarketBuilding =>
      building.kind === 'market' && building.id === marketSelection,
  );
  const marketKey = marketDef?.id ?? 'market';
  const savedState = locationData.locations[locationData.current]?.buildingState?.[marketKey];
  const shopState = savedState?.kind === 'shop' ? savedState : undefined;
  const actualRealm = player.player.realmOverride ?? player.player.realm;
  const contentOverride = player.player.contentRealmOverride;
  const effectiveRealm =
    contentOverride && realms.indexOf(contentOverride) > realms.indexOf(actualRealm)
      ? contentOverride
      : actualRealm;
  const stockFlagValue = marketDef?.refreshOnFlagChange
    ? (flags[marketDef.refreshOnFlagChange] ?? 0)
    : undefined;
  useEffect(() => {
    if (
      marketDef &&
      (!shopState ||
        shopState.stockFlagValue !== stockFlagValue ||
        marketDef.rotation)
    ) {
      const updated = getUpdatedMarketShopState(
        marketDef, shopState, calendar, effectiveRealm, true, undefined, flags,
      );
      if (updated === shopState) return;
      dispatch(
        updateBuildingState({
          location: locationData.current,
          building: marketKey,
          state: updated,
        }),
      );
    }
  }, [
    marketDef, shopState, stockFlagValue, dispatch, locationData.current,
    marketKey, calendar, effectiveRealm, flags,
  ]);

  const tokenCurrency = marketDef?.tokenCurrency;
  const tokenBalance = tokenCurrency
    ? inventory.items.find((item) => item.name === tokenCurrency.currencyItem.name)?.stacks ?? 0
    : 0;
  const tokenCostOverrides: Record<string, number> = {};
  const buyAsStackOverrides = new Set<string>();
  if (tokenCurrency) {
    const catalogue = new Map(
      Object.values(tokenCurrency.tokenStock).flat().map((entry) => [entry.item.name, entry]),
    );
    for (const item of shopState?.items ?? []) {
      const entry = catalogue.get(item.name);
      const cost = item.tokenCost ?? entry?.tokenCost;
      if (cost !== undefined) tokenCostOverrides[item.name] = cost;
      if (entry?.buyAsStack) buyAsStackOverrides.add(item.name);
    }
  }
  const tokenSellRates = new Map<string, number>();
  for (const sellMap of marketDef?.tokenSell ?? []) {
    for (const item of Object.values(sellMap.itemMap)) {
      if (!tokenSellRates.has(item.name)) tokenSellRates.set(item.name, sellMap.tokensPerItem);
    }
  }

  const [mode, setMode] = useState<'buy' | 'sell'>('buy');

  const tabs = tokenCurrency && tokenSellRates.size === 0 ? null : (
    <ScrollableTabs
      value={mode}
      onChange={(_, val) => {
        if (val === 'buy' || val === 'sell') setMode(val);
        playSfx('ChangeTab');
      }}
      textColor="secondary"
      indicatorColor="secondary"
      variant="fullWidth"
      sx={{
        mt: 2,
        background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.3) 80%)',
      }}
    >
      <Tab
        label={
          <Typography onMouseEnter={() => playSfx('Hover')} sx={{
            fontWeight: 600
          }}>
            {t('Buy')}
          </Typography>
        }
        value="buy"
      />
      <Tab
        label={
          <Typography onMouseEnter={() => playSfx('Hover')} sx={{
            fontWeight: 600
          }}>
            {t('Sell')}
          </Typography>
        }
        value="sell"
      />
    </ScrollableTabs>
  );

  const createContents = () => {
    if (!marketDef || !shopState) return null;
    const effectiveMode = tokenCurrency && tokenSellRates.size === 0 ? 'buy' : mode;
    if (effectiveMode === 'buy') {
      const buyOnPurchase = (items: Item[], onTakePayment: () => void) => {
        let newStock = shopState.items.map((e) => ({ ...e }));

        const toAdd: Item[] = [];
        for (const item of items) {
          if (item.kind === 'action') {
            dispatch(addCraftingTechnique(item.technique));
          } else if (item.kind === 'technique' && item.subKind === 'technique') {
            dispatch(addTechnique({ name: item.technique }));
          } else if (item.kind === 'manual') {
            dispatch(learnManual(item));
          } else if (item.kind === 'recipe') {
            dispatch(addRecipe(item.name));
          } else {
            toAdd.push(item);
          }

          const stockItem = newStock.find((e) => itemsMatch(getFullItem(e), item));
          if (stockItem) {
            stockItem.stacks -= item.stacks;
          }
        }

        dispatch(addItemBatch(toAdd));

        newStock = newStock.filter((e) => e.stacks > 0);
        const newState = { ...shopState, items: newStock };
        dispatch(
          updateBuildingState({
            location: locationData.current,
            building: marketKey,
            state: newState,
          }),
        );

        onTakePayment();
        for (const item of items) addMetric('marketItemsBought/' + item.name, item.stacks);
        addMetric('marketPurchasesByLocation/' + locationData.current);
      };

      if (tokenCurrency) {
        const currencyItem = tokenCurrency.currencyItem;
        return (
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column"
            }}>
            {tabs}
            <Box
              sx={{
                flexGrow: 1,
                display: "flex",
                mt: 2
              }}>
              <ShopComponent
                controllerButtons="triggers"
                items={shopState.items.map((e) => ({
                  item: getFullItem(e),
                  reputation: reputationTierToReputation[e.reputation ?? 'neutral'],
                  valueModifier: 1,
                }))}
                valueMap={buyItemCostMap}
                money={tokenBalance}
                moneyName={t(currencyItem.displayName ?? currencyItem.name)}
                moneyAction={t('Buy')}
                mode="buy"
                costMultiplier={1}
                refreshMonths={shopState.refreshCountdown}
                charisma={0}
                tokenCostOverrides={tokenCostOverrides}
                buyAsStackOverrides={buyAsStackOverrides}
                moneyIcon={
                  currencyItem.icon ? (
                    <img
                      src={currencyItem.icon}
                      style={{ width: 24, height: 24, objectFit: 'contain' }}
                      alt=""
                    />
                  ) : undefined
                }
                reputation={reputation}
                reputationGroup={location.reputationName ?? ''}
                favorites={shopState.favorites ?? []}
                onToggleFavorite={(key) =>
                  dispatch(
                    toggleShopItemFavorite({
                      location: locationData.current,
                      building: marketKey,
                      itemKey: key,
                    }),
                  )
                }
                onPurchase={(items, _itemCost, cost) => {
                  buyOnPurchase(items, () => {
                    dispatch(removeItemBatch([{ name: currencyItem.name, stacks: cost }]));
                    addMetric('marketTokensSpent/' + currencyItem.name, cost);
                  });
                }}
              />
            </Box>
          </Box>
        );
      }

      return (
        <Box
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column"
          }}>
          {tabs}
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              mt: 2
            }}>
            <ShopComponent
              controllerButtons="triggers"
              items={shopState.items.map((e) => ({
                item: getFullItem(e),
                reputation: reputationTierToReputation[e.reputation ?? 'Neutral'],
                valueModifier: e.valueModifier ?? 1,
              }))}
              valueMap={buyItemCostMap}
              minValueMap={sellItemCostMap}
              money={inventory.money}
              moneyName="Spirit Stones"
              moneyAction="Buy"
              mode="buy"
              costMultiplier={Math.max(0.1, marketDef.costMultiplier - costMultiplier)}
              minValueMultiplier={1 + costMultiplier}
              refreshMonths={shopState.refreshCountdown}
              charisma={charisma}
              moneyIcon={
                <Diamond
                  sx={{
                    color: 'gold',
                    strokeWidth: '1px',
                  }}
                  style={{
                    stroke: getIconStroke(theme),
                  }}
                />
              }
              reputation={reputation}
              reputationGroup={location.reputationName ?? ''}
              favorites={shopState.favorites ?? []}
              onToggleFavorite={(key) =>
                dispatch(
                  toggleShopItemFavorite({
                    location: locationData.current,
                    building: marketKey,
                    itemKey: key,
                  }),
                )
              }
              onPurchase={(items, _itemCost, cost) => {
                buyOnPurchase(items, () => {
                  dispatch(removeMoney(cost));
                  addMetric('marketStonesSpent/' + locationData.current, cost);
                });
              }}
            />
          </Box>
        </Box>
      );
    }

    if (tokenCurrency) {
      const currencyItem = tokenCurrency.currencyItem;
      return (
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          {tabs}
          <Box sx={{ flexGrow: 1, display: 'flex', mt: 2 }}>
            <ShopComponent
              controllerButtons="triggers"
              items={inventory.items
                .filter((item) => tokenSellRates.has(item.name))
                .map((item) => ({ item: getFullItem(item), reputation: 0, valueModifier: 1 }))}
              valueMap={sellItemCostMap}
              money={-1}
              moneyName={t(currencyItem.displayName ?? currencyItem.name)}
              moneyAction={t('Sell')}
              mode="sell"
              costMultiplier={1}
              charisma={0}
              reputation={0}
              reputationGroup=""
              refreshMonths={-1}
              tokenCostOverrides={Object.fromEntries(tokenSellRates)}
              favorites={inventory.favoritedSellItems ?? []}
              onToggleFavorite={(key) => dispatch(toggleFavoriteSellItem(key))}
              moneyIcon={
                <img
                  src={currencyItem.icon}
                  style={{ width: 24, height: 24, objectFit: 'contain' }}
                  alt=""
                />
              }
              onPurchase={(items) => {
                const accepted = items.filter((item) => tokenSellRates.has(item.name));
                const tokens = accepted.reduce(
                  (total, item) => total + item.stacks * (tokenSellRates.get(item.name) ?? 0),
                  0,
                );
                dispatch(markQuestItemSale({ items: accepted, flags }));
                dispatch(removeItemBatch(accepted));
                dispatch(addItemBatch([{ ...currencyItem, stacks: tokens }]));
                for (const item of accepted) addMetric('marketItemsSold/' + item.name, item.stacks);
                addMetric('marketTokensEarned/' + currencyItem.name, tokens);
              }}
            />
          </Box>
        </Box>
      );
    }

    return (
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column"
        }}>
        {tabs}
        <Box
          sx={{
            flexGrow: 1,
            display: "flex",
            mt: 2
          }}>
          <ShopComponent
            controllerButtons="triggers"
            items={inventory.items
              .map(getFullItem)
              .filter((e) => e.valueTier !== 0 && e.kind !== 'pillar_pattern')
              .map((e) => ({
                item: e,
                reputation: 0,
                valueModifier: 1,
              }))}
            valueMap={sellItemCostMap}
            money={-1}
            moneyName="Spirit Stones"
            moneyAction="Sell"
            mode="sell"
            costMultiplier={1 + costMultiplier}
            charisma={charisma}
            reputation={reputation}
            reputationGroup={location.reputationName ?? ''}
            favorites={inventory.favoritedSellItems ?? []}
            onToggleFavorite={(key) => dispatch(toggleFavoriteSellItem(key))}
            moneyIcon={
              <Diamond
                sx={{
                  color: 'gold',
                  strokeWidth: '1px',
                }}
                style={{
                  stroke: getIconStroke(theme),
                }}
              />
            }
            onPurchase={(items, itemCost, cost) => {
              dispatch(markQuestItemSale({ items, flags }));
              dispatch(removeItemBatch(items));
              dispatch(recordAddMoney(cost));
              dispatch(addMoney(cost));
              for (const item of items) addMetric('marketItemsSold/' + item.name, item.stacks);
              addMetric('marketStonesEarned/' + locationData.current, cost);
            }}
            refreshMonths={-1}
          />
        </Box>
      </Box>
    );
  };

  return (
    <Box
      sx={{
        position: "relative",
        flexGrow: 1,
        display: "flex",
        flexDirection: "column"
      }}>
      <BackgroundImage image={location.image} screenEffect={location.screenEffect} />
      <GameDialog
        id={tutorialContexts.market}
        onClose={() => {
          dispatch(navigate('location'));
        }}
        removePad
        closeSfx="BuildingLeave"
        title={marketDef?.displayName ? t(marketDef.displayName) : t('{locationName} Market', {
          locationName: location.displayName ?? location.name,
        })}
      >
        <GameFlowBinding flow={choiceFlow('market_mode', mode, [
          { id: 'buy', label: 'Buy', select: () => setMode('buy') },
          ...(tokenCurrency && tokenSellRates.size === 0 ? [] : [
            { id: 'sell', label: 'Sell', select: () => setMode('sell') },
          ]),
        ])} />
        {createContents()}
      </GameDialog>
      <Box
        sx={{
          position: "absolute",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column"
        }}>
        <Box sx={{
          flexGrow: 1
        }} />
        <Box sx={{
          display: "flex"
        }}>
          <PlayerComponent />
        </Box>
      </Box>
    </Box>
  );
};
