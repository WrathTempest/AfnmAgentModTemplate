import { Avatar, Box, MenuItem, MenuList, Popover, Typography } from '@mui/material';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Node, ReactFlowInstance } from 'reactflow';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { useLocationCharacters } from '../../components/hooks/useLocationCharacters';
import { locationMap } from '../../data/locations/locations';
import { Character, CharacterRelationship, relationshipTextColour } from '../../types/character';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { getAllPartyMembers } from '../../util/isCharacterInParty';
import { t } from '../../util/translation';
import type { RootState } from '../../store';

interface MapCharacterSidebarProps {
  nodes: Node[];
  reactFlowRef: ReactFlowInstance | undefined;
  unlockedLocations: Set<string>;
  hideUI: boolean;
}

interface CharacterEntry {
  character: Character;
  relationship: CharacterRelationship;
  locationName: string;
}

type CharacterSection = 'companions' | 'traders' | 'everyoneElse';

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

interface MapCharacterMenuProps {
  unlockedLocations: Set<string>;
  onSelectLocation: (locationName: string) => void;
}

export const MapCharacterMenu: React.FC<MapCharacterMenuProps> = ({
  unlockedLocations,
  onSelectLocation,
}) => {
  const charactersData = useSelector((state: RootState) => state.characters);
  const { flags, flagsJSON } = useGameFlags();
  const getLocationCharacters = useLocationCharacters(flags, flagsJSON);

  const partyCharacterNames = useMemo(() => {
    const set = new Set<string>();
    for (const member of getAllPartyMembers(charactersData)) {
      set.add(member.character);
    }
    return set;
  }, [charactersData]);

  const groupedEntries = useMemo(() => {
    const entries: CharacterEntry[] = [];
    for (const location of Object.values(locationMap)) {
      if (!unlockedLocations.has(location.name)) continue;
      const characters = getLocationCharacters(location);
      for (const entry of characters) {
        if (partyCharacterNames.has(entry.character.name)) continue;
        entries.push({
          character: entry.character,
          relationship: entry.relationship,
          locationName: location.name,
        });
      }
    }

    const sections: Record<CharacterSection, CharacterEntry[]> = {
      companions: [],
      traders: [],
      everyoneElse: [],
    };

    for (const entry of entries) {
      const characterData = charactersData.characterData[entry.character.name];
      const definition = characterData
        ? entry.character.definitions[characterData.defIndex]
        : undefined;
      const isTrader =
        definition?.kind === 'neutral' &&
        ((definition.shopInteraction?.length ?? 0) > 0 ||
          (definition.tradeInteraction?.length ?? 0) > 0);
      const section: CharacterSection =
        definition?.kind === 'companion' ? 'companions' : isTrader ? 'traders' : 'everyoneElse';
      sections[section].push(entry);
    }

    const sortByName = (a: CharacterEntry, b: CharacterEntry) =>
      t(a.character.displayName ?? a.character.name).localeCompare(
        t(b.character.displayName ?? b.character.name),
      );

    return (Object.entries(sections) as [CharacterSection, CharacterEntry[]][])
      .map(([section, sectionEntries]) => ({
        section,
        entries: sectionEntries.sort(sortByName),
      }))
      .filter(({ entries: sectionEntries }) => sectionEntries.length > 0);
  }, [charactersData, getLocationCharacters, unlockedLocations, partyCharacterNames, flagsJSON]);

  return (
    <MenuList
      sx={{
        minWidth: 260,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        maxHeight: '70vh',
        overflowY: 'auto',
      }}
    >
      {groupedEntries.length === 0 ? (
        <Typography sx={{ px: 2, py: 1, fontStyle: 'italic' }}>
          {t('No known characters')}
        </Typography>
      ) : (
        groupedEntries.map(({ section, entries }) => {
          return (
            <React.Fragment key={section}>
              <SectionHeading
                label={t(
                  section === 'companions'
                    ? 'Companions'
                    : section === 'traders'
                      ? 'Traders'
                      : 'Everyone Else',
                )}
              />
              {entries.map((entry) => {
                const visuals = getCharacterVisuals(entry.character, flags);
                return (
                  <MenuItem
                    key={entry.character.name}
                    onClick={() => onSelectLocation(entry.locationName)}
                    sx={{ py: 0.5, display: 'flex' }}
                  >
                    <Avatar
                      src={visuals.portrait}
                      sx={{
                        width: 32,
                        height: 32,
                        mr: 1.5,
                        flexShrink: 0,
                        background: 'rgb(30,30,30)',
                      }}
                    />
                    <Typography
                      style={{
                        color: relationshipTextColour[entry.relationship],
                      }}
                      sx={{
                        alignSelf: 'center',
                      }}
                    >
                      {t(entry.character.displayName ?? entry.character.name)}
                    </Typography>
                  </MenuItem>
                );
              })}
            </React.Fragment>
          );
        })
      )}
    </MenuList>
  );
};

export const MapCharacterSidebar: React.FC<MapCharacterSidebarProps> = ({
  nodes,
  reactFlowRef,
  unlockedLocations,
  hideUI,
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  if (hideUI) {
    return null;
  }

  const handleClose = () => setAnchorEl(null);

  const panToCharacter = (locationName: string) => {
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
        top: 58,
        zIndex: 10,
        pointerEvents: 'auto',
      }}
    >
      <GameIconButton
        clickSfx="Select"
        tooltip={t('Find Character')}
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        <PeopleAltIcon />
      </GameIconButton>

      <Popover
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        sx={{ mt: 0.5 }}
      >
        <MapCharacterMenu unlockedLocations={unlockedLocations} onSelectLocation={panToCharacter} />
      </Popover>
    </Box>
  );
};
