import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { cssVariableStyle } from '../../util/inlineStyles';
import {
  Box,
  Typography,
  Select,
  MenuItem,
  Avatar,
  Tab,
  IconButton,
  Dialog,
  TextField,
  Chip,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Realm, realmToName, realms, StoredGardenLayout, rarities } from '../../types';
import { Crop } from '../../types/herbField';
import { Item, DeviceItem, ItemDesc, itemKinds, itemKindPluralToName } from '../../types/item';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { CropTooltip } from '../../components/tooltip/CropTooltip';
import { DeviceTooltip } from '../../components/tooltip/DeviceTooltip';
import { soilConditionMap, soilConditions } from '../../data/crops/soilConditions';
import { getFullItem } from '../../util/getFullItem';
import { gardenDevicesMatch } from '../../util/itemMatching';
import type { AppDispatch, RootState } from '../../store';
import { useState, useMemo, useEffect } from 'react';
import React from 'react';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import {
  cropsTab,
  devicesTab,
  realmFilter,
  cropListGrid,
  deviceListGrid,
  plantButton,
} from '../../data/tutorial/tutorialIds';
import { crops } from '../../data/crops/crops';

import panelHeader from '../../assets/screens/herbField/panelHeader.png';
import { GameButton } from '../../components/mui/GameButton';
import { Divider, useTheme } from '@mui/material';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import GestureGroupedVirtuoso from '../../components/mui/GestureGroupedVirtuoso';
import {
  AddOutlined,
  AutorenewOutlined,
  DeleteOutlined,
  Done,
  EditOutlined,
  FileDownloadOutlined,
  FileUploadOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
  Search,
} from '@mui/icons-material';
import { PopoverButton } from '../../components/mui/PopoverButton';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { generateGardenLayoutName } from '../../util/generateLoadoutName';
import uuid from 'v4-uuid';
import {
  addNewGardenLayout,
  changeGardenLayout,
  deleteGardenLayout,
  reorderGardenLayout,
  updateCurrentGardenLayout,
} from '../../store/slices/playerSlice';
import { GameDialog } from '../../components/game/GameDialog';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { updateHerbField, setGardenLayoutForLocation } from '../../store/slices/herbFieldSlice';
import { addItem, removeItem } from '../../store/slices/inventorySlice';
import { createCropRef } from '../../util/getCropByRef';
import { compareItem } from '../../util/groupItems';
import { t } from '../../util/translation';

interface PlantModePanelProps {
  selectedRealmFilter: Realm | 'all';
  onRealmFilterChange: (realm: Realm | 'all') => void;
  availableRealms: Realm[];
  availableCrops: Crop[];
  availableDevices: Item[]; // Device items
  isLifting: boolean;
  onItemClick: (item: Crop | Item, e?: React.MouseEvent) => void;
  onSwitchToHarvest: () => void;
  onLayoutSwitch?: () => void; // Called before switching layouts
  player: RootState['player'];
  inventory: RootState['inventory'];
  herbField: RootState['herbField'];
  currentLocation: string;
}

interface CropWithRealm extends Crop {
  realm: Realm;
}

export const PlantModePanel: React.FC<PlantModePanelProps> = ({
  selectedRealmFilter,
  onRealmFilterChange,
  availableRealms,
  availableCrops,
  availableDevices,
  isLifting,
  onItemClick,
  onSwitchToHarvest,
  onLayoutSwitch,
  player,
  inventory,
  herbField: _herbField,
  currentLocation,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const [selectedTab, setSelectedTab] = useState<'crops' | 'devices'>('crops');
  const [editName, setEditName] = useState<boolean>(false);
  const [currentName, setCurrentName] = useState<string>('');
  const [deletePrompt, setDeletePrompt] = useState<StoredGardenLayout | undefined>(undefined);
  const [importError, setImportError] = useState<string | undefined>(undefined);
  const [filterByCost, setFilterByCost] = useState<string>('all');
  const [filterByChange, setFilterByChange] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');

  // Use useSelector directly to ensure we get updates from Redux
  const herbFieldFromRedux = useSelector((state: RootState) => state.herbField);
  const locationHerbField = herbFieldFromRedux.locations[currentLocation];

  // Resolve the currently selected layout for this specific garden location
  const currentLocationLayout = useMemo(() => {
    const layoutId = locationHerbField?.currentGardenLayoutId;
    if (!layoutId) return undefined;
    return player.player.storedGardenLayouts?.find((e) => e.id === layoutId);
  }, [locationHerbField?.currentGardenLayoutId, player.player.storedGardenLayouts]);

  // Auto-save the current garden state to the current layout when it changes
  useEffect(() => {
    if (!currentLocationLayout || !locationHerbField?.cropGrid) return;

    const currentLayout = locationHerbField.cropGrid
      .filter((tile) => tile.crop || tile.device)
      .map((tile) => ({
        x: tile.x,
        y: tile.y,
        cropItemName: tile.crop?.cropRef.itemName,
        cropRealm: tile.crop?.cropRef.realm,
        device: tile.device?.item,
      }));

    // Update the current layout with the current garden state
    const updatedLayout: StoredGardenLayout = {
      ...currentLocationLayout,
      layout: currentLayout,
    };

    // Only update if the layout actually changed
    const currentLayoutStr = JSON.stringify(currentLocationLayout.layout);
    const newLayoutStr = JSON.stringify(currentLayout);
    if (currentLayoutStr !== newLayoutStr) {
      dispatch(updateCurrentGardenLayout(updatedLayout));
    }
  }, [locationHerbField?.cropGrid, currentLocationLayout, dispatch]);

  const gardenLayoutName = useMemo(() => {
    const shouldAutoName =
      !currentLocationLayout ||
      currentLocationLayout.autoName === true ||
      !currentLocationLayout.name;

    if (shouldAutoName) {
      // Generate name from current garden state, not saved layout
      if (!locationHerbField?.cropGrid) return t('Empty Garden');

      const layoutData = locationHerbField.cropGrid
        .filter((tile) => tile.crop || tile.device)
        .map((tile) => ({
          x: tile.x,
          y: tile.y,
          cropItemName: tile.crop?.cropRef?.itemName,
          cropRealm: tile.crop?.cropRef?.realm,
          device: tile.device?.item,
        }));

      return generateGardenLayoutName(layoutData);
    }
    return currentLocationLayout.name;
  }, [locationHerbField, currentLocationLayout]);

  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const totalGardenLayouts = player.player.storedGardenLayouts?.length ?? 0;

  // How many of each crop are planted in the current garden, keyed by realm + item
  // name so crops that share a name across realms are counted separately.
  const plantedCropCounts = useMemo(() => {
    const counts = new Map<string, number>();
    locationHerbField?.cropGrid?.forEach((tile) => {
      const cropRef = tile.crop?.cropRef;
      if (!cropRef) return;
      const key = `${cropRef.realm}|${cropRef.itemName}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return counts;
  }, [locationHerbField?.cropGrid]);

  // Group crops by realm into rows of 2
  const groupedCrops = useMemo(() => {
    const groupsMap = new Map<Realm, CropWithRealm[]>();

    // Determine which realms to include based on filter
    const realmsToInclude = selectedRealmFilter === 'all' ? availableRealms : [selectedRealmFilter];

    // Group crops by their realm
    realmsToInclude.forEach((realm) => {
      const realmCrops = crops[realm]
        .filter((crop) => {
          // Check if crop is in availableCrops
          if (!availableCrops.some((ac) => ac.item === crop.item)) {
            return false;
          }

          // Apply soil condition filters
          if (filterByCost !== 'all') {
            if (!crop.cost || crop.cost !== filterByCost) {
              return false;
            }
          }

          if (filterByChange !== 'all') {
            if (!crop.change || crop.change !== filterByChange) {
              return false;
            }
          }

          // Apply text search filter
          if (searchText) {
            const searchLower = searchText.toLowerCase();
            if (!t(crop.item).toLowerCase().includes(searchLower)) {
              return false;
            }
          }

          return true;
        })
        .map((crop) => ({ ...crop, realm }));

      if (realmCrops.length > 0) {
        groupsMap.set(realm, realmCrops);
      }
    });

    const groups: { realm: Realm; count: number }[] = [];
    const rows: CropWithRealm[][] = [];

    // Build arrays in realm order, chunking into rows of 2
    realmsToInclude.forEach((realm) => {
      const realmCrops = groupsMap.get(realm);
      if (realmCrops && realmCrops.length > 0) {
        const realmRows: CropWithRealm[][] = [];
        for (let i = 0; i < realmCrops.length; i += 2) {
          realmRows.push(realmCrops.slice(i, i + 2));
        }
        groups.push({ realm, count: realmRows.length });
        rows.push(...realmRows);
      }
    });

    return { groups, rows };
  }, [
    availableCrops,
    selectedRealmFilter,
    availableRealms,
    filterByCost,
    filterByChange,
    searchText,
  ]);

  // Group devices by realm into rows of 2
  const groupedDevices = useMemo(() => {
    const groupsMap = new Map<Realm, Item[]>();

    availableDevices.forEach((device) => {
      const deviceRealm = device.realm as Realm;
      if (!groupsMap.has(deviceRealm)) {
        groupsMap.set(deviceRealm, []);
      }
      groupsMap.get(deviceRealm)!.push(device);
    });

    const groups: { realm: Realm; count: number }[] = [];
    const rows: Item[][] = [];

    // Walk every realm the player owns devices for, regardless of the player's
    // own realm - devices the player has in their inventory must always be
    // placeable, even when their realm is below the device's realm.
    [...realms].reverse().forEach((realm) => {
      const realmDevices = groupsMap.get(realm);
      if (realmDevices && realmDevices.length > 0) {
        realmDevices.sort(
          (a, b) =>
            itemKinds.indexOf(a.kind) - itemKinds.indexOf(b.kind) ||
            rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) ||
            compareItem(a, b),
        );
        const realmRows: Item[][] = [];
        for (let i = 0; i < realmDevices.length; i += 2) {
          realmRows.push(realmDevices.slice(i, i + 2));
        }
        groups.push({ realm, count: realmRows.length });
        rows.push(...realmRows);
      }
    });

    return { groups, rows };
  }, [availableDevices, player.player.realm]);

  const updateName = () => {
    setEditName(false);

    if (currentName !== (currentLocationLayout?.name ?? '')) {
      playSfx('Select');

      const newLayout: StoredGardenLayout = {
        ...(currentLocationLayout ?? {
          name: '',
          id: uuid(),
          autoName: true,
          layout: (locationHerbField?.cropGrid ?? [])
            .filter((tile) => tile.crop || tile.device)
            .map((tile) => ({
              x: tile.x,
              y: tile.y,
              cropItemName: tile.crop?.cropRef.itemName,
              cropRealm: tile.crop?.cropRef.realm,
              device: tile.device?.item,
            })),
        }),
      };

      if (currentName) {
        newLayout.name = currentName;
        newLayout.autoName = false;
      } else {
        newLayout.autoName = true;
      }

      dispatch(updateCurrentGardenLayout(newLayout));
      if (!currentLocationLayout) {
        dispatch(
          setGardenLayoutForLocation({
            location: currentLocation,
            layoutId: newLayout.id,
          }),
        );
      }
    }
  };

  const handleApplyLayout = (layout: StoredGardenLayout) => {
    if (!locationHerbField?.cropGrid) return;

    // Step 1: Extract all devices from the current garden into an array
    const oldDevices: ItemDesc[] = [];
    locationHerbField.cropGrid.forEach((tile) => {
      if (tile.device) {
        oldDevices.push(tile.device.item);
      }
    });

    // Step 2: Create a local copy of inventory to track what we're removing
    const localInventory = inventory.items.map((item) => ({ ...item }));

    // Step 3: Build the new grid by iterating over tiles
    const newGrid = locationHerbField.cropGrid.map((tile) => {
      const layoutTile = layout.layout.find((lt) => lt.x === tile.x && lt.y === tile.y);

      const newTile: typeof tile = {
        x: tile.x,
        y: tile.y,
        crop: undefined,
        device: undefined,
      };

      // Place crop if in layout AND the crop's realm is accessible to the player
      if (
        layoutTile?.cropItemName &&
        layoutTile.cropRealm &&
        availableRealms.includes(layoutTile.cropRealm as Realm)
      ) {
        newTile.crop = {
          cropRef: createCropRef(
            { item: layoutTile.cropItemName } as Crop,
            layoutTile.cropRealm as Realm,
          ),
          growthDays: 0,
          infusionCount: 0,
          isValid: true,
        };
      }

      // Place device if in layout (devices in inventory are already realm-checked)
      if (layoutTile?.device) {
        // Try to find matching device in oldDevices first
        const oldDeviceIndex = oldDevices.findIndex((d) =>
          gardenDevicesMatch(d, layoutTile.device!),
        );

        if (oldDeviceIndex !== -1) {
          // Use device from old garden (splice it out)
          newTile.device = {
            item: oldDevices[oldDeviceIndex],
            daysSinceLastHarvest: 0,
            storage: [],
          };
          oldDevices.splice(oldDeviceIndex, 1);
        } else {
          // Try to get from local inventory copy
          const invItemIndex = localInventory.findIndex(
            (item) => gardenDevicesMatch(item, layoutTile.device!) && item.stacks > 0,
          );

          if (invItemIndex !== -1) {
            newTile.device = {
              item: layoutTile.device,
              daysSinceLastHarvest: 0,
              storage: [],
            };
            // Decrement local inventory and dispatch removal
            localInventory[invItemIndex].stacks--;
            dispatch(removeItem({ ...layoutTile.device, stacks: 1 }));
          }
        }
      }

      return newTile;
    });

    // Step 4: Return any remaining old devices to inventory
    oldDevices.forEach((device) => {
      dispatch(addItem({ ...device, stacks: 1 }));
    });

    // Step 5: Update the herb field and record which layout is applied to this location
    dispatch(
      updateHerbField({
        location: currentLocation,
        data: { cropGrid: newGrid },
      }),
    );
    dispatch(
      setGardenLayoutForLocation({
        location: currentLocation,
        layoutId: layout.id,
      }),
    );
    playSfx('Select');
  };

  const handleCopyLayout = () => {
    const layoutData =
      currentLocationLayout?.layout ??
      (locationHerbField?.cropGrid ?? [])
        .filter((tile) => tile.crop || tile.device)
        .map((tile) => ({
          x: tile.x,
          y: tile.y,
          cropItemName: tile.crop?.cropRef.itemName,
          cropRealm: tile.crop?.cropRef.realm,
          device: tile.device?.item,
        }));

    const name = (gardenLayoutName ?? 'Garden_Layout').replaceAll(' ', '_');
    window.myFS?.writeFile(
      `${name}.json`,
      JSON.stringify({
        gardenLayout: layoutData,
        name: currentLocationLayout?.name ?? '',
        autoName: currentLocationLayout?.autoName ?? !currentLocationLayout?.name,
      }),
    );
    playSfx('Select');
  };

  const handleImportLayout = async () => {
    const json = await window.myFS?.openFile();
    if (!json) return;

    try {
      const parsed = JSON.parse(json) as {
        gardenLayout: StoredGardenLayout['layout'];
        name?: string;
        autoName?: boolean;
      };

      if (!parsed.gardenLayout || !Array.isArray(parsed.gardenLayout)) {
        setImportError(t('Invalid layout data in file'));
        return;
      }

      const name = typeof parsed.name === 'string' ? parsed.name : '';
      const autoName = typeof parsed.autoName === 'boolean' ? parsed.autoName : !name;
      const newLayout: StoredGardenLayout = {
        name,
        id: uuid(),
        autoName,
        layout: parsed.gardenLayout,
      };

      dispatch(addNewGardenLayout(newLayout));
      handleApplyLayout(newLayout);
      playSfx('Select');
    } catch {
      setImportError(t('Failed to read layout from file'));
    }
  };

  return (
    <>
      <Box
        aria-label="Plant mode panel header"
        sx={{
          position: 'relative',
          marginBottom: '8px',
          marginLeft: '-12px',
          marginRight: '-12px',
          marginTop: '-12px',
        }}
      >
        <Box
          sx={{
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            padding: '12px 20px',
          }}
          style={{
            backgroundImage: `url(${panelHeader})`,
            borderBottom: isDarkMode
              ? '2px solid rgba(212, 175, 55, 0.4)'
              : '2px solid rgba(107, 68, 35, 0.5)',
          }}
        >
          <Typography
            sx={{
              color: '#FFD700',
              textAlign: 'center',
              fontSize: '22px',
              fontWeight: 'bold',
              fontFamily: 'fancyFont',
              textShadow: '3px 3px 6px rgba(0,0,0,0.9), 0 0 10px rgba(255, 215, 0, 0.3)',
              letterSpacing: '1px',
            }}
          >
            {t('Plant', undefined, 'verb')}
          </Typography>
        </Box>
      </Box>

      {/* Garden Layout Management */}
      <Box aria-label={t('Garden layout management')} sx={{ px: '12px', pb: '8px', pt: '8px' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Typography
            sx={{
              fontSize: '90%',
              opacity: 0.7,
            }}
          >
            {t('Layout')}:
          </Typography>
          <Typography
            noWrap
            sx={{
              fontSize: '100%',
              fontWeight: 600,
              flexGrow: 1,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {gardenLayoutName}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Edit layout name')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              onClick={() => {
                setEditName(true);
                setCurrentName(currentLocationLayout?.name ?? '');
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.5 }}
            >
              <EditOutlined sx={{ width: '14px', height: '14px' }} />
            </IconButton>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Create new Garden Layout')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              onClick={() => {
                onLayoutSwitch?.();

                const newLayout: StoredGardenLayout = {
                  name: '',
                  id: uuid(),
                  autoName: true,
                  layout: [],
                };
                dispatch(addNewGardenLayout(newLayout));
                handleApplyLayout(newLayout);
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.5 }}
            >
              <AddOutlined sx={{ width: '14px', height: '14px' }} />
            </IconButton>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Export layout to file')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              onClick={handleCopyLayout}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.5 }}
            >
              <FileUploadOutlined sx={{ width: '14px', height: '14px' }} />
            </IconButton>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Import layout from file')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              onClick={() => {
                void handleImportLayout();
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.5 }}
            >
              <FileDownloadOutlined sx={{ width: '14px', height: '14px' }} />
            </IconButton>
          </GameTooltip>

          <PopoverButton
            disabled={
              !player.player.storedGardenLayouts?.length ||
              player.player.storedGardenLayouts.length === 1
            }
            onMouseEnter={() => playSfx('Hover')}
            buttonContent={
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t('Change Garden Layout')}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <AutorenewOutlined sx={{ width: '14px', height: '14px' }} />
              </GameTooltip>
            }
            buttonStyle="icon"
            size="small"
            sx={{ p: 0.5 }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '5px',
              }}
            >
              {player.player.storedGardenLayouts
                ?.map((e, i) => ({ e, i }))
                .map(({ e, i }) => (
                  <Box
                    key={i}
                    style={cssVariableStyle({
                      '--afnm-plantmodepanel-34-0': isDarkMode
                        ? 'rgba(0,0,0,0.1)'
                        : 'rgba(212, 175, 55, 0.05)',
                      '--afnm-plantmodepanel-34-1': isDarkMode
                        ? 'rgba(0,0,0,0.2)'
                        : 'rgba(212, 175, 55, 0.15)',
                    })}
                    sx={{
                      display: 'flex',
                      p: 1,
                      background: 'var(--afnm-plantmodepanel-34-0)',
                      cursor: 'pointer',

                      '&:hover': {
                        background: 'var(--afnm-plantmodepanel-34-1)',
                      },

                      '&:hover .reorderButtons': {
                        opacity: 1,
                      },
                    }}
                  >
                    <Box
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        onLayoutSwitch?.();
                        dispatch(changeGardenLayout(e.id));
                        handleApplyLayout(e);
                        playSfx('ChangeTab');
                      }}
                      onMouseEnter={() => playSfx('Hover')}
                      style={cssVariableStyle({
                        '--afnm-plantmodepanel-35-0': isDarkMode
                          ? 'rgba(255,255,255,0.05)'
                          : 'rgba(212, 175, 55, 0.1)',
                      })}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        flexGrow: 1,
                        cursor: 'pointer',

                        '&:hover': {
                          backgroundColor: 'var(--afnm-plantmodepanel-35-0)',
                        },
                      }}
                    >
                      <Done
                        sx={{
                          alignSelf: 'center',
                          ml: 1,
                          mr: 1,
                        }}
                        style={{
                          opacity: e.id === locationHerbField?.currentGardenLayoutId ? 1 : 0,
                        }}
                      />
                      <Typography sx={{ pointerEvents: 'none', alignSelf: 'center', flexGrow: 1 }}>
                        {e.name || generateGardenLayoutName(e.layout)}
                      </Typography>
                      <Box
                        className="reorderButtons"
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignSelf: 'center',
                          width: '24px',
                          position: 'relative',
                          height: '48px',
                          opacity: 0,
                        }}
                      >
                        <IconButton
                          size="small"
                          disabled={i === 0}
                          onClick={(event) => {
                            event.stopPropagation();
                            dispatch(
                              reorderGardenLayout({
                                id: e.id,
                                direction: 'up',
                              }),
                            );
                            playSfx('ChangeTab');
                          }}
                          onMouseEnter={() => playSfx('Hover')}
                        >
                          <KeyboardArrowUp sx={{ width: '16px', height: '16px' }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          disabled={i === totalGardenLayouts - 1}
                          onClick={(event) => {
                            event.stopPropagation();
                            dispatch(
                              reorderGardenLayout({
                                id: e.id,
                                direction: 'down',
                              }),
                            );
                            playSfx('ChangeTab');
                          }}
                          onMouseEnter={() => playSfx('Hover')}
                        >
                          <KeyboardArrowDown sx={{ width: '16px', height: '16px' }} />
                        </IconButton>
                      </Box>
                      <GameTooltip
                        provider={() => (
                          <GameTooltipBox>
                            <Typography
                              sx={{
                                fontSize: '120%',
                              }}
                            >
                              {t('Delete Layout')}
                            </Typography>
                          </GameTooltipBox>
                        )}
                      >
                        <IconButton
                          size="small"
                          disabled={e.id === locationHerbField?.currentGardenLayoutId}
                          onClick={(event) => {
                            event.stopPropagation();
                            setDeletePrompt(e);
                            playSfx('ChangeTab');
                          }}
                          onMouseEnter={() => playSfx('Hover')}
                          sx={{ mr: 0.5 }}
                        >
                          <DeleteOutlined fontSize="small" />
                        </IconButton>
                      </GameTooltip>
                    </Box>
                  </Box>
                ))}
            </Box>
          </PopoverButton>
        </Box>
      </Box>

      {/* Tabs for Crops and Devices */}
      <Box aria-label={t('Content selection tabs')} sx={{ px: '12px', pb: '8px' }}>
        <ScrollableTabs
          value={selectedTab}
          aria-label={t('Select crops or devices')}
          onChange={(_, newValue) => {
            setSelectedTab(newValue);
            playSfx('ChangeTab');
            // Advance tutorial based on which tab was clicked
            if (newValue === 'crops') {
              dispatch(advanceTutorial(cropsTab));
            } else if (newValue === 'devices') {
              dispatch(advanceTutorial(devicesTab));
            }
          }}
          variant="fullWidth"
          sx={{
            minHeight: '40px',
            '& .MuiTab-root': {
              minHeight: '40px',
              color: 'var(--afnm-plantmodepanel-49-0)',
              fontFamily: 'normalFont',
              fontWeight: 'bold',
              fontSize: '14px',
              '&.Mui-selected': {
                color: 'var(--afnm-plantmodepanel-49-1)',
              },
            },
            '& .MuiTabs-indicator': {
              backgroundColor: 'var(--afnm-plantmodepanel-49-2)',
            },
          }}
          style={cssVariableStyle({
            '--afnm-plantmodepanel-49-0': isDarkMode ? '#D4AF37' : '#8B6914',
            '--afnm-plantmodepanel-49-1': isDarkMode ? '#FFD700' : '#6B4423',
            '--afnm-plantmodepanel-49-2': isDarkMode ? '#FFD700' : '#6B4423',
          })}
        >
          <Tab label={t('Crops')} value="crops" />
          <TutorialWrapper elementId={devicesTab}>
            <Tab
              label={t(itemKindPluralToName['device'])}
              value="devices"
              onClick={() => {
                setSelectedTab('devices');
                dispatch(advanceTutorial(devicesTab));
              }}
            />
          </TutorialWrapper>
        </ScrollableTabs>
      </Box>

      {/* Filters - Only show for crops */}
      {selectedTab === 'crops' && (
        <Box
          aria-label={t('Crop filters')}
          sx={{ px: '12px', pb: '8px', display: 'flex', gap: '8px' }}
        >
          {/* Filter Popover Button */}
          <Box
            sx={{
              mr: -1,
            }}
          >
            <PopoverButton
              buttonStyle="icon"
              buttonContent={<Search />}
              tooltip={t('Filter crops')}
              onMouseEnter={() => playSfx('Hover')}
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
                  {t('Crop Filters')}
                </Typography>

                {/* Text Search */}
                <Box
                  sx={{
                    display: 'flex',
                  }}
                >
                  <TextField
                    label={t('Filter')}
                    placeholder={t('Type to filter crops')}
                    fullWidth
                    autoFocus
                    color="secondary"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </Box>

                {/* Requires Dropdown */}
                <Box
                  sx={{
                    display: 'flex',
                  }}
                >
                  <Select
                    value={filterByCost}
                    onChange={(e) => {
                      setFilterByCost(e.target.value);
                      playSfx('ChangeTab');
                    }}
                    fullWidth
                    size="small"
                    color="secondary"
                  >
                    <MenuItem value="all">{t('Requires: All')}</MenuItem>
                    {soilConditions.map((condition) => (
                      <MenuItem key={condition.name} value={condition.name}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                          }}
                        >
                          <Avatar
                            src={condition.icon}
                            sx={{
                              width: 20,
                              height: 20,
                              border: '1px solid rgba(255, 140, 0, 0.6)',
                            }}
                          />
                          <Typography>
                            {t('Requires: {name}', {
                              name: condition.displayName ?? condition.name,
                            })}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </Box>

                {/* Produces Dropdown */}
                <Box
                  sx={{
                    display: 'flex',
                  }}
                >
                  <Select
                    value={filterByChange}
                    onChange={(e) => {
                      setFilterByChange(e.target.value);
                      playSfx('ChangeTab');
                    }}
                    fullWidth
                    size="small"
                    color="secondary"
                  >
                    <MenuItem value="all">{t('Produces: All')}</MenuItem>
                    {soilConditions.map((condition) => (
                      <MenuItem key={condition.name} value={condition.name}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                          }}
                        >
                          <Avatar
                            src={condition.icon}
                            sx={{
                              width: 20,
                              height: 20,
                              border: '1px solid rgba(100, 220, 100, 0.6)',
                            }}
                          />
                          <Typography>
                            {t('Produces: {name}', {
                              name: condition.displayName ?? condition.name,
                            })}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </Box>

                {/* Clear Filters Button */}
                {(filterByCost !== 'all' || filterByChange !== 'all' || searchText) && (
                  <GameButton
                    onClick={() => {
                      setFilterByCost('all');
                      setFilterByChange('all');
                      setSearchText('');
                      playSfx('ChangeTab');
                    }}
                  >
                    {t('Clear Filters')}
                  </GameButton>
                )}
              </Box>
            </PopoverButton>
          </Box>

          {/* Realm Filter Dropdown */}
          <TutorialWrapper elementId={realmFilter}>
            <Select
              value={selectedRealmFilter}
              onChange={(e) => onRealmFilterChange(e.target.value as Realm | 'all')}
              fullWidth
              size="small"
              sx={{
                color: 'var(--afnm-plantmodepanel-77-0)',
                fontFamily: 'normalFont',
                fontWeight: 'bold',
                borderRadius: '8px',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(212, 175, 55, 0.6)',
                  borderWidth: '2px',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(255, 215, 0, 0.8)',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#FFD700',
                },
                '& .MuiSelect-icon': {
                  color: 'var(--afnm-plantmodepanel-77-1)',
                },
              }}
              style={cssVariableStyle({
                '--afnm-plantmodepanel-77-0': isDarkMode ? '#FFD700' : '#8B6914',
                '--afnm-plantmodepanel-77-1': isDarkMode ? '#FFD700' : '#8B6914',
                background: isDarkMode
                  ? 'linear-gradient(135deg, rgba(40, 25, 10, 0.8), rgba(60, 35, 15, 0.8))'
                  : 'linear-gradient(135deg, rgba(250, 245, 235, 0.9), rgba(240, 235, 220, 0.9))',
              })}
            >
              <MenuItem value="all">{t('All Realms')}</MenuItem>
              {availableRealms.map((realm) => (
                <MenuItem key={realm} value={realm}>
                  {t(realmToName[realm])}
                </MenuItem>
              ))}
            </Select>
          </TutorialWrapper>
        </Box>
      )}

      {/* Active Filter Chips - Only show for crops */}
      {selectedTab === 'crops' &&
        (filterByCost !== 'all' || filterByChange !== 'all' || searchText) && (
          <Box sx={{ px: '12px', pb: '8px' }}>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 0.5,
              }}
            >
              {searchText && (
                <Chip
                  label={t('Search: "{searchText}"', { searchText })}
                  size="small"
                  onDelete={() => {
                    setSearchText('');
                    playSfx('Cancel');
                  }}
                  color="secondary"
                />
              )}
              {filterByCost !== 'all' && (
                <Chip
                  avatar={
                    <Avatar
                      src={soilConditionMap[filterByCost].icon}
                      sx={{ width: 20, height: 20 }}
                    />
                  }
                  label={t('Requires: {condition}', {
                    condition: filterByCost,
                  })}
                  size="small"
                  onDelete={() => {
                    setFilterByCost('all');
                    playSfx('Cancel');
                  }}
                  color="secondary"
                />
              )}
              {filterByChange !== 'all' && (
                <Chip
                  avatar={
                    <Avatar
                      src={soilConditionMap[filterByChange].icon}
                      sx={{ width: 20, height: 20 }}
                    />
                  }
                  label={t('Produces: {condition}', {
                    condition: filterByChange,
                  })}
                  size="small"
                  onDelete={() => {
                    setFilterByChange('all');
                    playSfx('Cancel');
                  }}
                  color="secondary"
                />
              )}
            </Box>
          </Box>
        )}

      {/* Content List - Virtualized */}
      <Box
        aria-label={
          selectedTab === 'crops' ? t('Available crops list') : t('Available devices list')
        }
        role="region"
        sx={{
          flexGrow: 1,
          flexBasis: 0,
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
          }}
        >
          {selectedTab === 'crops' ? (
            <TutorialWrapper elementId={cropListGrid} topPadding={40}>
              <Box sx={{ flexGrow: 1 }}>
                {groupedCrops.rows.length > 0 ? (
                  <GestureGroupedVirtuoso
                    groupCounts={groupedCrops.groups.map((g) => g.count)}
                    itemContent={(index) => {
                      const row = groupedCrops.rows[index];
                      return (
                        <Box
                          key={`crop-row-${index}`}
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-around',
                            mb: 1,
                          }}
                        >
                          {row.map((crop) => {
                            const item = getFullItem({ name: crop.item });
                            if (!item) return null;

                            const itemWithYield = {
                              ...item,
                              stacks: crop.yield,
                            };
                            const plantedCount =
                              plantedCropCounts.get(`${crop.realm}|${crop.item}`) ?? 0;

                            return (
                              <GameTooltip
                                key={crop.item}
                                provider={() => (
                                  <CropTooltip
                                    cropRef={{
                                      itemName: crop.item,
                                      realm: crop.realm,
                                    }}
                                    player={player.player}
                                    inventory={inventory}
                                    breakthrough={breakthrough}
                                  />
                                )}
                                disabled={isLifting}
                              >
                                <Box
                                  data-sidebar-item="true"
                                  role="button"
                                  tabIndex={0}
                                  aria-label={item.name}
                                  onClick={(e) => onItemClick(crop, e)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      onItemClick(crop);
                                    }
                                  }}
                                  onMouseEnter={() => playSfx('Hover')}
                                  sx={{
                                    cursor: 'pointer',
                                    transition: 'all 0.25s ease',
                                    backgroundOrigin: 'border-box',
                                    backgroundClip: 'padding-box, border-box',
                                    boxShadow: 'var(--afnm-plantmodepanel-95-0)',
                                    '&:hover': {
                                      background: 'var(--afnm-plantmodepanel-95-1)',
                                      backgroundImage: 'var(--afnm-plantmodepanel-95-2)',
                                      transform: 'scale(1.08)',
                                      boxShadow: 'var(--afnm-plantmodepanel-95-3)',
                                    },
                                    '&:active': {
                                      transform: 'scale(1.02)',
                                    },
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    aspectRatio: '1',
                                    minWidth: 0,
                                  }}
                                  style={cssVariableStyle({
                                    '--afnm-plantmodepanel-95-0': isDarkMode
                                      ? '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(0, 0, 0, 0.3)'
                                      : '0 4px 12px rgba(0, 0, 0, 0.15), inset 0 0 8px rgba(255, 255, 255, 0.3)',
                                    '--afnm-plantmodepanel-95-1': isDarkMode
                                      ? 'linear-gradient(135deg, rgba(50, 35, 15, 0.8), rgba(70, 50, 25, 0.8))'
                                      : 'linear-gradient(135deg, rgba(255, 250, 240, 0.9), rgba(245, 235, 215, 0.9))',
                                    '--afnm-plantmodepanel-95-2': isDarkMode
                                      ? `
                                    linear-gradient(135deg, rgba(50, 35, 15, 0.8), rgba(70, 50, 25, 0.8)),
                                    linear-gradient(135deg, #D4AF37, #FFD700, #D4AF37)
                                  `
                                      : `
                                    linear-gradient(135deg, rgba(255, 250, 240, 0.9), rgba(245, 235, 215, 0.9)),
                                    linear-gradient(135deg, #D4AF37, #FFD700, #D4AF37)
                                  `,
                                    '--afnm-plantmodepanel-95-3': isDarkMode
                                      ? '0 6px 20px rgba(255, 215, 0, 0.4), inset 0 0 12px rgba(0, 0, 0, 0.3)'
                                      : '0 6px 20px rgba(212, 175, 55, 0.4), inset 0 0 12px rgba(255, 255, 255, 0.5)',
                                  })}
                                >
                                  <Box sx={{ pointerEvents: 'none' }}>
                                    <ItemComponent
                                      item={itemWithYield}
                                      equipped={false}
                                      size="100px"
                                    />
                                  </Box>

                                  {crop.cost && (
                                    <Box
                                      sx={{
                                        position: 'absolute',
                                        top: '4px',
                                        left: '4px',
                                        pointerEvents: 'none',
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          position: 'relative',
                                          display: 'inline-block',
                                        }}
                                      >
                                        <Avatar
                                          src={soilConditionMap[crop.cost].icon}
                                          sx={{
                                            width: '30px',
                                            height: '30px',
                                            border: '2px solid rgba(255, 140, 0, 0.9)',
                                            backgroundColor: 'rgba(80, 50, 20, 0.85)',
                                            boxShadow:
                                              '0 0 12px rgba(255, 140, 0, 0.6), 0 2px 6px rgba(0, 0, 0, 0.6)',
                                          }}
                                          alt={t('Consumes {cost}', {
                                            cost: crop.cost,
                                          })}
                                        />
                                        <Box
                                          sx={{
                                            position: 'absolute',
                                            bottom: '-4px',
                                            right: '-4px',
                                            width: '16px',
                                            height: '16px',
                                            borderRadius: '50%',
                                            backgroundColor: '#FF8C00',
                                            border: '2px solid rgba(0, 0, 0, 0.8)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.6)',
                                          }}
                                        >
                                          <Typography
                                            sx={{
                                              color: 'white',
                                              fontSize: '12px',
                                              fontWeight: 'bold',
                                              lineHeight: 1,
                                              textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)',
                                            }}
                                          >
                                            −
                                          </Typography>
                                        </Box>
                                      </Box>
                                    </Box>
                                  )}

                                  {crop.change && (
                                    <Box
                                      sx={{
                                        position: 'absolute',
                                        top: '4px',
                                        right: '4px',
                                        pointerEvents: 'none',
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          position: 'relative',
                                          display: 'inline-block',
                                        }}
                                      >
                                        <Avatar
                                          src={soilConditionMap[crop.change].icon}
                                          sx={{
                                            width: '30px',
                                            height: '30px',
                                            border: '2px solid rgba(100, 220, 100, 0.9)',
                                            backgroundColor: 'rgba(20, 80, 30, 0.85)',
                                            boxShadow:
                                              '0 0 12px rgba(100, 220, 100, 0.6), 0 2px 6px rgba(0, 0, 0, 0.6)',
                                          }}
                                          alt={t('Produces {change}', {
                                            change: crop.change,
                                          })}
                                        />
                                        <Box
                                          sx={{
                                            position: 'absolute',
                                            bottom: '-4px',
                                            right: '-4px',
                                            width: '16px',
                                            height: '16px',
                                            borderRadius: '50%',
                                            backgroundColor: '#22C55E',
                                            border: '2px solid rgba(0, 0, 0, 0.8)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.6)',
                                          }}
                                        >
                                          <Typography
                                            sx={{
                                              color: 'white',
                                              fontSize: '12px',
                                              fontWeight: 'bold',
                                              lineHeight: 1,
                                              textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)',
                                            }}
                                          >
                                            +
                                          </Typography>
                                        </Box>
                                      </Box>
                                    </Box>
                                  )}

                                  {plantedCount > 0 && (
                                    <Box
                                      aria-label={t('{count} planted in this garden', {
                                        count: plantedCount,
                                      })}
                                      sx={{
                                        position: 'absolute',
                                        bottom: '4px',
                                        left: '4px',
                                        minWidth: '26px',
                                        height: '22px',
                                        px: '5px',
                                        borderRadius: '11px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: 'rgba(45, 28, 8, 0.92)',
                                        border: '2px solid rgba(212, 175, 55, 0.9)',
                                        boxShadow:
                                          '0 0 10px rgba(255, 215, 0, 0.45), 0 2px 6px rgba(0, 0, 0, 0.6)',
                                        pointerEvents: 'none',
                                      }}
                                    >
                                      <Typography
                                        sx={{
                                          color: '#FFD700',
                                          fontSize: '13px',
                                          fontWeight: 'bold',
                                          lineHeight: 1,
                                          textShadow: '0 1px 2px rgba(0, 0, 0, 0.9)',
                                        }}
                                      >
                                        ×{plantedCount}
                                      </Typography>
                                    </Box>
                                  )}
                                </Box>
                              </GameTooltip>
                            );
                          })}
                        </Box>
                      );
                    }}
                    groupContent={(i) => (
                      <Box
                        key={groupedCrops.groups[i].realm}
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
                            fontSize: '100%',
                            alignSelf: 'center',
                            opacity: 0.8,
                          }}
                        >
                          {t(realmToName[groupedCrops.groups[i].realm])}
                        </Typography>
                        <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                      </Box>
                    )}
                  />
                ) : (
                  <Box
                    sx={{
                      flexGrow: 1,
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
                      <i>{t('No crops available')}</i>
                    </Typography>
                  </Box>
                )}
              </Box>
            </TutorialWrapper>
          ) : (
            <TutorialWrapper elementId={deviceListGrid}>
              <Box sx={{ flexGrow: 1 }}>
                {groupedDevices.rows.length > 0 ? (
                  <GestureGroupedVirtuoso
                    groupCounts={groupedDevices.groups.map((g) => g.count)}
                    itemContent={(index) => {
                      const row = groupedDevices.rows[index];
                      return (
                        <Box
                          key={`device-row-${index}`}
                          sx={{
                            display: 'flex',
                            gap: '8px',
                            mb: 1,
                          }}
                        >
                          {row.map((device) => (
                            <GameTooltip
                              key={device.name}
                              provider={() => <DeviceTooltip device={device as DeviceItem} />}
                              disabled={isLifting}
                            >
                              <Box
                                data-sidebar-item="true"
                                role="button"
                                tabIndex={0}
                                aria-label={device.name}
                                onClick={(e) => onItemClick(device, e)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    onItemClick(device);
                                  }
                                }}
                                onMouseEnter={() => playSfx('Hover')}
                                sx={{
                                  cursor: 'pointer',
                                  width: '50%',
                                  '&:active': {
                                    transform: 'scale(0.98)',
                                  },
                                }}
                              >
                                <ItemComponent
                                  item={device}
                                  equipped={false}
                                  size="100px"
                                  borderThickness="4px"
                                  removeOverlays={true}
                                />
                              </Box>
                            </GameTooltip>
                          ))}
                        </Box>
                      );
                    }}
                    groupContent={(i) => (
                      <Box
                        key={groupedDevices.groups[i].realm}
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
                            fontSize: '100%',
                            alignSelf: 'center',
                            opacity: 0.8,
                          }}
                        >
                          {t(realmToName[groupedDevices.groups[i].realm])}
                        </Typography>
                        <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                      </Box>
                    )}
                  />
                ) : (
                  <Box
                    sx={{
                      flexGrow: 1,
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
                      <i>{t('No devices available')}</i>
                    </Typography>
                  </Box>
                )}
              </Box>
            </TutorialWrapper>
          )}
        </Box>
      </Box>

      {/* Action Button */}
      <Box
        aria-label={t('Plant mode actions')}
        sx={{
          padding: '12px',
          marginTop: '8px',
        }}
        style={{
          borderTop: isDarkMode
            ? '2px solid rgba(212, 175, 55, 0.4)'
            : '2px solid rgba(107, 68, 35, 0.5)',
        }}
      >
        <TutorialWrapper elementId={plantButton}>
          <GameButton
            variant="contained"
            onClick={() => {
              onSwitchToHarvest();
              dispatch(advanceTutorial(plantButton));
            }}
            aria-label={t('Switch to harvest mode')}
            data-herb-garden-action="mode"
            data-controller-key="herb-garden-mode"
            data-controller-default="true"
            fullWidth
          >
            {t('RETURN TO HARVEST')}
          </GameButton>
        </TutorialWrapper>
      </Box>

      {/* Edit Name Dialog */}
      {editName && (
        <Dialog
          open={true}
          onClose={() => {
            updateName();
          }}
        >
          <TextField
            autoFocus
            value={currentName}
            onChange={(e) => {
              setCurrentName(e.target.value);
            }}
            sx={{ minWidth: '30vw' }}
          />
        </Dialog>
      )}

      {/* Delete Layout Dialog */}
      {deletePrompt !== undefined && (
        <GameDialog
          id="plant-mode-delete-layout"
          width="sm"
          showBackdrop
          onClose={() => setDeletePrompt(undefined)}
          height="30vh"
          title={t('Delete Layout')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '20px',
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
              }}
            >
              {t("Are you sure you wish to delete the garden layout '{name}'?", {
                name: deletePrompt.name,
              })}
            </Typography>
            <GameButton
              onClick={() => {
                dispatch(deleteGardenLayout(deletePrompt.id));
                setDeletePrompt(undefined);
                playSfx('Cancel');
              }}
            >
              {t('Delete Garden Layout')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
      {/* Import Error Dialog */}
      {importError !== undefined && (
        <GameDialog
          id="plant-mode-import-failed"
          width="sm"
          showBackdrop
          onClose={() => setImportError(undefined)}
          height="30vh"
          title={t('Import Failed')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '20px',
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
              }}
            >
              {importError}
            </Typography>
            <GameButton onClick={() => setImportError(undefined)}>{t('Close')}</GameButton>
          </Box>
        </GameDialog>
      )}
    </>
  );
};
