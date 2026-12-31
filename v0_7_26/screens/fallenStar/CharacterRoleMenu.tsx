import { cssVariableStyle } from '../../util/inlineStyles';
import React from 'react';
import { Menu, MenuItem, Divider, Box, Avatar, Typography, useTheme } from '@mui/material';
import { Character } from '../../types/character';
import { Buff } from '../../types';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import { GameLocation } from '../../types/location';

interface CharacterRoleMenuProps {
  anchorEl: HTMLElement | null;
  selectedCharacterName: string | null;
  raidParty: Character[];
  counteringCharacters: Character[];
  slicedBuffs: Buff[];
  characterBuffMap: Record<string, number>;
  getLocationCharacters: (location: GameLocation) => { character: Character }[];
  currentLocation: GameLocation;
  onClose: () => void;
  onAddToRaidParty: (character: Character) => void;
  onAddToCountering: (character: Character, buffIndex: number) => void;
  onRemoveFromRaid: (character: Character) => void;
}

export const CharacterRoleMenu: React.FC<CharacterRoleMenuProps> = ({
  anchorEl,
  selectedCharacterName,
  raidParty,
  counteringCharacters,
  slicedBuffs,
  characterBuffMap,
  getLocationCharacters,
  currentLocation,
  onClose,
  onAddToRaidParty,
  onAddToCountering,
  onRemoveFromRaid,
}) => {
  const playSfx = usePlaySfx();
  const theme = useTheme();
  const selectedCharacter = selectedCharacterName
    ? getLocationCharacters(currentLocation).find(
        (entry) => entry.character.name === selectedCharacterName,
      )?.character
    : undefined;

  const handleAddToRaidParty = () => {
    const character = getLocationCharacters(currentLocation).find(
      (c) => c.character.name === selectedCharacterName,
    )?.character;

    if (character) {
      onAddToRaidParty(character);
      playSfx('Confirm');
    }
    onClose();
  };

  const handleAddToCountering = (buffIndex: number) => {
    const character = getLocationCharacters(currentLocation).find(
      (c) => c.character.name === selectedCharacterName,
    )?.character;

    if (character) {
      onAddToCountering(character, buffIndex);
      playSfx('Confirm');
    }
    onClose();
  };

  const handleRemoveFromRaid = () => {
    const character = getLocationCharacters(currentLocation).find(
      (c) => c.character.name === selectedCharacterName,
    )?.character;

    if (character) {
      onRemoveFromRaid(character);
      playSfx('Cancel');
    }
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            backgroundColor:
              theme.palette.mode === 'dark'
                ? 'rgba(42, 37, 32, 0.95)'
                : 'rgba(243, 238, 226, 0.95)',
            border: '2px outset gold',
            borderRadius: '8px',
          },
        },
      }}
    >
      {selectedCharacterName && (
        <>
          {!raidParty.some((e) => e.name === selectedCharacterName) && (
            <>
              <MenuItem
                onClick={handleAddToRaidParty}
                sx={{
                  color: 'var(--afnm-characterrolemenu-1-0)',
                  '&:hover': {
                    backgroundColor: 'var(--afnm-characterrolemenu-1-1)',
                  },
                }}
                style={cssVariableStyle({
                  '--afnm-characterrolemenu-1-0': theme.palette.text.primary,
                  '--afnm-characterrolemenu-1-1':
                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                })}
              >
                <Typography
                  style={{
                    color: theme.palette.text.primary,
                  }}
                  sx={{
                    fontSize: '110%',
                  }}
                >
                  {t('Provide Combat Aid')}
                </Typography>
              </MenuItem>

              <Divider sx={{ backgroundColor: 'rgba(100, 100, 100, 0.3)' }} />
            </>
          )}

          {slicedBuffs.map((buff, index) => {
            if (selectedCharacter?.fallenStarRaid?.canCounterBuffs === false) return null;

            const isAlreadyCountered = Object.values(characterBuffMap).includes(index);
            return (
              <MenuItem
                key={`${buff.name}-${index}`}
                disabled={isAlreadyCountered}
                onClick={() => handleAddToCountering(index)}
                sx={{
                  color: 'var(--afnm-characterrolemenu-4-0)',
                  '&:hover': {
                    backgroundColor: 'var(--afnm-characterrolemenu-4-1)',
                  },
                }}
                style={cssVariableStyle({
                  '--afnm-characterrolemenu-4-0': isAlreadyCountered
                    ? theme.palette.text.disabled
                    : theme.palette.text.primary,
                  '--afnm-characterrolemenu-4-1': isAlreadyCountered
                    ? 'transparent'
                    : theme.palette.mode === 'dark'
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(0,0,0,0.1)',
                })}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Avatar
                    src={buff.icon}
                    sx={{
                      width: '24px',
                      height: '24px',
                    }}
                    style={{
                      opacity: isAlreadyCountered ? 0.3 : 1,
                      filter: isAlreadyCountered ? 'grayscale(100%)' : 'none',
                    }}
                  />
                  <Typography
                    style={{
                      color: isAlreadyCountered
                        ? theme.palette.text.disabled
                        : theme.palette.text.primary,
                    }}
                    sx={{
                      fontSize: '110%',
                    }}
                  >
                    {t('Counter: {buff}', {
                      buff: t(buff.displayName ?? buff.name),
                    })}{' '}
                    {isAlreadyCountered ? t('(Already countered)') : ''}
                  </Typography>
                </Box>
              </MenuItem>
            );
          })}

          {(raidParty.some((e) => e.name === selectedCharacterName) ||
            counteringCharacters.some((e) => e.name === selectedCharacterName)) && (
            <>
              <Divider sx={{ backgroundColor: 'rgba(100, 100, 100, 0.3)' }} />

              <MenuItem
                onClick={handleRemoveFromRaid}
                sx={{
                  color: 'var(--afnm-characterrolemenu-9-0)',
                  '&:hover': {
                    backgroundColor: 'var(--afnm-characterrolemenu-9-1)',
                  },
                }}
                style={cssVariableStyle({
                  '--afnm-characterrolemenu-9-0': theme.palette.text.primary,
                  '--afnm-characterrolemenu-9-1':
                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                })}
              >
                <Typography
                  style={{
                    color: theme.palette.text.primary,
                  }}
                  sx={{
                    fontSize: '110%',
                  }}
                >
                  {t('Remove from Raid')}
                </Typography>
              </MenuItem>
            </>
          )}
        </>
      )}
    </Menu>
  );
};
