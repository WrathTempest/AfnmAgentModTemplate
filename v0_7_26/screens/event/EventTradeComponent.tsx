import React from 'react';
import { Diamond } from '@mui/icons-material';
import { useTheme } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { getIconStroke } from '../../util/getIconStroke';
import { ShopComponent } from '../../components/game/ShopComponent';
import { characterMap } from '../../data/characters/characters';
import { markBoughtStock } from '../../store/slices/charactersSlice';
import { advanceEvent, appendToHistory } from '../../store/slices/event/eventSlice';
import {
  addItemBatch,
  addRecipe,
  removeMoney,
  removeItem,
} from '../../store/slices/inventorySlice';
import { addCraftingTechnique, addTechnique, learnManual } from '../../store/slices/playerSlice';
import { realms, buyItemCostMap, Item } from '../../types';
import { evalExp } from '../../util/evalExpNoFloor';
import { getCharisma } from '../../util/getCharisma';
import useEventData from './useEventData';
import type { HistoryItem } from '../../types/reduxState';
import { t } from '../../util/translation';

const EventTradeComponent: React.FC = () => {
  const theme = useTheme();
  const { eventData, characters, player, inventory, breakthrough, flags, dispatch, currentStep } =
    useEventData();

  if (currentStep?.kind !== 'tradeWithCharacter') {
    return null;
  }

  const character = characterMap[currentStep.character];
  const data = characters.characterData[currentStep.character];
  const def = data && character.definitions ? character.definitions[data.defIndex] : undefined;

  const shop =
    def && def.kind !== 'enemy'
      ? def.shopInteraction?.findLast(
          (e) =>
            evalExp(e.condition, flags) &&
            (!e.locations || e.locations.includes(eventData.gameEvent?.location!)),
        )
      : undefined;

  if (!shop) {
    return null;
  }

  const charisma = getCharisma(player, breakthrough);

  const handlePurchase = (
    items: Item[],
    itemCost: Record<string, number>,
    cost: number,
    removePayment: (c: number) => void,
    lossText: (c: number) => string,
  ) => {
    dispatch(
      appendToHistory({
        text: lossText(cost),
        sfx: 'Money',
      }),
    );

    const toAdd: Item[] = [];
    const addEntry: HistoryItem = {
      text: '',
      sfx: 'TakeItem',
      items: [],
    };

    for (const item of items) {
      if (addEntry.text) {
        addEntry.text += '<br/>';
      }
      addEntry.text += t('You gain {num} {item}', {
        num: `<num>${item.stacks}</num>`,
        item: `<itm>${item.name}</itm>`,
      });
      addEntry.items!.push({
        name: item.name,
        stacks: item.stacks,
        enchantment: item.enchantment,
      });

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
    }
    if (addEntry.items!.length > 0) {
      dispatch(appendToHistory(addEntry));
    }

    dispatch(addItemBatch(toAdd));
    dispatch(markBoughtStock({ character: character.name, items }));
    removePayment(cost);
    dispatch(advanceEvent());
  };

  if (shop.tokenCurrency) {
    const { currencyItem, tokenStock } = shop.tokenCurrency;

    const tokenBalance = inventory.items.find((e) => e.name === currencyItem.name)?.stacks ?? 0;

    // Mirror the realm gating used by the non-token branch below so that token shops
    // (e.g. Mo's formation token shop) do not list items from realms above the player's.
    const tokenBaseRealm = player.realmOverride ?? player.realm;
    const tokenContentRealm = player.contentRealmOverride;
    const tokenEffectiveRealm =
      tokenContentRealm && realms.indexOf(tokenContentRealm) > realms.indexOf(tokenBaseRealm)
        ? tokenContentRealm
        : tokenBaseRealm;
    const tokenEffectiveRealmIndex = realms.indexOf(tokenEffectiveRealm);
    const visibleTokenStock = tokenStock.filter((entry) => {
      if (entry.item.realm === 'any') return true;
      const idx = realms.indexOf(entry.item.realm);
      return idx >= 0 && idx <= tokenEffectiveRealmIndex;
    });

    const tokenCostOverrides: Record<string, number> = {};
    const buyAsStackOverrides = new Set<string>();
    for (const entry of visibleTokenStock) {
      tokenCostOverrides[entry.item.name] = entry.tokenCost;
      if (entry.buyAsStack) {
        buyAsStackOverrides.add(entry.item.name);
      }
    }

    let tokenStock_stock: Item[] = visibleTokenStock.map((e) => e.item);

    const bought = data.boughtShopStock;
    if (bought) {
      tokenStock_stock = tokenStock_stock
        .map((e) => ({ ...e, stacks: e.stacks - (bought[e.name] ?? 0) }))
        .filter((e) => e.stacks > 0);
    }

    return (
      <GameDialog
        id="event-trade-token"
        width="lg"
        onClose={() => {
          dispatch(advanceEvent());
        }}
        title={t('Trading with {name}', {
          name: character.displayName ?? character.name,
        })}
      >
        <ShopComponent
          items={tokenStock_stock.map((e) => ({
            item: e,
            reputation: 0,
            valueModifier: 1,
          }))}
          valueMap={buyItemCostMap}
          money={tokenBalance}
          moneyName={t(currencyItem.displayName ?? currencyItem.name)}
          moneyAction={t('Buy')}
          mode="buy"
          costMultiplier={1}
          charisma={0}
          refreshMonths={-1}
          reputation={0}
          reputationGroup=""
          tokenCostOverrides={tokenCostOverrides}
          buyAsStackOverrides={buyAsStackOverrides}
          moneyIcon={
            <img
              src={currencyItem.icon}
              style={{ width: 24, height: 24, objectFit: 'contain' }}
              alt=""
            />
          }
          onPurchase={(items, itemCost, cost) => {
            handlePurchase(
              items,
              itemCost,
              cost,
              (c) => dispatch(removeItem({ name: currencyItem.name, stacks: c })),
              (c) =>
                t('You lose {num} {item}', {
                  num: `<num>${c}</num>`,
                  item: `<itm>${currencyItem.name}</itm>`,
                }),
            );
          }}
        />
      </GameDialog>
    );
  }

  const stockMap: Map<string, Item> = new Map();
  const baseRealm = player.realmOverride ?? player.realm;
  const contentRealm = player.contentRealmOverride;
  const effectiveRealm =
    contentRealm && realms.indexOf(contentRealm) > realms.indexOf(baseRealm)
      ? contentRealm
      : baseRealm;
  const effectiveRealmIndex = realms.indexOf(effectiveRealm);

  for (let i = 0; i < realms.length; i++) {
    const stockEntry = shop.stock[realms[i]];

    if (stockEntry.length > 0) {
      for (const item of stockEntry) {
        if (item.condition && !evalExp(item.condition, flags)) continue;
        stockMap.set(item.name, item);
      }
    }

    if (stockMap.size > 0 && i >= effectiveRealmIndex) {
      break;
    }
  }

  let stock: Item[] = Array.from(stockMap.values());

  const bought = data.boughtShopStock;
  if (bought) {
    stock = stock
      .map((e) => ({ ...e, stacks: e.stacks - (bought[e.name] ?? 0) }))
      .filter((e) => e.stacks > 0);
  }

  return (
    <GameDialog
      id="event-trade"
      width="lg"
      onClose={() => {
        dispatch(advanceEvent());
      }}
      title={t('Trading with {name}', {
        name: character.displayName ?? character.name,
      })}
    >
      <ShopComponent
        items={stock.map((e) => ({
          item: e,
          reputation: 0,
          valueModifier: 1,
        }))}
        valueMap={buyItemCostMap}
        money={inventory.money}
        moneyName={t('Spirit Stones')}
        moneyAction={t('Buy')}
        mode="buy"
        costMultiplier={shop.costMultiplier}
        charisma={charisma}
        refreshMonths={-1}
        reputation={0}
        reputationGroup=""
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
          handlePurchase(
            items,
            itemCost,
            cost,
            (c) => dispatch(removeMoney(c)),
            (c) => t('You lose {num} Spirit Stones', { num: `<num>${c}</num>` }),
          );
        }}
      />
    </GameDialog>
  );
};

export default EventTradeComponent;
