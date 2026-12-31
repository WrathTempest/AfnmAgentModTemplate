import React from 'react';
import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { CharacterTooltip } from '../../components/tooltip/CharacterTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { characterMap } from '../../data/characters/characters';
import {
  buildManifestationCharacter,
  MANIFESTATION_CHARACTER_NAME,
} from '../../util/buildManifestationCharacter';
import type { RootState } from '../../store';
import type { HistoryItem } from '../../types/reduxState';
import useEventData from './useEventData';
import EventTooltipWrapper from './EventTooltipWrapper';
import { resolveHistoryText } from '../../util/eventHistoryText';
import { resolveGeneratedSectCharacter } from '../../util/sectWorldCharacters';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { useGameFlags } from '../../components/hooks/useGameFlags';

const EventHistoryComponent: React.FC<{ historyItems?: readonly HistoryItem[] }> = ({
  historyItems,
}) => {
  const { flags } = useGameFlags();
  const { eventData, characters, player } = useEventData();
  const currentLocation = useSelector((state: RootState) => state.location.current);
  const manifestation = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.manifestation,
  );
  const manifestationFigment = useSelector((state: RootState) =>
    state.breakthrough.lifeFlourishing?.storedFigments.find(
      (f) => f.id === state.breakthrough.lifeFlourishing?.manifestation?.figmentId,
    ),
  );
  const sect = useSelector((state: RootState) => state.sect);

  return (
    <>
      {(historyItems ?? eventData.textHistory).map((e, i) => {
        if (e.character) {
          const character =
            e.character === MANIFESTATION_CHARACTER_NAME && manifestation
              ? buildManifestationCharacter(manifestation, manifestationFigment)
              : (characterMap[e.character] ?? resolveGeneratedSectCharacter(sect, e.character));
          if (!character) {
            return (
              <EventTooltipWrapper key={i} historyItem={e}>
                <Typography
                  sx={{
                    mt: 3,
                    mx: 1,
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(resolveHistoryText(e.text, player))}
                </Typography>
              </EventTooltipWrapper>
            );
          }

          const portrait = (
            <Box
              sx={{
                mt: 1,
                width: '75px',
                height: '75px',
                minWidth: '75px',
                minHeight: '75px',
                position: 'relative',
                background: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(40,40,30,0.6)' : 'rgba(240,240,230,0.6)',
                overflow: 'hidden',
                borderRadius: '100px',
                border: '5px outset gold',
              }}
            >
              <Box
                component="img"
                src={getCharacterVisuals(character, flags).portrait}
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                }}
              />
            </Box>
          );
          return (
            <Box
              key={i}
              sx={{
                display: 'flex',
              }}
            >
              {e.hideRealm ? (
                portrait
              ) : (
                <GameTooltip
                  provider={() => (
                    <CharacterTooltip
                      character={character}
                      charactersData={characters}
                      location={currentLocation}
                      nameOverride={typeof e.nameOverride === 'string' ? e.nameOverride : undefined}
                    />
                  )}
                >
                  {portrait}
                </GameTooltip>
              )}
              <EventTooltipWrapper historyItem={e}>
                <Typography
                  sx={{
                    mt: 3,
                    mx: 1,
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(resolveHistoryText(e.text, player))}
                </Typography>
              </EventTooltipWrapper>
            </Box>
          );
        }

        return (
          <EventTooltipWrapper key={i} historyItem={e}>
            <Typography
              sx={{
                mt: 3,
                mx: 1,
                fontSize: '120%',
              }}
            >
              {parseTooltipLine(resolveHistoryText(e.text, player))}
            </Typography>
          </EventTooltipWrapper>
        );
      })}
    </>
  );
};

export default EventHistoryComponent;
