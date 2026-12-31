import { addMetric, maxMetric } from '../../util/playerMetrics';
import { recordHerbHarvest } from '../../util/activityMetrics';
import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { Box } from '@mui/material';
import { useState, useEffect, useRef, useMemo } from 'react';
import { useHerbGardenController } from './useHerbGardenController';
import { useDispatch, useSelector } from 'react-redux';
import { GameDialog } from '../../components/game/GameDialog';
import PlayerComponent from '../../components/game/PlayerComponent';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { locationMap } from '../../data/locations/locations';
import type { AppDispatch, RootState } from '../../store';
import { LocationHerbFieldState, CropReference } from '../../types/reduxState';
import {
  getLocationHerbField,
  initializeLocation,
  updateHerbField,
} from '../../store/slices/herbFieldSlice';
import { navigate } from '../../store/slices/screenSlice';
import { realms, Realm } from '../../types';
import { crops } from '../../data/crops/crops';
import { Crop } from '../../types/herbField';
import { getFullItem } from '../../util/getFullItem';
import { itemsMatch } from '../../util/itemMatching';
import { addItemBatch, addItem, removeItem } from '../../store/slices/inventorySlice';
import { Item, DeviceItem, ItemDesc } from '../../types/item';
import { getCropByRef, createCropRef } from '../../util/getCropByRef';
import { getHerbFieldHarvest, getReadyCropHarvest } from '../../util/herbFieldHarvest';
import { shuiBlossomCrop, spiritGrassIICrop } from '../../data/crops/meridianOpening';

import { HerbGardenSidebar } from './HerbGardenSidebar';
import { HerbGardenGrid } from './HerbGardenGrid';
import { LiftedItemCursor } from './LiftedItemCursor';
import { useHerbGardenGrid } from './useHerbGardenGrid';
import { useHarvestInfo } from './useHarvestInfo';
import { INITIAL_GRID_SIZE } from './constants';
import { fillHerbFieldGridGaps } from '../../util/fillHerbFieldGridGaps';
import { HarvestBurst } from './HarvestBurst';
import { MonthEndDialog } from '../../components/game/MonthEndDialog';
import { HerbGardenUpgradeDialog } from './HerbGardenUpgradeDialog';
import { GameButton } from '../../components/mui/GameButton';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { expandGardenButton } from '../../data/tutorial/tutorialIds';
import { trueAurum } from '../../data/items/trophies/trueAurum';
import { trueEtherite } from '../../data/items/trophies/trueEtherite';
import { pearlRose } from '../../data/items/treasure/crop';
import { etheriteEssence } from '../../data/items/material/etheriteEssence';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useStableCallback } from '../../util/useStableCallback';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { evalExp } from '../../util/evalExpNoFloor';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { gardenFlow } from '../../mcp/gardenFlow';

export const HerbGardenScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const locationData = useSelector((state: RootState) => state.location);
  const herbFieldState = useSelector((state: RootState) => state.herbField);
  const player = useSelector((state: RootState) => state.player);
  const gameData = useSelector((state: RootState) => state.gameData);
  const inventory = useSelector((state: RootState) => state.inventory);
  const month = useSelector((state: RootState) => state.month);

  const { flags, flagsJSON } = useGameFlags();

  const currentLocation = locationData.current;
  const herbField = getLocationHerbField(herbFieldState, currentLocation);
  const location = locationMap[locationData.current];

  const [selectedRealmFilter, setSelectedRealmFilter] = useState<Realm | 'all'>(
    player.player.realm,
  );
  const [liftedItem, setLiftedItem] = useState<Crop | ItemDesc | null>(null);
  const [liftedFromGrid, setLiftedFromGrid] = useState<{ x: number; y: number } | null>(null);
  const [hoveredTile, setHoveredTile] = useState<{ x: number; y: number } | null>(null);
  const [hoveredDevice, setHoveredDevice] = useState<{ x: number; y: number } | null>(null);
  const [isLiftingDevice, setIsLiftingDevice] = useState<boolean>(false);
  const [mode, setMode] = useState<'harvest' | 'plant'>('harvest');
  // Position where the current lift started, used to seed the follower icon.
  // Stored in a ref so updating it never triggers a screen re-render.
  const liftStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const [harvestAnimations, setHarvestAnimations] = useState<
    Array<{
      id: string;
      items: Array<{ item: Item; fromPosition: { x: number; y: number } }>;
      toPosition: { x: number; y: number };
    }>
  >([]);
  const [isUpgradeDialogOpen, setIsUpgradeDialogOpen] = useState<boolean>(false);
  const nextAnimationIdRef = useRef<number>(0);

  const playerComponentRef = useRef<HTMLDivElement>(null);

  const { gridSize, gridBounds, GRID_COLS, GRID_ROWS, gridContainerRef, isTileUnlocked } =
    useHerbGardenGrid(herbField);
  const { getHarvestInfo } = useHarvestInfo(herbField);

  const recordGardenHarvest = (items: { name: string; stacks: number }[]) => {
    recordHerbHarvest(items);
    const amount = items.reduce((count, item) => count + item.stacks, 0);
    if (amount > 0) {
      addMetric('gardenProduceCollected/' + currentLocation, amount);
      maxMetric('mostHerbsInOneHarvest', amount);
    }
  };

  // Helper function to add a new harvest animation
  const addHarvestAnimation = (
    items: Array<{ item: Item; fromPosition: { x: number; y: number } }>,
    toPosition: { x: number; y: number },
  ) => {
    const id = `harvest-${nextAnimationIdRef.current++}`;
    setHarvestAnimations((prev) => [...prev, { id, items, toPosition }]);
  };

  // Callback to remove completed animations
  const handleAnimationComplete = (id: string) => {
    setHarvestAnimations((prev) => prev.filter((anim) => anim.id !== id));
  };

  useDiscordPresence(t('Tending to Crops'));

  const handleCancelLift = () => {
    if (liftedFromGrid) {
      // If lifting from grid, REMOVE the item from the grid
      const currentGrid = herbField.cropGrid || [];
      const tileToRemove = currentGrid.find(
        (t) => t.x === liftedFromGrid.x && t.y === liftedFromGrid.y,
      );

      // Return device to inventory if it exists
      if (tileToRemove?.device) {
        dispatch(addItem({ ...tileToRemove.device.item, stacks: 1 }));
      }

      const updatedGrid = currentGrid.map((tile) => {
        if (tile.x === liftedFromGrid.x && tile.y === liftedFromGrid.y) {
          return { ...tile, crop: undefined, device: undefined };
        }
        return tile;
      });

      dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: updatedGrid } }));
      playSfx('Cancel');

      setLiftedItem(null);
      setLiftedFromGrid(null);
      setIsLiftingDevice(false);
    } else if (liftedItem) {
      // If lifting from sidebar (new placement), just clear the lifted state
      // For devices, we haven't removed from inventory yet, so nothing to do
      playSfx('Cancel');
      setLiftedItem(null);
      setLiftedFromGrid(null);
      setIsLiftingDevice(false);
    }
  };

  const controllerRef = useRef<HTMLDivElement>(null);
  useHerbGardenController(
    controllerRef,
    mode,
    !!liftedItem,
    liftedFromGrid ? t('Remove held item') : t('Cancel placement'),
    handleCancelLift,
  );

  // Handle Escape key to cancel lifting
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && liftedItem) {
        handleCancelLift();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [liftedItem, liftedFromGrid]);

  useEffect(() => {
    dispatch(initializeLocation(currentLocation));

    // Initialize 5x5 grid if empty
    if (!herbField.cropGrid || herbField.cropGrid.length === 0) {
      const initialGrid: LocationHerbFieldState['cropGrid'] = [];
      const startX = Math.floor((GRID_COLS - INITIAL_GRID_SIZE) / 2);
      const startY = Math.floor((GRID_ROWS - INITIAL_GRID_SIZE) / 2);

      // Center of the 5x5 grid (2, 2 in local coords)
      const centerX = startX + 2;
      const centerY = startY + 2;
      const aboveCenterY = startY + 1;

      for (let y = 0; y < INITIAL_GRID_SIZE; y++) {
        for (let x = 0; x < INITIAL_GRID_SIZE; x++) {
          const gridX = startX + x;
          const gridY = startY + y;

          let crop:
            | {
                cropRef: CropReference;
                growthDays: number;
                infusionCount: number;
                isValid: boolean;
              }
            | undefined = undefined;

          // Plant Lesser Spirit Grass in the center
          if (gridX === centerX && gridY === centerY) {
            crop = {
              cropRef: createCropRef(spiritGrassIICrop, 'meridianOpening'),
              growthDays: 0,
              infusionCount: 0,
              isValid: true,
            };
          }
          // Plant Shui Blossom directly above center
          else if (gridX === centerX && gridY === aboveCenterY) {
            crop = {
              cropRef: createCropRef(shuiBlossomCrop, 'meridianOpening'),
              growthDays: 0,
              infusionCount: 0,
              isValid: true,
            };
          }

          initialGrid.push({
            x: gridX,
            y: gridY,
            crop,
          });
        }
      }

      dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: initialGrid } }));
    } else {
      // The garden is always a complete square sized by upgradeLevel. Normalise
      // any corrupted grid back to that exact size: backfill missing tiles and
      // discard stray out-of-range tiles so a bad entry can't resize the garden.
      const healedGrid = fillHerbFieldGridGaps(herbField.cropGrid, herbField.upgradeLevel ?? 0);
      if (healedGrid) {
        dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: healedGrid } }));
      }
    }
  }, [gameData.flags, currentLocation, dispatch, herbField.cropGrid, GRID_COLS, GRID_ROWS]);

  const playerActualRealmIndex = realms.indexOf(player.player.realmOverride ?? player.player.realm);
  const playerContentRealmIndex = player.player.contentRealmOverride
    ? realms.indexOf(player.player.contentRealmOverride)
    : -1;
  const playerRealmIndex = Math.max(playerActualRealmIndex, playerContentRealmIndex);

  // Get available realms for dropdown
  const availableRealms = useMemo(
    () => realms.filter((_, i) => i <= playerRealmIndex && crops[realms[i]].length > 0),
    [playerRealmIndex],
  );

  // Get crops for selected realm filter
  const availableCrops = useMemo<Crop[]>(() => {
    if (selectedRealmFilter === 'all') {
      return Array.from(
        new Map(
          realms
            .filter((_, i) => i <= playerRealmIndex)
            .flatMap((realm) => crops[realm])
            .filter(
              (crop) =>
                getFullItem({ name: crop.item }) &&
                (!crop.condition || evalExp(crop.condition, flags)),
            )
            .map((crop) => [crop.item, crop]),
        ).values(),
      );
    } else {
      return crops[selectedRealmFilter].filter(
        (crop) =>
          getFullItem({ name: crop.item }) && (!crop.condition || evalExp(crop.condition, flags)),
      );
    }
  }, [flags, flagsJSON, selectedRealmFilter, playerRealmIndex]);

  // Get devices from player inventory
  const availableDevices = useMemo<DeviceItem[]>(
    () =>
      inventory.items
        .map((invItem) => {
          const fullItem = getFullItem(invItem);
          if (fullItem && fullItem.kind === 'device') {
            return {
              ...fullItem,
              stacks: invItem.stacks,
              harmonyAugment: invItem.harmonyAugment,
              hiddenPotential: invItem.hiddenPotential,
            };
          }
          return null;
        })
        .filter((item) => item !== null),
    [inventory.items],
  );

  const handleItemClick = (item: Crop | ItemDesc, e?: React.MouseEvent) => {
    // Clicking an item from the sidebar - lift it
    setLiftedItem(item);
    setLiftedFromGrid(null);

    // Check if lifting a device (ItemDesc will have 'name' but not 'item' property, which Crop has)
    const isDevice = !('item' in item);
    setIsLiftingDevice(isDevice);

    setHoveredDevice(null);

    // Seed the follower icon at the click position (if available)
    liftStartPosRef.current = e ? { x: e.clientX, y: e.clientY } : null;

    playSfx('Select');
  };

  const handleTileClick = (e: React.MouseEvent, x: number, y: number) => {
    if (!isTileUnlocked(x, y)) return;

    const currentGrid = herbField.cropGrid || [];
    const clickedTile = currentGrid.find((t) => t.x === x && t.y === y);
    const isMultiPlacePressed = e.ctrlKey || e.metaKey || e.shiftKey;

    // Seed the follower icon at the click position (relevant when picking up from the grid)
    liftStartPosRef.current = { x: e.clientX, y: e.clientY };

    // Clear hoveredDevice when interacting with tiles to prevent stuck highlights
    setHoveredDevice(null);

    // If we have a lifted item
    if (liftedItem) {
      const isCrop = 'item' in liftedItem;
      const isDeviceItem = !isCrop;

      // Placing from sidebar or grid
      if (!liftedFromGrid) {
        // Placing new item from sidebar
        const targetTile = clickedTile;

        // Return any existing device to inventory when placing over it
        if (targetTile?.device) {
          dispatch(addItem({ ...targetTile.device.item, stacks: 1 }));
        }

        const updatedGrid = currentGrid.map((tile) => {
          if (tile.x === x && tile.y === y) {
            if (isCrop) {
              const cropData = liftedItem as Crop;
              const cropRealm =
                selectedRealmFilter === 'all'
                  ? realms.find((realm) => crops[realm].some((c) => c.item === cropData.item)) ||
                    player.player.realm
                  : selectedRealmFilter;

              return {
                ...tile,
                crop: {
                  cropRef: createCropRef(cropData, cropRealm),
                  growthDays: 0,
                  infusionCount: 0,
                  isValid: true,
                },
                device: undefined,
              };
            } else if (isDeviceItem) {
              return {
                ...tile,
                device: {
                  item: liftedItem as ItemDesc,
                  daysSinceLastHarvest: 0,
                  storage: [],
                },
                crop: undefined,
              };
            }
          }
          return tile;
        });

        dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: updatedGrid } }));

        // Play plant SFX
        playSfx('Plant');

        // Keep the selected item lifted while Ctrl, Command, or Shift is held.
        if (isMultiPlacePressed) {
          if (isCrop) {
            // Crops are unlimited, keep lifted for multi-place
            // Keep the item lifted
          } else if (isDeviceItem) {
            // For devices, check if we have more in inventory BEFORE removing
            const deviceInInventory = inventory.items.find((item) =>
              itemsMatch(item, liftedItem as ItemDesc),
            );

            // Remove device from inventory
            dispatch(removeItem({ ...(liftedItem as ItemDesc), stacks: 1 }));

            if (!deviceInInventory || deviceInInventory.stacks <= 1) {
              // No more in inventory after this placement, clear lifted item
              setLiftedItem(null);
              setLiftedFromGrid(null);
              setIsLiftingDevice(false);
            }
            // Otherwise keep the item lifted for multi-place
          }
        } else {
          // Not holding Ctrl, clear lifted item
          setLiftedItem(null);
          setLiftedFromGrid(null);
          setIsLiftingDevice(false);

          // Remove device from inventory when placed
          if (isDeviceItem) {
            dispatch(removeItem({ ...(liftedItem as ItemDesc), stacks: 1 }));
          }
        }
      } else {
        // Moving item from grid to grid
        if (liftedFromGrid.x === x && liftedFromGrid.y === y) {
          // Clicked the same tile - cancel
          setLiftedItem(null);
          setLiftedFromGrid(null);
          setIsLiftingDevice(false);
          return;
        }

        const sourceTile = currentGrid.find(
          (t) => t.x === liftedFromGrid.x && t.y === liftedFromGrid.y,
        );
        const destTile = clickedTile;

        const updatedGrid = currentGrid.map((tile) => {
          if (tile.x === liftedFromGrid.x && tile.y === liftedFromGrid.y) {
            return {
              ...tile,
              crop: destTile?.crop,
              device: destTile?.device,
            };
          }
          if (tile.x === x && tile.y === y) {
            return {
              ...tile,
              crop: sourceTile?.crop,
              device: sourceTile?.device,
            };
          }
          return tile;
        });

        dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: updatedGrid } }));

        // Clear lifted item after moving
        setLiftedItem(null);
        setLiftedFromGrid(null);
        setIsLiftingDevice(false);
      }
    } else {
      // No lifted item - pick up from grid if there's something there
      if (clickedTile?.crop || clickedTile?.device) {
        if (clickedTile.device) {
          setLiftedItem(clickedTile.device.item);
          setIsLiftingDevice(true);
          // Clear hoveredDevice since we're now lifting this device
          setHoveredDevice(null);
        } else if (clickedTile.crop) {
          const cropData = getCropByRef(clickedTile.crop.cropRef);
          if (cropData) {
            setLiftedItem(cropData);
            setIsLiftingDevice(false);
          }
        }
        setLiftedFromGrid({ x, y });
        playSfx('Unplant');
      }
    }
  };

  const quickRemoveClick = (e: React.MouseEvent, x: number, y: number) => {
    if (!isTileUnlocked(x, y)) return;

    const currentGrid = herbField.cropGrid || [];
    const clickedTile = currentGrid.find((t) => t.x === x && t.y === y);

    // Clear hoveredDevice when interacting with tiles to prevent stuck highlights
    setHoveredDevice(null);

    if (e.button == 2) {
      if (liftedItem) {
        return;
      } else if (clickedTile?.crop || clickedTile?.device) {
        if (clickedTile.device) {
          dispatch(addItem({ ...clickedTile.device.item, stacks: 1 }));
        }

        const updatedGrid = currentGrid.map((tile) => {
          if (tile.x === x && tile.y === y) {
            return {
              ...tile,
              device: undefined,
              crop: undefined,
            };
          }
          return tile;
        });

        dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: updatedGrid } }));

        // Play plant SFX
        playSfx('Plant');
      }
    }
  };

  // Shared harvest logic - processes a single crop and returns what was harvested
  const processCropHarvest = (
    gridTile: NonNullable<LocationHerbFieldState['cropGrid']>[number],
    gridContainer: HTMLDivElement,
    tileSize: number,
  ): {
    items: Array<{ item: Item; fromPosition: { x: number; y: number } }>;
    batch: { name: string; stacks: number };
    yieldMultiplier: number;
    cropName: string;
  } | null => {
    const cropHarvest = getReadyCropHarvest(gridTile);
    if (!cropHarvest) return null;
    const { cropData, totalYield, yieldMultiplier } = cropHarvest;

    const gridRect = gridContainer.getBoundingClientRect();
    const left = (gridTile.x - gridBounds.minX) * (tileSize + 8);
    const top = (gridTile.y - gridBounds.minY) * (tileSize + 8);
    const tileCenterX = gridRect.left + left + tileSize / 2;
    const tileCenterY = gridRect.top + top + tileSize / 2;

    const harvestedItems: Array<{ item: Item; fromPosition: { x: number; y: number } }> = [];
    const fullItem = getFullItem({ name: cropData.item });
    if (fullItem) {
      for (let i = 0; i < totalYield; i++) {
        harvestedItems.push({
          item: fullItem,
          fromPosition: { x: tileCenterX, y: tileCenterY },
        });
      }
    }

    return {
      items: harvestedItems,
      batch: { name: cropData.item, stacks: totalYield },
      yieldMultiplier,
      cropName: cropData.item,
    };
  };

  const handleRemoveCrop = (x: number, y: number) => {
    // Find the tile being removed to check if it has a device
    const tileToRemove = (herbField.cropGrid || []).find((t) => t.x === x && t.y === y);

    // Return device to inventory if it exists
    if (tileToRemove?.device) {
      dispatch(addItem({ ...tileToRemove.device.item, stacks: 1 }));
    }

    const updatedGrid = (herbField.cropGrid || []).map((tile) => {
      if (tile.x === x && tile.y === y) {
        return { ...tile, crop: undefined, device: undefined };
      }
      return tile;
    });
    dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: updatedGrid } }));
  };

  const handleDeviceClick = (x: number, y: number) => {
    const gridTile = herbField.cropGrid?.find((t) => t.x === x && t.y === y);
    if (!gridTile?.device || !gridTile.device.storage || gridTile.device.storage.length === 0) {
      return;
    }

    // Get tile position on screen for animation
    const gridContainer = gridContainerRef.current;
    const playerComponent = playerComponentRef.current;

    if (gridContainer && playerComponent) {
      const gridRect = gridContainer.getBoundingClientRect();
      const playerRect = playerComponent.getBoundingClientRect();

      // Calculate tile position within grid
      const maxDimension = Math.max(GRID_COLS, GRID_ROWS);
      const totalGapSize = 8 * (maxDimension - 1);
      const tileSize = (gridSize - totalGapSize) / maxDimension;

      const left = (x - gridBounds.minX) * (tileSize + 8);
      const top = (y - gridBounds.minY) * (tileSize + 8);

      const tileCenterX = gridRect.left + left + tileSize / 2;
      const tileCenterY = gridRect.top + top + tileSize / 2;

      // Player component circle center
      const playerCenterX = playerRect.left + 100;
      const playerCenterY = playerRect.top + 100;

      // Create burst animation items
      const burstItems: Array<{ item: Item; fromPosition: { x: number; y: number } }> = [];
      gridTile.device.storage.forEach((storageItem) => {
        const fullItem = getFullItem({ name: storageItem.name });
        if (fullItem) {
          for (let i = 0; i < storageItem.stacks; i++) {
            burstItems.push({
              item: fullItem,
              fromPosition: { x: tileCenterX, y: tileCenterY },
            });
          }
        }
      });

      // Start burst animation
      addHarvestAnimation(burstItems, { x: playerCenterX, y: playerCenterY });
    }

    // Add items from storage to inventory
    const itemBatch = gridTile.device.storage.map((item) => ({
      name: item.name,
      stacks: item.stacks,
    }));
    dispatch(addItemBatch(itemBatch));
    recordGardenHarvest(itemBatch);

    // Play collect SFX
    playSfx('Collect');

    // Clear device storage
    const updatedGrid = (herbField.cropGrid || []).map((tile) => {
      if (tile.x === x && tile.y === y && tile.device) {
        return {
          ...tile,
          device: {
            ...tile.device,
            storage: [],
          },
        };
      }
      return tile;
    });
    dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: updatedGrid } }));
  };

  const handleIndividualHarvest = (col: number, row: number) => {
    const gridTile = herbField.cropGrid?.find((t) => t.x === col && t.y === row);
    if (!gridTile?.crop) return;

    if (!getReadyCropHarvest(gridTile)) return;

    const gridContainer = gridContainerRef.current;
    const playerComponent = playerComponentRef.current;
    if (!gridContainer || !playerComponent) return;

    const maxDimension = Math.max(GRID_COLS, GRID_ROWS);
    const totalGapSize = 8 * (maxDimension - 1);
    const tileSize = (gridSize - totalGapSize) / maxDimension;

    // Use shared harvest logic
    const harvestResult = processCropHarvest(gridTile, gridContainer, tileSize);
    if (!harvestResult) return;

    const playerRect = playerComponent.getBoundingClientRect();
    const playerCenterX = playerRect.left + 100;
    const playerCenterY = playerRect.top + 100;

    const allHarvestedItems = [...harvestResult.items];
    const harvestBatches = [harvestResult.batch];

    // Check for True Etherite trophy (single Etherite Essence at 4x yield)
    const hasEtheriteTrophy =
      inventory.items.some((item) => item.name === trueEtherite.name) ||
      inventory.storage.some((item) => item.name === trueEtherite.name);

    if (
      !hasEtheriteTrophy &&
      harvestResult.cropName === etheriteEssence.name &&
      harvestResult.yieldMultiplier >= 4
    ) {
      // Use the same position as the crop items for the burst effect
      const cropPosition = harvestResult.items[0]?.fromPosition || {
        x: playerCenterX,
        y: playerCenterY - 100,
      };
      allHarvestedItems.push({
        item: trueEtherite,
        fromPosition: cropPosition,
      });
      harvestBatches.push({ name: trueEtherite.name, stacks: 1 });
    }

    // Start harvest animation
    addHarvestAnimation(allHarvestedItems, { x: playerCenterX, y: playerCenterY });

    // Add items to inventory
    dispatch(addItemBatch(harvestBatches));
    recordGardenHarvest([harvestResult.batch]);
    addMetric('gardenCropsHarvested/' + harvestResult.cropName);
    maxMetric('bestSingleCropYield/' + harvestResult.cropName, harvestResult.batch.stacks);

    // Play harvest SFX
    playSfx('Collect');

    // Reset crop growth days to 0 (replant it)
    const updatedGrid = (herbField.cropGrid || []).map((tile) => {
      if (tile.x === col && tile.y === row && tile.crop) {
        return {
          ...tile,
          crop: {
            ...tile.crop,
            growthDays: 0,
          },
        };
      }
      return tile;
    });
    dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: updatedGrid } }));
  };

  const handleHarvest = async () => {
    const cropGrid = herbField.cropGrid || [];
    const { readyCrops: readyCropHarvests, batches: harvestBatches } =
      getHerbFieldHarvest(cropGrid);
    const readyCrops = readyCropHarvests.map(({ tile }) => tile);

    // Check if there are any devices with storage
    const devicesWithStorage = cropGrid.filter(
      (tile) => tile.device && tile.device.storage && tile.device.storage.length > 0,
    );

    // If nothing to harvest, return early
    if (readyCrops.length === 0 && devicesWithStorage.length === 0) {
      return;
    }

    // Batch harvest all crops at once with visual effects
    const gridContainer = gridContainerRef.current;
    const playerComponent = playerComponentRef.current;

    if (!gridContainer || !playerComponent) return;

    const gridRect = gridContainer.getBoundingClientRect();
    const playerRect = playerComponent.getBoundingClientRect();

    const maxDimension = Math.max(GRID_COLS, GRID_ROWS);
    const totalGapSize = 8 * (maxDimension - 1);
    const tileSize = (gridSize - totalGapSize) / maxDimension;

    // Player component circle center
    const playerCenterX = playerRect.left + 100;
    const playerCenterY = playerRect.top + 100;

    // Collect all items from all crops with their individual positions
    const allHarvestedItems: Array<{ item: Item; fromPosition: { x: number; y: number } }> = [];

    // Track for trophy achievements
    let pearlRoseCount = 0;
    let maxEtheriteEssenceYieldMultiplier = 0;

    // Use shared harvest logic for each crop
    readyCropHarvests.forEach(({ tile }) => {
      const harvestResult = processCropHarvest(tile, gridContainer, tileSize);
      if (!harvestResult) return;

      // Track for achievements - count actual pearl roses harvested, not tiles,
      // so yield-boosting devices contribute to the True Aurum threshold
      if (harvestResult.cropName === pearlRose.name) {
        pearlRoseCount += harvestResult.batch.stacks;
      }
      // Track Etherite Essence yield multiplier specifically
      if (harvestResult.cropName === etheriteEssence.name) {
        if (harvestResult.yieldMultiplier > maxEtheriteEssenceYieldMultiplier) {
          maxEtheriteEssenceYieldMultiplier = harvestResult.yieldMultiplier;
        }
      }

      // Add items to animation
      allHarvestedItems.push(...harvestResult.items);
    });

    // Collect items from harvester device storage
    cropGrid.forEach((gridTile) => {
      if (gridTile.device && gridTile.device.storage && gridTile.device.storage.length > 0) {
        // Calculate device position
        const left = (gridTile.x - gridBounds.minX) * (tileSize + 8);
        const top = (gridTile.y - gridBounds.minY) * (tileSize + 8);
        const tileCenterX = gridRect.left + left + tileSize / 2;
        const tileCenterY = gridRect.top + top + tileSize / 2;

        gridTile.device.storage.forEach((storageItem) => {
          const fullItem = getFullItem({ name: storageItem.name });
          if (fullItem) {
            for (let i = 0; i < storageItem.stacks; i++) {
              allHarvestedItems.push({
                item: fullItem,
                fromPosition: { x: tileCenterX, y: tileCenterY },
              });
            }
          }
        });
      }
    });

    // Check for trophy achievements BEFORE animation
    const hasAurumTrophy =
      inventory.items.some((item) => item.name === trueAurum.name) ||
      inventory.storage.some((item) => item.name === trueAurum.name);
    const hasEtheriteTrophy =
      inventory.items.some((item) => item.name === trueEtherite.name) ||
      inventory.storage.some((item) => item.name === trueEtherite.name);

    // Calculate center position of all harvested crops for trophy spawn
    let avgX = 0;
    let avgY = 0;
    if (allHarvestedItems.length > 0) {
      allHarvestedItems.forEach((item) => {
        avgX += item.fromPosition.x;
        avgY += item.fromPosition.y;
      });
      avgX /= allHarvestedItems.length;
      avgY /= allHarvestedItems.length;
    } else {
      avgX = playerCenterX;
      avgY = playerCenterY - 100;
    }

    // True Aurum: Harvest 16 Pearl Roses at the same time
    if (!hasAurumTrophy && pearlRoseCount >= 16) {
      allHarvestedItems.push({
        item: trueAurum,
        fromPosition: { x: avgX, y: avgY },
      });
      harvestBatches.push({ name: trueAurum.name, stacks: 1 });
    }

    // True Etherite: Harvest a crop with 4x yield multiplier
    if (!hasEtheriteTrophy && maxEtheriteEssenceYieldMultiplier >= 4) {
      allHarvestedItems.push({
        item: trueEtherite,
        fromPosition: { x: avgX, y: avgY },
      });
      harvestBatches.push({ name: trueEtherite.name, stacks: 1 });
    }

    // Trigger burst animation with items from their individual crop positions
    addHarvestAnimation(allHarvestedItems, { x: playerCenterX, y: playerCenterY });

    // Add all items to inventory (including trophies)
    dispatch(addItemBatch(harvestBatches));
    recordGardenHarvest(
      harvestBatches.filter((item) => item.name !== trueAurum.name && item.name !== trueEtherite.name),
    );
    for (const { cropData, totalYield } of readyCropHarvests) {
      addMetric('gardenCropsHarvested/' + cropData.item);
      maxMetric('bestSingleCropYield/' + cropData.item, totalYield);
    }

    // Play harvest SFX (only if there were items to harvest)
    if (allHarvestedItems.length > 0) {
      playSfx('Collect');
    }

    // Reset all crop growth days to 0 and clear harvester storage
    const updatedGrid = (herbField.cropGrid || []).map((tile) => {
      const isReadyCrop = readyCrops.find((rc) => rc.x === tile.x && rc.y === tile.y);
      const hasStorage = tile.device && tile.device.storage && tile.device.storage.length > 0;

      if (isReadyCrop && tile.crop) {
        return {
          ...tile,
          crop: {
            ...tile.crop,
            growthDays: 0,
          },
          device: hasStorage
            ? {
                ...tile.device!,
                storage: [],
              }
            : tile.device,
        };
      } else if (hasStorage) {
        // Just clear storage without affecting crop
        return {
          ...tile,
          device: {
            ...tile.device!,
            storage: [],
          },
        };
      }
      return tile;
    });
    dispatch(updateHerbField({ location: currentLocation, data: { cropGrid: updatedGrid } }));
  };

  // getHarvestInfo runs simulateHerbField, so only recompute it when the field
  // or inventory actually changes rather than on every render (hover, lift...).
  const { currentHarvest, futureHarvest, nextHarvestDaysRemaining } = useMemo(
    () => getHarvestInfo(),
    // getHarvestInfo closes over herbField + inventory.

    [herbField.cropGrid, inventory.items, inventory.storage],
  );

  // Stable handler identities so the memoized grid tiles and sidebar are not
  // re-rendered just because this screen re-rendered (e.g. on hover state).
  const stableTileClick = useStableCallback(handleTileClick);
  const stableQuickRemove = useStableCallback(quickRemoveClick);
  const stableRemoveCrop = useStableCallback(handleRemoveCrop);
  const stableDeviceClick = useStableCallback(handleDeviceClick);
  const stableIndividualHarvest = useStableCallback(handleIndividualHarvest);
  const stableCancelLift = useStableCallback(handleCancelLift);
  const stableHarvest = useStableCallback(handleHarvest);
  const stableItemClick = useStableCallback(handleItemClick);

  const plantFlow = () =>
    month.monthEnd
      ? undefined
      : gardenFlow({
          location: currentLocation,
          grid: herbField.cropGrid ?? [],
          crops: realms
            .filter((_, index) => index <= playerRealmIndex)
            .flatMap((realm) =>
              crops[realm]
                .filter((crop) => !crop.condition || evalExp(crop.condition, flags))
                .map((crop) => ({
                  id: `${realm}:${crop.item}`,
                  reference: { realm, itemName: crop.item },
                  growthDays: crop.growthDays,
                  yield: crop.yield,
                })),
            ),
          devices: availableDevices,
          busy: !!liftedItem || isUpgradeDialogOpen,
          commit: (cropGrid, returned, consumed) => {
            returned.forEach((item) => dispatch(addItem({ ...item, stacks: 1 })));
            consumed.forEach((item) => dispatch(removeItem({ ...item, stacks: 1 })));
            dispatch(updateHerbField({ location: currentLocation, data: { cropGrid } }));
            playSfx('Plant');
          },
        });

  return (
    <Box
      role="main"
      aria-label={t('Herb Garden Interface')}
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={location.image} screenEffect={location.screenEffect} />
      <GameDialog
        id={tutorialContexts.herbGarden}
        onClose={() => dispatch(navigate('location'))}
        closeSfx="BuildingLeave"
        aria-label={t('Herb Field Management')}
        title={t('{locationName} Herb Field', {
          locationName: location.displayName ?? location.name,
        })}
        removePad
        width="lg"
        height="90vh"
      >
        <GameFlowBinding flow={plantFlow} />
        <Box
          role="application"
          ref={controllerRef}
          aria-label={
            mode === 'harvest' ? t('Herb Garden - Harvest Mode') : t('Herb Garden - Plant Mode')
          }
          onClick={(e) => {
            // If we have a lifted item and didn't click on a grid tile, cancel
            const target = e.target as HTMLElement;
            const isGridTile = target.closest('[data-grid-tile="true"]');
            const isSidebarItem = target.closest('[data-sidebar-item="true"]');

            if (liftedItem && !isGridTile && !isSidebarItem) {
              handleCancelLift();
            }
          }}
          onMouseDown={(e) => {
            if (liftedItem && e.button === 2) {
              handleCancelLift();
            }
          }}
          sx={{
            display: 'flex',
            height: '100%',
            width: '100%',
            gap: '16px',
            padding: '16px',
            position: 'relative',
          }}
        >
          <TutorialWrapper elementId={expandGardenButton}>
            <GameButton
              data-herb-garden-action="expand"
              onClick={() => {
                setIsUpgradeDialogOpen(true);
                dispatch(advanceTutorial(expandGardenButton));
              }}
              sx={{
                position: 'absolute',
                bottom: 16,
                right: 16,
                zIndex: 10,
              }}
            >
              {t('Expand Garden')}
            </GameButton>
          </TutorialWrapper>

          <HerbGardenSidebar
            mode={mode}
            currentHarvest={currentHarvest}
            futureHarvest={futureHarvest}
            nextHarvestDaysRemaining={nextHarvestDaysRemaining}
            onHarvest={stableHarvest}
            selectedRealmFilter={selectedRealmFilter}
            onRealmFilterChange={setSelectedRealmFilter}
            availableRealms={availableRealms}
            availableCrops={availableCrops}
            availableDevices={availableDevices}
            isLifting={!!liftedItem}
            onItemClick={stableItemClick}
            onModeChange={setMode}
            onLayoutSwitch={mode === 'plant' ? stableHarvest : undefined}
            player={player}
            inventory={inventory}
            herbField={herbFieldState}
            currentLocation={currentLocation}
            playSfx={playSfx}
          />

          <HerbGardenGrid
            mode={mode}
            herbField={herbField}
            gridSize={gridSize}
            gridBounds={gridBounds}
            GRID_COLS={GRID_COLS}
            GRID_ROWS={GRID_ROWS}
            gridContainerRef={gridContainerRef}
            isTileUnlocked={isTileUnlocked}
            liftedFromGrid={liftedFromGrid}
            hoveredTile={hoveredTile}
            hoveredDevice={hoveredDevice}
            isLifting={!!liftedItem}
            isLiftingDevice={isLiftingDevice}
            onTileClick={stableTileClick}
            quickRemoveClick={stableQuickRemove}
            onRemoveCrop={stableRemoveCrop}
            onDeviceClick={stableDeviceClick}
            setHoveredTile={setHoveredTile}
            setHoveredDevice={setHoveredDevice}
            onHarvest={stableIndividualHarvest}
            onCancelLift={stableCancelLift}
          />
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
          ref={playerComponentRef}
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>

      <HarvestBurst animations={harvestAnimations} onComplete={handleAnimationComplete} />
      {month.monthEnd && <MonthEndDialog />}
      <HerbGardenUpgradeDialog
        isOpen={isUpgradeDialogOpen}
        onClose={() => setIsUpgradeDialogOpen(false)}
        currentLocation={currentLocation}
        currentGridSize={gridBounds.maxX - gridBounds.minX + 1}
      />

      {/* Lifted item cursor follower (isolated so pointer moves don't re-render the garden) */}
      <LiftedItemCursor liftedItem={liftedItem} initialPosition={liftStartPosRef.current} />
    </Box>
  );
};
