import { addMetric } from '../../util/playerMetrics';
import { getEquippedFlames } from '../../util/equippedFlames';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { getCorruptionName } from '../../util/itemCorruption';
import { Diamond, SouthRounded } from '@mui/icons-material';
import { Box, Divider, Typography, keyframes, useTheme } from '@mui/material';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { GameDialog } from '../../components/game/GameDialog';
import PlayerComponent from '../../components/game/PlayerComponent';
import { ShopComponent } from '../../components/game/ShopComponent';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { GameButton } from '../../components/mui/GameButton';
import { GameCloseButton } from '../../components/mui/GameCloseButton';
import { locationMap } from '../../data/locations/locations';
import { RootState } from '../../store';
import {
  addItem,
  addItemBatch,
  removeItem,
  removeItemBatch,
  removeMoney,
  removeStorageItemBatch,
  toggleFavoriteItem,
} from '../../store/slices/inventorySlice';
import { toggleShopItemFavorite, updateBuildingState } from '../../store/slices/locationSlice';
import { navigate } from '../../store/slices/screenSlice';
import { Item, buyItemCostMap, sellItemCostMap, ItemDesc } from '../../types/item';
import { EnchantmentShopBuilding, ShopBuildingState } from '../../types/location';
import { getFullItem } from '../../util/getFullItem';
import { itemsMatch, getItemKey } from '../../util/itemMatching';
import { enchantmentToItemName } from '../../data/items/enchantment/enchantments';
import { enchantmentMap } from '../../data/enchantment/enchantments';
import { spiritCoreMap } from '../../data/items/material/spiritCore';
import { rarities, Rarity } from '../../types/rarity';
import { Realm } from '../../types/realm';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import {
  equipArtefact,
  equipCauldron,
  equipClothing,
  equipFlame,
  equipMount,
  equipTalisman,
} from '../../util/equipUtils';
import { AppDispatch } from '../../store';
import { updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { ExtractAnimationEffect } from './ExtractAnimationEffect';

import extractBackground from '../../assets/ui/reforge.png';

// ── animations ──────────────────────────────────────────────────────────────

const pulseGlow = keyframes`
  0%, 100% {
    box-shadow: 0 0 20px rgba(200, 160, 60, 0.6),
                0 0 40px rgba(200, 160, 60, 0.4),
                0 0 60px rgba(200, 160, 60, 0.2),
                inset 0 0 20px rgba(200, 160, 60, 0.3);
    background: radial-gradient(circle, rgba(200, 160, 60, 0.15) 0%, rgba(160, 110, 20, 0.1) 70%, transparent 100%);
  }
  50% {
    box-shadow: 0 0 30px rgba(200, 160, 60, 0.8),
                0 0 60px rgba(200, 160, 60, 0.6),
                0 0 90px rgba(200, 160, 60, 0.3),
                inset 0 0 30px rgba(200, 160, 60, 0.4);
    background: radial-gradient(circle, rgba(200, 160, 60, 0.25) 0%, rgba(160, 110, 20, 0.15) 70%, transparent 100%);
  }
`;

const particlePulse = keyframes`
  0%, 100% { opacity: 0.2; transform: scale(0.6); }
  50%       { opacity: 1;   transform: scale(1.4); }
`;

// ── premium wrapper ──────────────────────────────────────────────────────────

const EnchantItemWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const particles: React.ReactNode[] = [];
  for (let i = 0; i < 20; i++) {
    const seed = i * 137.508;
    const angle = (seed % 360) * (Math.PI / 180);
    const dist = 28 + (i % 5) * 5;
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;
    const size = 1.5 + (i % 3) * 0.5;
    const delay = (i % 8) * 0.35;
    const duration = 2 + (i % 3) * 0.5;
    particles.push(
      <Box
        key={`p-${i}`}
        sx={{
          position: 'absolute',
          background: 'rgba(220, 180, 80, 0.9)',
          borderRadius: '50%',
          boxShadow: '0 0 4px rgba(220, 180, 80, 0.9)',
          pointerEvents: 'none',
        }}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          left: `calc(50% + ${x}px - ${size / 2}px)`,
          top: `calc(50% + ${y}px - ${size / 2}px)`,
          animation: `${particlePulse} ${duration}s ${delay}s infinite ease-in-out`,
        }}
      />,
    );
  }

  return (
    <Box
      sx={{
        position: 'relative',
        width: '75px',
        height: '75px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          borderRadius: '8px',
          zIndex: 0,
        }}
        style={{
          animation: `${pulseGlow} 2s ease-in-out infinite`,
        }}
      />
      {particles}
      <Box sx={{ position: 'relative', zIndex: 1 }}>{children}</Box>
    </Box>
  );
};

// ── types ────────────────────────────────────────────────────────────────────

type EquipSlot =
  | { kind: 'clothing' }
  | { kind: 'artefact'; index: number }
  | { kind: 'talisman'; index: number }
  | { kind: 'cauldron' }
  | { kind: 'flame'; index: number }
  | { kind: 'mount' }
  | { kind: 'condensation_art' }
  | { kind: 'inventory' }
  | { kind: 'storage' };

interface ExtractableItem {
  itemDesc: ItemDesc;
  fullItem: Item;
  slot: EquipSlot;
}

// ── main component ───────────────────────────────────────────────────────────

export const EnchantmentShopScreen: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const locationData = useSelector((state: RootState) => state.location);
  const inventory = useSelector((state: RootState) => state.inventory);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const characters = useSelector((state: RootState) => state.characters);
  const player = useSelector((state: RootState) => state.player);
  const dispatch = useDispatch<AppDispatch>();

  const location = locationMap[locationData.current];

  useDiscordPresence(t('Browsing the Enchantment Shop'));

  const shopDef = location.buildings?.find(
    (e) => e.kind === 'enchantmentShop',
  ) as EnchantmentShopBuilding;
  const shopState = locationData.locations[locationData.current]?.buildingState[
    'enchantmentShop'
  ] as ShopBuildingState | undefined;

  const [mode, setMode] = useState<'buy' | 'extract' | undefined>(undefined);
  const [extractSelected, setExtractSelected] = useState<ExtractableItem | undefined>(undefined);
  const [selectionOpen, setSelectionOpen] = useState(false);
  const [showExtractAnimation, setShowExtractAnimation] = useState(false);
  const [pendingExtract, setPendingExtract] = useState<ExtractableItem | undefined>(undefined);
  const [extractResultItem, setExtractResultItem] = useState<Item | undefined>(undefined);
  const [extractSourceItem, setExtractSourceItem] = useState<Item | undefined>(undefined);

  // ── close handler ────────────────────────────────────────────────────────

  const handleClose = () => {
    if (showExtractAnimation) return;
    playSfx('BuildingLeave');
    if (selectionOpen) {
      setSelectionOpen(false);
      return;
    }
    if (extractSelected) {
      setExtractSelected(undefined);
      return;
    }
    if (mode) {
      setMode(undefined);
      return;
    }
    dispatch(navigate('location'));
  };

  useKeybinding(0.1, { Escape: handleClose });

  // ── collect enchanted equipment ──────────────────────────────────────────

  const enchantedEquipment: ExtractableItem[] = [];
  if (player.player.clothing?.enchantment) {
    enchantedEquipment.push({
      itemDesc: player.player.clothing,
      fullItem: getFullItem(player.player.clothing),
      slot: { kind: 'clothing' },
    });
  }
  for (let i = 0; i < player.player.artefacts.length; i++) {
    const a = player.player.artefacts[i];
    if (a?.enchantment) {
      enchantedEquipment.push({
        itemDesc: a,
        fullItem: getFullItem(a),
        slot: { kind: 'artefact', index: i },
      });
    }
  }
  for (let i = 0; i < player.player.talismans.length; i++) {
    const talItem = player.player.talismans[i];
    if (talItem?.enchantment) {
      enchantedEquipment.push({
        itemDesc: talItem,
        fullItem: getFullItem(talItem),
        slot: { kind: 'talisman', index: i },
      });
    }
  }
  if (player.player.cauldron?.enchantment) {
    enchantedEquipment.push({
      itemDesc: player.player.cauldron,
      fullItem: getFullItem(player.player.cauldron),
      slot: { kind: 'cauldron' },
    });
  }
  for (const [index, flame] of getEquippedFlames(player.player).entries()) {
    if (!flame?.enchantment) continue;
    enchantedEquipment.push({
      itemDesc: flame,
      fullItem: getFullItem(flame),
      slot: { kind: 'flame', index },
    });
  }
  if (player.player.mount?.enchantment) {
    enchantedEquipment.push({
      itemDesc: player.player.mount,
      fullItem: getFullItem(player.player.mount),
      slot: { kind: 'mount' },
    });
  }
  if (breakthrough.qiCondensation?.art?.enchantment) {
    const artDesc = breakthrough.qiCondensation.art;
    enchantedEquipment.push({
      itemDesc: artDesc,
      fullItem: getFullItem(artDesc),
      slot: { kind: 'condensation_art' },
    });
  }
  for (const itemDesc of inventory.items) {
    if (itemDesc.enchantment) {
      enchantedEquipment.push({
        itemDesc,
        fullItem: getFullItem(itemDesc),
        slot: { kind: 'inventory' },
      });
    }
  }
  for (const itemDesc of inventory.storage ?? []) {
    if (itemDesc.enchantment) {
      enchantedEquipment.push({
        itemDesc,
        fullItem: getFullItem(itemDesc),
        slot: { kind: 'storage' },
      });
    }
  }

  // ── extraction helpers ───────────────────────────────────────────────────

  const getExtractionInfo = (item: ExtractableItem) => {
    const enchant = item.itemDesc.enchantment;
    if (!enchant) return null;

    const currentRarityIdx = rarities.indexOf(enchant.rarity as Rarity);
    if (currentRarityIdx <= 0) return null;

    const newRarity = rarities[currentRarityIdx - 1];
    const baseKind = enchant.kind.replace(new RegExp('_' + enchant.rarity + '$'), '');
    const newKind = baseKind + '_' + newRarity;

    const enchantDef =
      enchantmentMap[item.fullItem.kind + '_' + enchant.kind + '_' + enchant.rarity];
    const lowerEnchantDef = enchantmentMap[item.fullItem.kind + '_' + newKind + '_' + newRarity];

    if (!enchantDef || !lowerEnchantDef) return null;

    const spiritCore = spiritCoreMap[enchantDef.realm as Realm];
    if (!spiritCore) return null;

    const coreCost = currentRarityIdx;
    const enchantmentItemName = enchantmentToItemName(lowerEnchantDef);

    return {
      enchantDef,
      lowerEnchantDef,
      enchantmentItemName,
      spiritCore,
      coreCost,
      newRarity,
    };
  };

  const getTotalSpiritCores = (coreName: string) => {
    const inventoryCount = inventory.items.find((e) => e.name === coreName)?.stacks ?? 0;
    const storageCount = (inventory.storage ?? []).find((e) => e.name === coreName)?.stacks ?? 0;
    return {
      inventoryCount,
      storageCount,
      total: inventoryCount + storageCount,
    };
  };

  const canAffordExtraction = (item: ExtractableItem) => {
    const info = getExtractionInfo(item);
    if (!info) return false;
    return getTotalSpiritCores(info.spiritCore.name).total >= info.coreCost;
  };

  const performExtraction = (item: ExtractableItem) => {
    const info = getExtractionInfo(item);
    if (!info) return;

    const oldKey = getItemKey(item.itemDesc);
    const wasFavorited = (inventory.favoritedItems ?? []).includes(oldKey);

    const fullStripped = { ...item.fullItem, enchantment: undefined };
    const slot = item.slot;

    if (slot.kind === 'clothing') {
      equipClothing(fullStripped, player.player, dispatch, true, breakthrough, characters);
    } else if (slot.kind === 'artefact') {
      equipArtefact(
        fullStripped,
        slot.index,
        player.player,
        dispatch,
        true,
        breakthrough,
        characters,
      );
    } else if (slot.kind === 'talisman') {
      equipTalisman(
        fullStripped,
        slot.index,
        player.player,
        dispatch,
        true,
        breakthrough,
        characters,
      );
    } else if (slot.kind === 'cauldron') {
      equipCauldron(fullStripped, player.player, dispatch, true, breakthrough, characters);
    } else if (slot.kind === 'flame') {
      equipFlame(fullStripped, player.player, dispatch, true, breakthrough, characters, slot.index);
    } else if (slot.kind === 'mount') {
      equipMount(fullStripped, player.player, dispatch, true, breakthrough, characters);
    } else if (slot.kind === 'condensation_art') {
      const newBt = { ...breakthrough };
      newBt.qiCondensation = { ...newBt.qiCondensation };
      newBt.qiCondensation.art = {
        ...newBt.qiCondensation.art!,
        enchantment: undefined,
      };
      dispatch(updateBreakthrough(newBt));
    } else if (slot.kind === 'inventory') {
      const strippedDesc = {
        name: item.itemDesc.name,
        stacks: 1,
        enchantment: undefined,
        harmonyAugment: item.itemDesc.harmonyAugment,
        attunements: item.itemDesc.attunements,
        corruption: getCorruptionName(item.itemDesc.corruption),
        hiddenPotential: item.itemDesc.hiddenPotential,
      };
      dispatch(removeItemBatch([{ ...item.itemDesc, stacks: 1 }]));
      dispatch(addItem(strippedDesc));
      if (wasFavorited) {
        dispatch(toggleFavoriteItem(getItemKey(strippedDesc)));
      }
    } else if (slot.kind === 'storage') {
      const strippedDesc = {
        name: item.itemDesc.name,
        stacks: 1,
        enchantment: undefined,
        harmonyAugment: item.itemDesc.harmonyAugment,
        attunements: item.itemDesc.attunements,
        corruption: getCorruptionName(item.itemDesc.corruption),
        hiddenPotential: item.itemDesc.hiddenPotential,
      };
      dispatch(removeStorageItemBatch([{ ...item.itemDesc, stacks: 1 }]));
      dispatch(addItem(strippedDesc));
      if (wasFavorited) {
        dispatch(toggleFavoriteItem(getItemKey(strippedDesc)));
      }
    } else if (wasFavorited) {
      dispatch(toggleFavoriteItem(getItemKey(fullStripped)));
    }

    dispatch(addItem({ name: info.enchantmentItemName, stacks: 1 }));
    addMetric('enchantmentsExtracted/' + info.enchantmentItemName);
    addMetric('extractionCoresUsed/' + info.spiritCore.name, info.coreCost);

    // Deduct spirit core cost from inventory first, then storage
    const { inventoryCount } = getTotalSpiritCores(info.spiritCore.name);
    const fromInventory = Math.min(inventoryCount, info.coreCost);
    const fromStorage = info.coreCost - fromInventory;
    if (fromInventory > 0) {
      dispatch(removeItem({ name: info.spiritCore.name, stacks: fromInventory }));
    }
    if (fromStorage > 0) {
      dispatch(removeStorageItemBatch([{ name: info.spiritCore.name, stacks: fromStorage }]));
    }
  };

  const handleExtractClick = () => {
    if (!extractSelected) return;
    setShowExtractAnimation(true);
    setPendingExtract(extractSelected);
  };

  const onExtractAnimationComplete = () => {
    if (pendingExtract) {
      const info = getExtractionInfo(pendingExtract);
      if (info) {
        setExtractResultItem(getFullItem({ name: info.enchantmentItemName, stacks: 1 }));
        setExtractSourceItem(pendingExtract.fullItem);
      }
      performExtraction(pendingExtract);
    }
    setShowExtractAnimation(false);
    setPendingExtract(undefined);
    setExtractSelected(undefined);
  };

  // ── render buy mode ──────────────────────────────────────────────────────

  const renderBuy = () => (
    <GameDialog
      id="enchantment-shop-buy"
      onClose={() => setMode(undefined)}
      closeSfx="BuildingLeave"
      removePad
      title={t('Enchantment Shop', undefined, 'location')}
    >
      {!shopState || shopState.items.length === 0 ? (
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography sx={{ opacity: 0.7 }}>{t('No enchantments in stock.')}</Typography>
        </Box>
      ) : (
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            mt: 2,
          }}
        >
          <ShopComponent
            items={shopState.items.map((e) => ({
              item: getFullItem(e),
              reputation: 0,
              valueModifier: e.valueModifier ?? 1,
            }))}
            valueMap={buyItemCostMap}
            minValueMap={sellItemCostMap}
            money={inventory.money}
            moneyName="Spirit Stones"
            moneyAction="Buy"
            mode="buy"
            costMultiplier={shopDef?.costMultiplier ?? 1}
            refreshMonths={shopState.refreshCountdown}
            charisma={0}
            moneyIcon={
              <Diamond
                sx={{ color: 'gold', strokeWidth: '1px' }}
                style={{
                  stroke: getIconStroke(theme),
                }}
              />
            }
            reputation={0}
            reputationGroup=""
            favorites={shopState.favorites ?? []}
            onToggleFavorite={(key) =>
              dispatch(
                toggleShopItemFavorite({
                  location: locationData.current,
                  building: 'enchantmentShop',
                  itemKey: key,
                }),
              )
            }
            onPurchase={(items, _itemCost, cost) => {
              let newStock = shopState.items.map((e) => ({ ...e }));
              const toAdd: Item[] = [];
              for (const item of items) {
                toAdd.push(item);
                const stockItem = newStock.find((e) => itemsMatch(e, item));
                if (stockItem) stockItem.stacks -= item.stacks;
              }
              dispatch(addItemBatch(toAdd));
              newStock = newStock.filter((e) => e.stacks > 0);
              dispatch(
                updateBuildingState({
                  location: locationData.current,
                  building: 'enchantmentShop',
                  state: { ...shopState, items: newStock },
                }),
              );
              dispatch(removeMoney(cost));
              for (const item of toAdd) addMetric('enchantmentShopPurchases/' + item.name, item.stacks);
            }}
          />
        </Box>
      )}
    </GameDialog>
  );

  // ── render extract mode ──────────────────────────────────────────────────

  const renderExtract = () => {
    const info = extractSelected ? getExtractionInfo(extractSelected) : null;
    const affordable = extractSelected ? canAffordExtraction(extractSelected) : false;
    const heldCores = info ? getTotalSpiritCores(info.spiritCore.name).total : 0;
    const resultItem = info
      ? getFullItem({ name: info.enchantmentItemName, stacks: 1 })
      : undefined;

    return (
      <>
        <GameDialog
          id="enchantment-shop-extract"
          onClose={
            showExtractAnimation
              ? undefined
              : () => {
                  if (extractSelected) {
                    setExtractSelected(undefined);
                  } else {
                    setMode(undefined);
                  }
                }
          }
          closeSfx="BuildingLeave"
          width="sm"
          height="600px"
          removePad
          showBackdrop
          removeBorder
          title={t('Extract')}
          backgroundPaper={
            <Box
              component="img"
              src={extractBackground}
              sx={{
                position: 'absolute',
                width: '110%',
                height: '110%',
                opacity: 1,
                overflow: 'hidden',
                transform: 'translate(-5%, -5%)',
              }}
            />
          }
        >
          <GameFlowBinding flow={() => defineGameFlow(
            z.object({ item: z.number().int().nonnegative(), maxCores: z.number().int().nonnegative() }).strict(),
            {
              name: 'extract_enchantment',
              description: 'Select owned enchanted equipment and extract its enchantment in one action, with a spirit-core spending ceiling. The original enchantment is removed and the extracted enchantment has lower rarity.',
              priority: 0,
              state: { busy: showExtractAnimation },
              options: enchantedEquipment.map((entry, id) => {
                const info = getExtractionInfo(entry);
                return { id, name: entry.fullItem.name, slot: entry.slot, enchantment: entry.itemDesc.enchantment, result: info?.enchantmentItemName, core: info?.spiritCore.name, cost: info?.coreCost, available: canAffordExtraction(entry) };
              }),
              plan(input) {
                const entry = enchantedEquipment[input.item];
                const info = entry && getExtractionInfo(entry);
                if (showExtractAnimation || !entry || !info || !canAffordExtraction(entry) || info.coreCost > input.maxCores) throw new Error('Extraction unavailable or spending ceiling exceeded.');
                return { summary: { item: entry.fullItem.name, result: info.enchantmentItemName, cores: info.coreCost }, commit: () => {
                  setExtractSelected(entry);
                  setPendingExtract(entry);
                  setShowExtractAnimation(true);
                } };
              },
            },
          )} />
          {/* Everything is absolutely positioned so nothing overlaps */}
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
            }}
          >
            {/* Source item slot */}
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
              }}
              style={{
                top: extractSelected ? 70 : '50%',
                transform: extractSelected ? 'translateX(-50%)' : 'translate(-50%, -50%)',
              }}
            >
              {extractSelected ? (
                <GameTooltip
                  provider={() => (
                    <ItemTooltip
                      item={extractSelected.fullItem}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player.player}
                    />
                  )}
                >
                  <Box
                    sx={{
                      cursor: 'pointer',
                      boxShadow: '0 0 1px 2px rgba(200, 160, 60, 1)',
                    }}
                    onClick={() => {
                      setSelectionOpen(true);
                      playSfx('ChangeTab');
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <EnchantItemWrapper>
                      <ItemComponent
                        item={{ ...extractSelected.fullItem, stacks: 0 }}
                        equipped={false}
                      />
                    </EnchantItemWrapper>
                  </Box>
                </GameTooltip>
              ) : (
                <GameButton
                  fancyBorder
                  onClick={() => {
                    setSelectionOpen(true);
                    playSfx('ChangeTab');
                  }}
                  sx={{
                    width: '75px',
                    height: '75px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    boxShadow: '0 0 1px 2px rgba(200, 160, 60, 0.4)',
                  }}
                  aria-label={t('Select Item')}
                >
                  <Typography
                    sx={{
                      color: 'white',
                      textAlign: 'center',
                      opacity: 0.5,
                      lineHeight: '20px',
                    }}
                  >
                    {t('Select Item')}
                  </Typography>
                </GameButton>
              )}
            </Box>

            {extractSelected && info && resultItem && (
              <>
                {/* Downgrade warning — dark bg for legibility over the art */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 162,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    textAlign: 'center',
                  }}
                >
                  <Typography
                    sx={{
                      color: 'rgba(255, 220, 160, 1)',
                      background: 'rgba(0,0,0,0.95)',
                      borderRadius: '4px',
                      px: 1.5,
                      py: 0.6,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t('The enchantment will be downgraded by one tier.')}
                  </Typography>
                </Box>

                {/* Arrow */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 195,
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <SouthRounded sx={{ color: 'rgba(200, 180, 120, 0.7)', fontSize: '22px' }} />
                </Box>

                {/* Cost */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 220,
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <GameTooltip
                    provider={() => (
                      <ItemTooltip
                        item={getFullItem(info.spiritCore)}
                        equipped={undefined}
                        entity={getPlayerCombatEntity()}
                        craftingEntity={getPlayerCraftingEntity()}
                        player={player.player}
                      />
                    )}
                  >
                    <Box
                      sx={{
                        position: 'relative',
                        boxShadow: '0 0 1px 2px rgba(255, 235, 146, 1)',
                      }}
                    >
                      <ItemComponent
                        item={getFullItem(info.spiritCore)}
                        equipped={false}
                        disabled={heldCores < info.coreCost}
                      />
                      <Typography
                        sx={{
                          position: 'absolute',
                          bottom: 0,
                          right: 2,
                          fontSize: '13px',
                          fontWeight: 'bold',
                          textShadow:
                            '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                          lineHeight: 1,
                        }}
                        style={{
                          color: heldCores < info.coreCost ? '#ff4444' : '#88ff44',
                        }}
                      >
                        {heldCores}/{info.coreCost}
                      </Typography>
                    </Box>
                  </GameTooltip>
                </Box>

                {/* Arrow */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 308,
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <SouthRounded sx={{ color: 'rgba(200, 180, 120, 0.7)', fontSize: '22px' }} />
                </Box>

                {/* "You will receive:" label */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 333,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    textAlign: 'center',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '0.8rem',
                      background: 'rgba(0,0,0,0.88)',
                      borderRadius: '4px',
                      px: 1.5,
                      py: 0.6,
                      color: 'rgba(255,255,255,0.95)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t('You will receive:')}
                  </Typography>
                </Box>

                {/* Result item */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 358,
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <GameTooltip
                    provider={() => (
                      <ItemTooltip
                        item={resultItem}
                        equipped={undefined}
                        entity={getPlayerCombatEntity()}
                        craftingEntity={getPlayerCraftingEntity()}
                        player={player.player}
                      />
                    )}
                  >
                    <Box sx={{ boxShadow: '0 0 1px 2px rgba(255, 235, 146, 0.6)' }}>
                      <ItemComponent item={{ ...resultItem, stacks: 0 }} equipped={false} />
                    </Box>
                  </GameTooltip>
                </Box>

                {/* Extract button */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 470,
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <GameButton
                    disabled={!affordable}
                    fancyBorder
                    onClick={handleExtractClick}
                    sx={{
                      width: '100px',
                      height: '75px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography
                      style={{
                        opacity: !affordable ? 0.5 : 1,
                      }}
                      sx={{
                        color: 'white',
                        textAlign: 'center',
                        lineHeight: '20px',
                      }}
                    >
                      {t('Extract')}
                    </Typography>
                  </GameButton>
                </Box>
              </>
            )}

            {/* Cannot extract */}
            {extractSelected && !info && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 162,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  textAlign: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '0.85rem',
                    background: 'rgba(0,0,0,0.55)',
                    borderRadius: '4px',
                    px: 1.5,
                    py: 0.5,
                    opacity: 0.75,
                  }}
                >
                  {t('Already at minimum rarity. Cannot extract.')}
                </Typography>
              </Box>
            )}
          </Box>
        </GameDialog>

        {/* Item selection overlay */}
        {selectionOpen && (
          <GameDialog
            id="enchantment-shop-extract-select-item"
            onClose={() => setSelectionOpen(false)}
            closeSfx="BuildingLeave"
            width="lg"
            height="60vh"
            title={t('Select Enchanted Equipment')}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                pt: 2,
                flexGrow: 1,
                gap: 1,
                mr: 3,
                ml: 3,
                mb: 3,
                overflowY: 'auto',
              }}
            >
              {enchantedEquipment.length === 0 ? (
                <Box
                  sx={{
                    flexGrow: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography sx={{ opacity: 0.7 }}>
                    {t('No equipped items with enchantments.')}
                  </Typography>
                </Box>
              ) : (
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 1,
                  }}
                >
                  {enchantedEquipment.map((entry, idx) => {
                    const entryInfo = getExtractionInfo(entry);
                    return (
                      <GameTooltip
                        key={idx}
                        provider={() => (
                          <ItemTooltip
                            item={entry.fullItem}
                            equipped={undefined}
                            entity={getPlayerCombatEntity()}
                            craftingEntity={getPlayerCraftingEntity()}
                            player={player.player}
                          />
                        )}
                      >
                        <Box
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            playSfx('SelectItem');
                            setExtractSelected(entry);
                            setSelectionOpen(false);
                          }}
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 0.3,
                            cursor: 'pointer',
                            userSelect: 'none',
                          }}
                        >
                          <Box
                            sx={{
                              boxShadow: '0 0 1px 2px rgba(200, 160, 60, 0.6)',
                            }}
                          >
                            <ItemComponent item={entry.fullItem} equipped={false} />
                          </Box>
                          {entryInfo ? (
                            <></>
                          ) : (
                            <Typography
                              sx={{
                                fontSize: '65%',
                                opacity: 0.5,
                              }}
                            >
                              {t('Min rarity')}
                            </Typography>
                          )}
                        </Box>
                      </GameTooltip>
                    );
                  })}
                </Box>
              )}
            </Box>
          </GameDialog>
        )}

        {/* Result dialog — shown after animation completes */}
        {extractResultItem && (
          <GameDialog
            id="enchantment-shop-extract-result"
            onClose={() => {
              setExtractResultItem(undefined);
              setExtractSourceItem(undefined);
            }}
            closeSfx="TakeItem"
            title={t('Extraction Complete')}
            width="sm"
            height="280px"
            showBackdrop
          >
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                {extractSourceItem && (
                  <GameTooltip
                    provider={() => (
                      <ItemTooltip
                        item={extractSourceItem}
                        equipped={undefined}
                        entity={getPlayerCombatEntity()}
                        craftingEntity={getPlayerCraftingEntity()}
                        player={player.player}
                      />
                    )}
                  >
                    <Box>
                      <ItemComponent
                        item={{
                          ...extractSourceItem,
                          enchantment: undefined,
                          stacks: 0,
                        }}
                        equipped={false}
                      />
                    </Box>
                  </GameTooltip>
                )}
                <SouthRounded
                  sx={{
                    transform: 'rotate(-90deg)',
                    color: 'rgba(200, 180, 120, 0.8)',
                    fontSize: '28px',
                  }}
                />
                <GameTooltip
                  provider={() => (
                    <ItemTooltip
                      item={extractResultItem}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player.player}
                    />
                  )}
                >
                  <Box sx={{ boxShadow: '0 0 1px 2px rgba(255, 235, 146, 0.8)' }}>
                    <ItemComponent item={{ ...extractResultItem, stacks: 1 }} equipped={false} />
                  </Box>
                </GameTooltip>
              </Box>
              <Typography sx={{ opacity: 0.85, textAlign: 'center', fontSize: '0.85rem' }}>
                {extractResultItem.name}
              </Typography>
            </Box>
          </GameDialog>
        )}

        {/* Extraction animation overlay */}
        {showExtractAnimation &&
          pendingExtract &&
          (() => {
            const animInfo = getExtractionInfo(pendingExtract);
            const animResult = animInfo
              ? getFullItem({ name: animInfo.enchantmentItemName, stacks: 1 })
              : undefined;
            if (!animResult) return null;
            return (
              <ExtractAnimationEffect
                resultItem={animResult}
                onComplete={onExtractAnimationComplete}
              />
            );
          })()}
      </>
    );
  };

  // ── root screen ──────────────────────────────────────────────────────────

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100vh',
      }}
    >
      <BackgroundImage image={location.image} screenEffect={location.screenEffect} />

      {/* Root menu: shown when no mode active */}
      {!mode && (
        <Box>
          <GameCloseButton
            onClick={handleClose}
            sx={{
              position: 'absolute',
              top: '30px',
              right: '30px',
              zIndex: 10,
            }}
          />
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                width: '100%',
                height: '100vh',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <GameButton
                  onClick={() => {
                    setMode('buy');
                    playSfx('ChangeTab');
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '250%',
                      mx: 3,
                    }}
                  >
                    {t('Browse')}
                  </Typography>
                </GameButton>
              </Box>
            </Box>
            <Divider orientation="vertical" />
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                width: '100%',
                height: '100vh',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <GameButton
                  onClick={() => {
                    setMode('extract');
                    playSfx('ChangeTab');
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '250%',
                      mx: 3,
                    }}
                  >
                    {t('Extract')}
                  </Typography>
                </GameButton>
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {mode === 'buy' && renderBuy()}
      {mode === 'extract' && renderExtract()}

      {/* Player bar */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 100,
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
