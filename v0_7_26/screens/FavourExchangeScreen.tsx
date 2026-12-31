import { addMetric } from '../util/playerMetrics';
import { ScrollableTabs } from '../components/mui/ScrollableTabs';
import { Box, Tab,  useTheme } from '@mui/material';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GameDialog } from '../components/game/GameDialog';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { choiceFlow } from '../mcp/choiceFlow';
import PlayerComponent from '../components/game/PlayerComponent';
import { navigate } from '../store/slices/screenSlice';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';

import { Sell } from '@mui/icons-material';
import background from '../assets/screens/favour/background.png';
import { ShopComponent } from '../components/game/ShopComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { locationMap } from '../data/locations/locations';
import type { RootState } from '../store';
import { addItemBatch, addRecipe, removeFavour } from '../store/slices/inventorySlice';
import { toggleShopItemFavorite, updateBuildingState } from '../store/slices/locationSlice';
import { addCraftingTechnique, addTechnique, learnManual } from '../store/slices/playerSlice';
import { Item, buyItemCostMap } from '../types/item';
import { ShopBuilding, ShopBuildingState } from '../types/location';
import { reputationTierToReputation } from '../types/stat';
import { getCharisma } from '../util/getCharisma';
import { getFullItem } from '../util/getFullItem';
import { itemsMatch } from '../util/itemMatching';
import { getReputationDiscount } from '../util/getReputationDiscount';
import { getDestinies } from '../util/getDestinies';
import { getIconStroke } from '../util/getIconStroke';
import { CurrentOrdersPanel, SectFavourServices } from './SectFavourServices';

export const FavourExchangeScreen: React.FC = () => {
  const theme = useTheme();
  const [tab, setTab] = useState<'exchange' | 'services' | 'orders'>('exchange');
  const locationData = useSelector((state: RootState) => state.location);
  const inventory = useSelector((state: RootState) => state.inventory);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player);
  const dispatch = useDispatch();

  const location = locationMap[locationData.current];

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

  const charisma = getCharisma(player.player, breakthrough);

  const createContents = () => {
    const shopState = locationData.locations[locationData.current]?.buildingState[
      'favourExchange'
    ] as ShopBuildingState;

    if (!shopState) {
      return;
    }

    const shopDef = location.buildings!.find((e) => e.kind === 'favourExchange') as ShopBuilding;

    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          mt: 2,
        }}
      >
        <ShopComponent
          controllerButtons="triggers"
          items={shopState.items.map((e) => ({
            item: getFullItem(e),
            reputation: reputationTierToReputation[e.reputation ?? 'Neutral'],
            valueModifier: e.valueModifier ?? 1,
          }))}
          valueMap={buyItemCostMap}
          money={inventory.favour}
          moneyName={t('Sect Favour')}
          moneyAction={t('Buy')}
          mode="buy"
          costMultiplier={Math.max(0.1, shopDef.costMultiplier - costMultiplier)}
          charisma={charisma}
          moneyIcon={
            <Sell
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
                building: 'favourExchange',
                itemKey: key,
              }),
            )
          }
          onPurchase={(items, itemCost, cost) => {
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

              const stockItem = newStock.find((e) => itemsMatch(e, item));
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
                building: 'favourExchange',
                state: newState,
              }),
            );

            dispatch(removeFavour(cost));
            addMetric('favourExchangeSpent/' + locationData.current, cost);
            for (const item of items) addMetric('favourExchangePurchases/' + item.name, item.stacks);
          }}
          refreshMonths={shopState.refreshCountdown}
        />
      </Box>
    );
  };

  useDiscordPresence(t('Browsing Favour Exchange'));

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={background} screenEffect="dust" />
      <GameDialog
        id="favour-exchange"
        onClose={() => dispatch(navigate('location'))}
        removePad
        closeSfx="BuildingLeave"
        title={t('Sect Favour Exchange')}
      >
        <GameFlowBinding flow={choiceFlow('favour_exchange_section', tab, [
          { id: 'exchange', label: 'Exchange', select: () => setTab('exchange') },
          { id: 'services', label: 'Services', select: () => setTab('services') },
          { id: 'orders', label: 'Current Orders', select: () => setTab('orders') },
        ])} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            minHeight: 0,
            minWidth: 0,
            mx: 2,
          }}
        >
          <ScrollableTabs
            value={tab}
            onChange={(_event, value: 'exchange' | 'services' | 'orders') => setTab(value)}
            variant="fullWidth"
            textColor="secondary"
            indicatorColor="secondary"
            sx={{
              mt: 2,
              '& .MuiTab-root': { fontSize: '115%', fontWeight: 600 },
            }}
          >
            <Tab value="exchange" label={t('Exchange')} />
            <Tab value="services" label={t('Services')} />
            <Tab value="orders" label={t('Current Orders')} />
          </ScrollableTabs>
          {tab === 'exchange' ? (
            createContents()
          ) : tab === 'services' ? (
            <SectFavourServices />
          ) : (
            <CurrentOrdersPanel />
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
