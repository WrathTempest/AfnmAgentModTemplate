import { Box, useTheme } from '@mui/material';
import { memo } from 'react';
import { HarvestModePanel } from './HarvestModePanel';
import { PlantModePanel } from './PlantModePanel';
import { Realm } from '../../types';
import { Crop } from '../../types/herbField';
import { Item } from '../../types/item';
import type { RootState } from '../../store';
import { SoundEffectName } from '../../types/audio';

interface HerbGardenSidebarProps {
  mode: 'harvest' | 'plant';
  // Harvest mode props
  currentHarvest: Array<{ item: string; count: number }>;
  futureHarvest: Array<{ item: string; count: number; daysRemaining: number }>;
  nextHarvestDaysRemaining: number;
  onHarvest: () => void;
  // Plant mode props
  selectedRealmFilter: Realm | 'all';
  onRealmFilterChange: (realm: Realm | 'all') => void;
  availableRealms: Realm[];
  availableCrops: Crop[];
  availableDevices: Item[]; // Device items
  isLifting: boolean;
  onItemClick: (item: Crop | Item, e?: React.MouseEvent) => void;
  // Mode switching
  onModeChange: (mode: 'harvest' | 'plant') => void;
  onLayoutSwitch?: () => void; // Called before switching garden layouts in plant mode
  player: RootState['player'];
  inventory: RootState['inventory'];
  herbField: RootState['herbField'];
  currentLocation: string;
  playSfx: (sfx: SoundEffectName) => void;
}

const HerbGardenSidebarInner: React.FC<HerbGardenSidebarProps> = ({
  mode,
  currentHarvest,
  futureHarvest,
  nextHarvestDaysRemaining,
  onHarvest,
  selectedRealmFilter,
  onRealmFilterChange,
  availableRealms,
  availableCrops,
  availableDevices,
  isLifting,
  onItemClick,
  onModeChange,
  onLayoutSwitch,
  player,
  inventory,
  herbField,
  currentLocation,
  playSfx,
}) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        width: '280px',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '16px',
        flexShrink: 0,
        position: 'relative',
      }}
      style={{
        background: isDarkMode
          ? 'linear-gradient(135deg, rgba(40, 25, 10, 0.95), rgba(60, 40, 20, 0.9))'
          : 'linear-gradient(135deg, rgba(255, 252, 245, 0.98), rgba(250, 245, 235, 0.95))',
        border: isDarkMode ? '4px solid transparent' : '4px solid #6B4423',
        backgroundImage: isDarkMode
          ? `
          linear-gradient(135deg, rgba(40, 25, 10, 0.95), rgba(60, 40, 20, 0.9)),
          linear-gradient(135deg, #8B6F47, #D4AF37, #8B6F47)
        `
          : undefined,
        backgroundOrigin: isDarkMode ? 'border-box' : undefined,
        backgroundClip: isDarkMode ? 'padding-box, border-box' : undefined,
        boxShadow: isDarkMode
          ? '0 8px 32px rgba(0, 0, 0, 0.6), inset 0 0 20px rgba(0, 0, 0, 0.3)'
          : '0 8px 32px rgba(0, 0, 0, 0.15), inset 0 0 20px rgba(139, 111, 71, 0.1)',
      }}
    >
      {mode === 'harvest' ? (
        <HarvestModePanel
          currentHarvest={currentHarvest}
          futureHarvest={futureHarvest}
          nextHarvestDaysRemaining={nextHarvestDaysRemaining}
          onHarvest={onHarvest}
          onSwitchToPlant={() => {
            playSfx('ChangeTab');
            onModeChange('plant');
          }}
          playSfx={playSfx}
        />
      ) : (
        <PlantModePanel
          selectedRealmFilter={selectedRealmFilter}
          onRealmFilterChange={onRealmFilterChange}
          availableRealms={availableRealms}
          availableCrops={availableCrops}
          availableDevices={availableDevices}
          isLifting={isLifting}
          onItemClick={onItemClick}
          onSwitchToHarvest={() => {
            playSfx('ChangeTab');
            onModeChange('harvest');
          }}
          onLayoutSwitch={onLayoutSwitch}
          player={player}
          inventory={inventory}
          herbField={herbField}
          currentLocation={currentLocation}
        />
      )}
    </Box>
  );
};

// Memoized so hover state changes on the parent screen do not re-render the
// crop/device list. All handler props are passed as stable references.
export const HerbGardenSidebar = memo(HerbGardenSidebarInner);
