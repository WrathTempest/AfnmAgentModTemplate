import React, { useState } from 'react';
import { Box, Collapse, Divider, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { characterMap } from '../../data/characters/characters';
import {
  buildManifestationCharacter,
  MANIFESTATION_CHARACTER_NAME,
} from '../../util/buildManifestationCharacter';
import type { Character } from '../../types/character';
import { CharacterTooltip } from '../tooltip/CharacterTooltip';
import { GameTooltip } from '../tooltip/GameTooltip';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { t } from '../../util/translation';
import { resolveHistoryText } from '../../util/eventHistoryText';
import type { HistoryItem, PersistentEventLogEntry } from '../../types/reduxState';
import type { PlayerEntity } from '../../types/entity';
import type { SectState } from '../../types/sect';
import { resolveGeneratedSectCharacter } from '../../util/sectWorldCharacters';
import EventTooltipWrapper from '../../screens/event/EventTooltipWrapper';

interface HistoryItemRowProps {
  item: HistoryItem;
  characters: RootState['characters'];
  manifestationCharacter: Character | null;
  player: PlayerEntity;
  location: string;
  nameOverride?: string;
  sect: SectState;
}

const HistoryItemRow: React.FC<HistoryItemRowProps> = ({
  item,
  characters,
  manifestationCharacter,
  player,
  location,
  nameOverride,
  sect,
}) => {
  if (item.character) {
    const character =
      item.character === MANIFESTATION_CHARACTER_NAME
        ? (manifestationCharacter ?? undefined)
        : (characterMap[item.character] ?? resolveGeneratedSectCharacter(sect, item.character));
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          mt: 1.5
        }}>
        {character && (
          <GameTooltip
            provider={() => (
              <CharacterTooltip
                character={character}
                charactersData={characters}
                location={location}
                nameOverride={nameOverride}
              />
            )}
          >
            <Box
              sx={[{
                width: "50px",
                height: "50px",
                minWidth: "50px",
                minHeight: "50px",
                position: "relative",
                mr: 1
              }, (theme) => ({
                background:
                  theme.palette.mode === 'dark' ? 'rgba(40,40,30,0.6)' : 'rgba(240,240,230,0.6)',
                overflow: 'hidden',
                borderRadius: '100px',
                border: '3px outset gold',
              })]}>
              <Box
                component="img"
                src={character.portrait}
                sx={{
                  position: "absolute",
                  width: "100%",
                  height: "100%"
                }} />
            </Box>
          </GameTooltip>
        )}
        <EventTooltipWrapper historyItem={item}>
          <Typography
            sx={{
              mt: 0.5,
              fontSize: "105%"
            }}>
            {parseTooltipLine(resolveHistoryText(item.text, player))}
          </Typography>
        </EventTooltipWrapper>
      </Box>
    );
  }

  return (
    <EventTooltipWrapper historyItem={item}>
      <Typography
        sx={{
          mt: 1.5,
          fontSize: "105%",
          opacity: 0.85
        }}>
        {parseTooltipLine(resolveHistoryText(item.text, player))}
      </Typography>
    </EventTooltipWrapper>
  );
};

interface EventEntryProps {
  entry: PersistentEventLogEntry;
  characters: RootState['characters'];
  manifestationCharacter: Character | null;
  player: PlayerEntity;
  index: number;
  location: string;
  sect: SectState;
}

const EventEntry: React.FC<EventEntryProps> = ({
  entry,
  characters,
  manifestationCharacter,
  player,
  index,
  location,
  sect,
}) => {
  const [expanded, setExpanded] = useState(index === 0);

  const dateLabel = t('Year {year}, Month {month}, Day {day}', {
    year: String(entry.year),
    month: String(entry.month),
    day: String(entry.day),
  });

  return (
    <Box
      sx={[{
        mb: 1
      }, (theme) => ({
        border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(212,175,55,0.3)' : 'rgba(120,80,0,0.3)'}`,
        borderRadius: 1,
        overflow: 'hidden',
      })]}>
      <Box
        role="button"
        tabIndex={0}
        onClick={() => setExpanded((v) => !v)}
        sx={[{
          display: "flex",
          alignItems: "center",
          px: 2,
          py: 1
        }, (theme) => ({
          cursor: 'pointer',
          background:
            theme.palette.mode === 'dark' ? 'rgba(40,35,20,0.8)' : 'rgba(245,235,200,0.8)',
          userSelect: 'none',
          '&:hover': {
            background:
              theme.palette.mode === 'dark' ? 'rgba(60,50,25,0.9)' : 'rgba(235,220,170,0.9)',
          },
        })]}>
        <Typography
          sx={[{
            fontSize: "90%"
          }, (theme) => ({
            color: theme.palette.mode === 'dark' ? 'rgba(212,175,55,0.9)' : 'rgba(100,65,0,0.9)',
            flexGrow: 1,
          })]}>
          {dateLabel}
        </Typography>
        <Typography
          sx={[{
            fontSize: "80%"
          }, (theme) => ({
            color: theme.palette.mode === 'dark' ? 'rgba(180,160,100,0.7)' : 'rgba(120,90,30,0.7)',
          })]}>
          {expanded ? '▲' : '▼'}
        </Typography>
      </Box>
      <Collapse in={expanded}>
        <Box
          sx={{
            px: 2,
            pb: 2
          }}>
          {entry.history.map((item, i) => (
            <HistoryItemRow
              key={i}
              item={item}
              characters={characters}
              manifestationCharacter={manifestationCharacter}
              player={player}
              location={location}
              nameOverride={typeof item.nameOverride === 'string' ? item.nameOverride : undefined}
              sect={sect}
            />
          ))}
        </Box>
      </Collapse>
    </Box>
  );
};

export const HistoryLogComponent: React.FC = () => {
  const persistentEventLog = useSelector((state: RootState) => state.gameEvent.persistentEventLog);
  const characters = useSelector((state: RootState) => state.characters);
  const player = useSelector((state: RootState) => state.player.player);
  const currentLocation = useSelector((state: RootState) => state.location.current);
  const sect = useSelector((state: RootState) => state.sect);
  const manifestation = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.manifestation,
  );
  const manifestationFigment = useSelector((state: RootState) =>
    state.breakthrough.lifeFlourishing?.storedFigments.find(
      (f) => f.id === state.breakthrough.lifeFlourishing?.manifestation?.figmentId,
    ),
  );
  const manifestationCharacter = manifestation
    ? buildManifestationCharacter(manifestation, manifestationFigment)
    : null;

  if (!persistentEventLog?.length) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexGrow: 1,
          p: 4
        }}>
        <Typography sx={{ opacity: 0.6 }}>{t('No history yet.')}</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        p: 2
      }}>
      <Divider sx={{ mb: 2 }} />
      {persistentEventLog.map((entry, i) => (
        <EventEntry
          key={`${entry.year}-${entry.month}-${entry.day}-${i}`}
          entry={entry}
          characters={characters}
          manifestationCharacter={manifestationCharacter}
          player={player}
          index={i}
          location={currentLocation}
          sect={sect}
        />
      ))}
    </Box>
  );
};
