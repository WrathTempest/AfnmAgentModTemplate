import { Box, Tab } from '@mui/material';
import { useState } from 'react';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameDialog } from '../../components/game/GameDialog';
import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { t } from '../../util/translation';
import { MapCharacterMenu } from './MapCharacterSidebar';
import { MapLocationMenu } from './MapLocationSidebar';

export function MapQuickAccessDialog({
  unlockedLocations,
  onSelectLocation,
  onClose,
}: {
  unlockedLocations: Set<string>;
  onSelectLocation: (locationName: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState(0);
  const playSfx = usePlaySfx();
  const selectLocation = (locationName: string) => {
    onSelectLocation(locationName);
    onClose();
  };

  return (
    <GameDialog
      id="map-quick-access"
      title={t('Quick Access')}
      width="sm"
      height="65vh"
      showBackdrop
      onClose={onClose}
    >
      <ScrollableTabs
        value={tab}
        onChange={(_, value: number) => {
          setTab(value);
          playSfx('ChangeTab');
        }}
        textColor="secondary"
        indicatorColor="secondary"
        centered
        aria-label={t('Quick Access')}
      >
        <Tab
          id="map-quick-travel-tab"
          aria-controls="map-quick-access-panel"
          label={t('Quick Travel')}
        />
        <Tab
          id="map-find-character-tab"
          aria-controls="map-quick-access-panel"
          label={t('Find Character')}
        />
      </ScrollableTabs>
      <Box
        id="map-quick-access-panel"
        role="tabpanel"
        aria-labelledby={tab === 0 ? 'map-quick-travel-tab' : 'map-find-character-tab'}
        sx={{ minHeight: 0, overflowY: 'auto', flexGrow: 1 }}
      >
        {tab === 0 ? (
          <MapLocationMenu
            unlockedLocations={unlockedLocations}
            onSelectLocation={selectLocation}
          />
        ) : (
          <MapCharacterMenu
            unlockedLocations={unlockedLocations}
            onSelectLocation={selectLocation}
          />
        )}
      </Box>
    </GameDialog>
  );
}
