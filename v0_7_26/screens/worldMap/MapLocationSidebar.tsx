import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, MenuItem, MenuList, Popover, Typography } from '@mui/material';
import ExploreIcon from '@mui/icons-material/Explore';
import { DragIndicator } from '@mui/icons-material';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import React, { useRef, useState } from 'react';
import { useControllerActions } from '../../components/controller/useControllerActions';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from '../../util/HTML5Backend';
import { useDispatch, useSelector } from 'react-redux';
import { Node, ReactFlowInstance } from 'reactflow';
import type { AppDispatch, RootState } from '../../store';
import { moveQuickTravelPin } from '../../store/slices/characterUiPreferencesSlice';
import { locationMap } from '../../data/locations/locations';
import { demonicStrongholdName, settlementNames } from '../../data/locations/locationNames';
import { strongholdBranchEstablished } from '../../data/quests/demonicStrongholdFlags';
import { fallenStarMap } from '../../data/fallenStar/fallenStar';
import { t } from '../../util/translation';

const dragType = 'QUICK_TRAVEL_PIN';

interface QuickTravelRowProps {
  locationName: string;
  onClick: () => void;
  icon?: string;
  remainingThreatPercentage?: number;
  dragHandle?: React.ReactNode;
  isDragging?: boolean;
}

const QuickTravelRow: React.FC<QuickTravelRowProps> = ({
  locationName,
  onClick,
  icon,
  remainingThreatPercentage,
  dragHandle,
  isDragging,
}) => {
  const location = locationMap[locationName];

  return (
    <MenuItem
      onClick={onClick}
      sx={{
        py: 0.5,
        display: 'flex',
        opacity: 'var(--afnm-maplocationsidebar-0-0)',
        '&:hover .quickTravelDragHandle': { opacity: 1 },
      }}
      style={cssVariableStyle({
        '--afnm-maplocationsidebar-0-0': isDragging ? 0.4 : 1,
      })}
    >
      {dragHandle}
      <Box
        component="img"
        src={icon ?? location.icon}
        sx={{
          width: 40,
          height: 40,
          objectFit: 'cover',
          borderRadius: '3px',
          mr: 1.5,
          flexShrink: 0,
        }}
      />
      <Typography
        sx={{
          alignSelf: 'center',
          flexGrow: 1,
        }}
      >
        {t(location.displayName ?? location.name)}
      </Typography>
      {remainingThreatPercentage !== undefined && (
        <Typography color="text.secondary" variant="body2" sx={{ ml: 1, whiteSpace: 'nowrap' }}>
          {remainingThreatPercentage}%
        </Typography>
      )}
    </MenuItem>
  );
};

interface PinnedQuickTravelRowProps {
  locationName: string;
  index: number;
  count: number;
  onClick: () => void;
  remainingThreatPercentage?: number;
}

const PinnedQuickTravelRow: React.FC<PinnedQuickTravelRowProps> = ({
  locationName,
  index,
  count,
  onClick,
  remainingThreatPercentage,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const controllerRef = useRef<HTMLDivElement>(null);
  useControllerActions(controllerRef, {
    leftTrigger:
      index > 0
        ? {
            label: t('Move earlier'),
            run: () => dispatch(moveQuickTravelPin({ from: index, to: index - 1 })),
          }
        : undefined,
    rightTrigger:
      index < count - 1
        ? {
            label: t('Move later'),
            run: () => dispatch(moveQuickTravelPin({ from: index, to: index + 1 })),
          }
        : undefined,
  });

  const [{ isDragging }, drag] = useDrag({
    type: dragType,
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: dragType,
    hover: (dragItem: { index: number }) => {
      if (dragItem.index !== index) {
        dispatch(moveQuickTravelPin({ from: dragItem.index, to: index }));
        dragItem.index = index;
      }
    },
  });

  const dropRef = (node: HTMLDivElement | null) => {
    drop(node);
  };

  const dragRef = (node: HTMLDivElement | null) => {
    drag(node);
  };

  return (
    <Box
      ref={(node: HTMLDivElement | null) => {
        controllerRef.current = node;
        dropRef(node);
      }}
      data-controller-key={locationName}
    >
      <QuickTravelRow
        locationName={locationName}
        onClick={onClick}
        remainingThreatPercentage={remainingThreatPercentage}
        isDragging={isDragging}
        dragHandle={
          <Box
            ref={dragRef}
            className="quickTravelDragHandle"
            onClick={(e) => e.stopPropagation()}
            sx={{
              display: 'flex',
              alignItems: 'center',
              opacity: 0,
              cursor: 'grab',
              mr: 0.5,
              flexShrink: 0,
            }}
          >
            <DragIndicator sx={{ width: '18px', height: '18px' }} />
          </Box>
        }
      />
    </Box>
  );
};

const sectionDividerSx = {
  alignSelf: 'center',
  flexGrow: 1,
  height: '1px',
  background: 'rgba(212,175,55,0.35)',
};

const SectionHeading: React.FC<{ label: string }> = ({ label }) => (
  <Box
    sx={{
      display: 'flex',
      mt: 1,
      mb: 0.5,
      mx: 1.5,
      gap: 2,
      flexShrink: 0,
    }}
  >
    <Box sx={{ ...sectionDividerSx, mr: 1.5 }} />
    <Typography>{label}</Typography>
    <Box sx={{ ...sectionDividerSx, ml: 1.5 }} />
  </Box>
);

interface MapLocationMenuProps {
  unlockedLocations: Set<string>;
  onSelectLocation: (locationName: string) => void;
}

export const MapLocationMenu: React.FC<MapLocationMenuProps> = ({
  unlockedLocations,
  onSelectLocation,
}) => {
  const pinnedQuickTravelLocations = useSelector(
    (state: RootState) => state.characterUiPreferences.pinnedQuickTravelLocations,
  );
  const activeFallenStars = useSelector((state: RootState) => state.fallenStar.activeSites);
  const hasEstablishedStrongholdBranch = useSelector(
    (state: RootState) => state.gameData.flags[strongholdBranchEstablished] > 0,
  );

  const isSelectable = (name: string) => unlockedLocations.has(name) && !!locationMap[name];

  const pinned = (pinnedQuickTravelLocations ?? []).filter(isSelectable);
  const fallenStarLocations = Object.entries(activeFallenStars).flatMap(([locationName, site]) => {
    const star = fallenStarMap[site.chosenStar];
    if (!isSelectable(locationName) || !star || pinned.includes(locationName)) {
      return [];
    }
    return [
      {
        locationName,
        icon: star.image,
        remainingThreatPercentage: site.remainingThreatPercentage,
      },
    ];
  });
  const pointOfInterestNames = hasEstablishedStrongholdBranch
    ? [...settlementNames, demonicStrongholdName]
    : settlementNames;
  const unlockedSettlements = pointOfInterestNames
    .filter((name) => isSelectable(name) && !pinned.includes(name))
    .sort();

  return (
    <DndProvider backend={HTML5Backend}>
      <MenuList
        sx={{
          minWidth: 220,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
          maxHeight: '70vh',
          overflowY: 'auto',
        }}
      >
        {pinned.length === 0 &&
          unlockedSettlements.length === 0 &&
          fallenStarLocations.length === 0 && (
            <Typography sx={{ px: 2, py: 1, fontStyle: 'italic' }}>
              {t('No known locations')}
            </Typography>
          )}
        {pinned.length > 0 && <SectionHeading label={t('Pinned')} />}
        {pinned.map((locationName, index) => (
          <PinnedQuickTravelRow
            key={locationName}
            locationName={locationName}
            index={index}
            count={pinned.length}
            onClick={() => onSelectLocation(locationName)}
            remainingThreatPercentage={
              activeFallenStars[locationName]?.remainingThreatPercentage
            }
          />
        ))}

        {fallenStarLocations.length > 0 && (
          <>
            <SectionHeading label={t('Fallen Star', {}, 'fallenStarName')} />
            {fallenStarLocations.map(({ locationName, icon, remainingThreatPercentage }) => (
              <QuickTravelRow
                key={locationName}
                locationName={locationName}
                icon={icon}
                remainingThreatPercentage={remainingThreatPercentage}
                onClick={() => onSelectLocation(locationName)}
              />
            ))}
          </>
        )}

        {unlockedSettlements.length > 0 && <SectionHeading label={t('Points of Interest')} />}
        {unlockedSettlements.map((locationName) => (
          <QuickTravelRow
            key={locationName}
            locationName={locationName}
            onClick={() => onSelectLocation(locationName)}
          />
        ))}
      </MenuList>
    </DndProvider>
  );
};

interface MapLocationSidebarProps {
  nodes: Node[];
  reactFlowRef: ReactFlowInstance | undefined;
  unlockedLocations: Set<string>;
  hideUI: boolean;
}

export const MapLocationSidebar: React.FC<MapLocationSidebarProps> = ({
  nodes,
  reactFlowRef,
  unlockedLocations,
  hideUI,
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const pinnedQuickTravelLocations = useSelector(
    (state: RootState) => state.characterUiPreferences.pinnedQuickTravelLocations,
  );
  const activeFallenStars = useSelector((state: RootState) => state.fallenStar.activeSites);
  const hasEstablishedStrongholdBranch = useSelector(
    (state: RootState) => state.gameData.flags[strongholdBranchEstablished] > 0,
  );

  const pointOfInterestNames = hasEstablishedStrongholdBranch
    ? [...settlementNames, demonicStrongholdName]
    : settlementNames;
  const hasRegularLocations = [...(pinnedQuickTravelLocations ?? []), ...pointOfInterestNames].some(
    (name) => unlockedLocations.has(name) && !!locationMap[name],
  );
  const hasFallenStars = Object.keys(activeFallenStars).some(
    (name) => unlockedLocations.has(name) && !!locationMap[name],
  );

  if ((!hasRegularLocations && !hasFallenStars) || hideUI) {
    return null;
  }

  const handleClose = () => setAnchorEl(null);

  const panToLocation = (locationName: string) => {
    const node = nodes.find(
      (n) => n.type === 'location' && n.data?.location?.name === locationName,
    );
    if (node && reactFlowRef) {
      reactFlowRef.fitView({
        nodes: [node],
        duration: 500,
        padding: 0.6,
        maxZoom: 0.8,
      });
    }
    handleClose();
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        left: 8,
        top: 8,
        zIndex: 10,
        pointerEvents: 'auto',
      }}
    >
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <TooltipLine>{t('Quick Travel')}</TooltipLine>
          </GameTooltipBox>
        )}
      >
        <GameIconButton clickSfx="Select" onClick={(e) => setAnchorEl(e.currentTarget)}>
          <ExploreIcon />
        </GameIconButton>
      </GameTooltip>

      <Popover
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        sx={{ mt: 0.5 }}
      >
        <MapLocationMenu unlockedLocations={unlockedLocations} onSelectLocation={panToLocation} />
      </Popover>
    </Box>
  );
};
