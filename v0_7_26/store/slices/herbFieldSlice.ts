import { Action, PayloadAction, ThunkAction, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '..';
import { HerbFieldState, LocationHerbFieldState } from '../../types/reduxState';
import { getFullItem } from '../../util/getFullItem';
import { DeviceItem } from '../../types/item';
import { getCropByRef } from '../../util/getCropByRef';
import { simulateHerbField } from '../../util/simulateHerbField';

const initialLocationState: LocationHerbFieldState = {};

const initialState: HerbFieldState = {
  locations: {},
};

// Helper to get device item from ItemDesc
const getDeviceItem = (itemDesc: { name: string }): DeviceItem | null => {
  const item = getFullItem(itemDesc);
  if (item && item.kind === 'device') {
    return item as DeviceItem;
  }
  return null;
};

// Helper function to get adjacent tiles (all 8 directions)
const getAdjacentTiles8 = (x: number, y: number, cropGrid: LocationHerbFieldState['cropGrid']) => {
  if (!cropGrid) return [];

  const adjacentPositions = [
    { x: x - 1, y }, // left
    { x: x + 1, y }, // right
    { x, y: y - 1 }, // top
    { x, y: y + 1 }, // bottom
    { x: x - 1, y: y - 1 }, // top-left
    { x: x + 1, y: y - 1 }, // top-right
    { x: x - 1, y: y + 1 }, // bottom-left
    { x: x + 1, y: y + 1 }, // bottom-right
  ];

  return adjacentPositions
    .map((pos) => cropGrid.find((t) => t.x === pos.x && t.y === pos.y))
    .filter((tile) => tile !== undefined);
};

// Helper function to get orthogonal adjacent tiles (4 directions: up, down, left, right)
const getAdjacentTiles4 = (x: number, y: number, cropGrid: LocationHerbFieldState['cropGrid']) => {
  if (!cropGrid) return [];

  const adjacentPositions = [
    { x: x - 1, y }, // left
    { x: x + 1, y }, // right
    { x, y: y - 1 }, // top
    { x, y: y + 1 }, // bottom
  ];

  return adjacentPositions
    .map((pos) => cropGrid.find((t) => t.x === pos.x && t.y === pos.y))
    .filter((tile) => tile !== undefined);
};

// Helper function to check if a tile has a device that provides a specific soil condition
const hasDeviceProvidingSoil = (
  x: number,
  y: number,
  soilCondition: string,
  cropGrid: LocationHerbFieldState['cropGrid'],
): boolean => {
  const adjacentTiles = getAdjacentTiles8(x, y, cropGrid);
  return adjacentTiles.some((tile) => {
    if (!tile || !tile.device) return false;

    // Get device item
    const deviceItem = getDeviceItem(tile.device.item);
    if (!deviceItem) return false;

    // Check if any device effect provides universal soil
    return deviceItem.deviceEffects.some((effect) => {
      if (effect.type === 'universalSoil') {
        return effect.soilConditions?.includes(soilCondition) ?? false;
      }
      return false;
    });
  });
};

// Helper function to validate all crops in a grid using source-based propagation
// This approach starts from sources (crops with no dependencies or satisfied by devices)
// and propagates validity outward, preventing infinite loops naturally
const validateAllCropsInGrid = (
  cropGrid: LocationHerbFieldState['cropGrid'],
): Map<string, boolean> => {
  const validationMap = new Map<string, boolean>();
  if (!cropGrid) return validationMap;

  // First pass: Mark all crops as invalid initially
  cropGrid.forEach((cell) => {
    if (cell.crop) {
      validationMap.set(`${cell.x},${cell.y}`, false);
    }
  });

  // Second pass: Identify and mark all sources as valid
  // Sources are crops with no cost requirement OR crops satisfied by adjacent devices
  cropGrid.forEach((cell) => {
    if (!cell.crop) return;

    const cropData = getCropByRef(cell.crop.cropRef);
    if (!cropData) return;

    const key = `${cell.x},${cell.y}`;

    // No cost requirement = always valid
    if (!cropData.cost) {
      validationMap.set(key, true);
      return;
    }

    // Check if a device provides the needed soil condition
    if (hasDeviceProvidingSoil(cell.x, cell.y, cropData.cost, cropGrid)) {
      validationMap.set(key, true);
    }
  });

  // Third pass: Propagate validity outward until convergence
  // Keep iterating until no new crops become valid
  let changesOccurred = true;
  let iterations = 0;
  const maxIterations = 1000; // Safety limit to prevent infinite loops

  while (changesOccurred && iterations < maxIterations) {
    changesOccurred = false;
    iterations++;

    cropGrid.forEach((cell) => {
      if (!cell.crop) return;

      const key = `${cell.x},${cell.y}`;

      // Skip if already valid
      if (validationMap.get(key)) return;

      const cropData = getCropByRef(cell.crop.cropRef);
      if (!cropData || !cropData.cost) return;

      // Check if any adjacent valid crop (4 orthogonal directions) produces what this crop needs
      const adjacentTiles = getAdjacentTiles4(cell.x, cell.y, cropGrid);
      const hasValidSource = adjacentTiles.some((tile) => {
        if (!tile || !tile.crop) return false;

        const tileKey = `${tile.x},${tile.y}`;

        // Check if adjacent crop is valid
        if (!validationMap.get(tileKey)) return false;

        // Check if adjacent crop produces what we need
        const adjacentCrop = getCropByRef(tile.crop.cropRef);
        if (!adjacentCrop) return false;

        return adjacentCrop.change === cropData.cost;
      });

      if (hasValidSource) {
        validationMap.set(key, true);
        changesOccurred = true;
      }
    });
  }

  return validationMap;
};

const herbFieldSlice = createSlice({
  name: 'herbField',
  initialState,
  reducers: {
    updateFullHerbField: {
      reducer: (_state, action: PayloadAction<HerbFieldState>) => action.payload,
      prepare: (payload: HerbFieldState, herbsGrown?: [string, number][]) => ({
        payload,
        meta: { herbsGrown },
      }),
    },
    updateHerbField: (
      state,
      payload: PayloadAction<{ location: string; data: LocationHerbFieldState }>,
    ) => {
      const { location, data } = payload.payload;
      if (!state.locations[location]) {
        state.locations[location] = { ...initialLocationState };
      }

      // Recalculate validity and device bonuses for all crops when the grid is updated
      let updatedGrid = data.cropGrid;
      if (updatedGrid) {
        // Validate all crops in the grid using source-based propagation
        // This validates the entire grid in one pass, preventing any infinite loops
        const validationMap = validateAllCropsInGrid(updatedGrid);

        updatedGrid = updatedGrid.map((cell) => {
          if (!cell.crop) {
            return cell;
          }

          // Look up the crop data
          const cropData = getCropByRef(cell.crop.cropRef);
          if (!cropData) {
            // Invalid crop reference, mark as invalid
            return {
              ...cell,
              crop: {
                ...cell.crop,
                isValid: false,
                growthBoost: 0,
                yieldBoost: 0,
              },
            };
          }

          // Get validity from the validation map
          const key = `${cell.x},${cell.y}`;
          const isValid = validationMap.get(key) ?? false;

          // Calculate device bonuses from adjacent tiles (all 8 directions)
          let growthBoost = 0;
          let yieldBoost = 0;
          const adjacentTiles = getAdjacentTiles8(cell.x, cell.y, updatedGrid);
          adjacentTiles.forEach((tile) => {
            if (tile && tile.device) {
              const deviceItem = getDeviceItem(tile.device.item);
              if (deviceItem) {
                deviceItem.deviceEffects.forEach((effect) => {
                  if (effect.type === 'growthBoost' && effect.boostAmount) {
                    growthBoost += effect.boostAmount;
                  } else if (effect.type === 'yieldBoost' && effect.boostAmount) {
                    yieldBoost += effect.boostAmount;
                  }
                });
              }
            }
          });

          return {
            ...cell,
            crop: {
              ...cell.crop,
              isValid,
              growthBoost,
              yieldBoost,
            },
          };
        });
      }

      state.locations[location] = {
        ...state.locations[location],
        cropGrid: updatedGrid,
        upgradeLevel:
          data.upgradeLevel !== undefined
            ? data.upgradeLevel
            : state.locations[location].upgradeLevel,
      };
    },
    setHerbFieldFormation: (
      state,
      payload: PayloadAction<{ location: string; formation: string | undefined }>,
    ) => {
      const { location, formation } = payload.payload;
      if (!state.locations[location]) {
        state.locations[location] = { ...initialLocationState };
      }

      state.locations[location].formation = formation;
    },
    initializeLocation: (state, payload: PayloadAction<string>) => {
      const location = payload.payload;
      if (!state.locations[location]) {
        state.locations[location] = { ...initialLocationState };
      }
    },
    setGardenLayoutForLocation: (
      state,
      payload: PayloadAction<{ location: string; layoutId: string | undefined }>,
    ) => {
      const { location, layoutId } = payload.payload;
      if (!state.locations[location]) {
        state.locations[location] = { ...initialLocationState };
      }
      state.locations[location] = {
        ...state.locations[location],
        currentGardenLayoutId: layoutId,
      };
    },
  },
});

export const {
  updateHerbField,
  updateFullHerbField,
  setHerbFieldFormation,
  initializeLocation,
  setGardenLayoutForLocation,
} = herbFieldSlice.actions;

export const advanceHerbFieldDays = (
  days: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();
    const herbState = { ...fullState.herbField };
    herbState.locations = { ...herbState.locations };

    const matured = new Map<string, number>();
    const countMatureCrop = (name: string) => matured.set(name, (matured.get(name) ?? 0) + 1);

    // Process each location independently
    Object.entries(herbState.locations).forEach(([location, locationState]) => {
      const state = { ...locationState };

      if (state.cropGrid) {
        state.cropGrid = simulateHerbField(state.cropGrid, days, countMatureCrop);
      }

      herbState.locations[location] = state;
    });

    dispatch(updateFullHerbField(herbState, matured.size ? [...matured] : undefined));
  };
};

// Helper function to get the herb field for a location, creating it if it doesn't exist
export const getLocationHerbField = (
  state: HerbFieldState,
  location: string,
): LocationHerbFieldState => {
  if (!state.locations[location]) {
    return initialLocationState;
  }
  return state.locations[location];
};

export default herbFieldSlice.reducer;
