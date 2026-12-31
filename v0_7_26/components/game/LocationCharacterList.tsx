import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import React, { ReactNode, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { characterMap } from '../../data/characters/characters';
import { characterButton, locationCharacterList } from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import { setSelectedCharacter } from '../../store/slices/selectedCharacterSlice';
import { Character, CharacterRelationship, relationshipBorderColour } from '../../types/character';
import { usePlaySfx } from '../audio/usePlaySfx';
import { ArcLayout } from '../mui/ArcLayout';
import { CharacterTooltip } from '../tooltip/CharacterTooltip';
import { GameTooltip } from '../tooltip/GameTooltip';
import TutorialWrapper from '../tutorial/TutorialWrapper';
import { createRelationshipCrosshatch } from '../../util/crosshatchPatterns';
import { SelectedCharacterDialog } from './characterList/SelectedCharacterDialog';
import { CharactersState } from '../../types/reduxState';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { questMap } from '../../data/quests/quests';
import { getQuestCurrentStepIndex } from '../../store/slices/questSlice';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';

interface LocationCharacterListProps {
  location: string;
  characters: { character: Character; relationship: CharacterRelationship }[];
  flags: Record<string, number>;
  canClick: boolean;
  canInteract?: boolean;
  performInteraction?: (interaction: () => void) => void;
  isArc?: boolean;
}

const LocationCharacterList: React.FC<LocationCharacterListProps> = (props) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const charactersData: CharactersState = useSelector((state: RootState) => state.characters);
  const quests = useSelector((state: RootState) => state.quests.quests);
  const questCharacterHighlights = quests.flatMap((progress) => {
    const index = getQuestCurrentStepIndex(progress, props.flags);
    const step = questMap[progress.name]?.steps[index];
    if (step?.kind === 'speakToCharacter') {
      return [{ character: step.character, pulse: false }];
    }
    return step?.kind === 'collect' && step.character
      ? [{ character: step.character, pulse: true }]
      : [];
  });
  const questCharacters = new Set(questCharacterHighlights.map(({ character }) => character));
  const pulsingQuestCharacters = new Set(
    questCharacterHighlights.filter(({ pulse }) => pulse).map(({ character }) => character),
  );
  const selectedCharacter = useSelector(
    (state: RootState) => state.selectedCharacter.selectedCharacter,
  );
  const currentLocation = useSelector((state: RootState) => state.location.current);
  const selectedLocation = useSelector(
    (state: RootState) => state.selectedLocation.selectedLocation,
  );

  // Resolve the selected character from this location's list first, so
  // synthetic characters (e.g. the player's manifestation) that are not in
  // the global characterMap still open the dialog.
  const selected = selectedCharacter
    ? (props.characters.find((e) => e.character?.name === selectedCharacter)?.character ??
      characterMap[selectedCharacter])
    : undefined;

  // Close the dialog when the selected character is no longer interactable:
  // either they have no entry, they've been defeated, or they've left this
  // location (e.g. condition became false after buying their house, or a
  // companion departed). The characterMap fallback above would otherwise
  // keep the window open and let the player re-interact with them.
  const isInLocation = props.characters.some((e) => e.character?.name === selectedCharacter);
  const selectionLocation = selectedLocation ?? currentLocation;
  const isSelectionOwner = props.location === selectionLocation;
  useEffect(() => {
    if (!selectedCharacter || !isSelectionOwner) {
      return;
    }
    const data = charactersData.characterData[selectedCharacter];
    if (!selected || data?.beaten || !isInLocation) {
      dispatch(setSelectedCharacter(undefined));
    }
  }, [selectedCharacter, selected, charactersData, isInLocation, isSelectionOwner]);

  const createCharacterComponents = (
    characters: { character: Character; relationship: CharacterRelationship }[],
  ) => {
    return characters.map((e) => {
      if (!e?.character) {
        return null;
      }

      return (
        <GameTooltip
          provider={() => (
            <CharacterTooltip
              character={e.character}
              charactersData={charactersData}
              location={props.location}
            />
          )}
        >
          <TutorialWrapper elementId={characterButton}>
            <Box
              id="character"
              style={{
                transform: props.isArc ? 'translate(-50%, -50%)' : undefined,
              }}
              sx={{
                position: 'relative',
                pointerEvents: 'all',
                zIndex: 1,
              }}
            >
              <Box
                role="button"
                data-tutorial-spotlight="ellipse"
                aria-label={e.character.name}
                onClick={
                  props.canClick
                    ? () => {
                        dispatch(setSelectedCharacter(e.character.name));
                        playSfx('ChangeTab');
                      }
                    : undefined
                }
                onMouseEnter={props.canClick ? () => playSfx('Hover') : undefined}
                data-hover-enabled={props.canClick ? 'true' : 'false'}
                style={cssVariableStyle({
                  '--afnm-locationcharacterlist-4-0': createRelationshipCrosshatch(
                    relationshipBorderColour[e.relationship],
                  ),
                  '--afnm-locationcharacterlist-4-1': `1px dotted ${relationshipBorderColour[e.relationship]}`,
                  outline: `2px solid ${relationshipBorderColour[e.relationship]}`,
                })}
                sx={{
                  position: 'relative',
                  pointerEvents: 'all',
                  overflow: 'hidden',
                  borderRadius: '50%',

                  background: `radial-gradient(
                    ellipse at center,
                    rgba(10, 6, 4, 0.95) 0%,
                    rgba(15, 10, 6, 0.93) 40%,
                    rgba(20, 13, 8, 0.92) 60%,
                    rgba(28, 18, 12, 0.9) 80%,
                    rgba(35, 22, 14, 0.88) 100%
                  ),
                  linear-gradient(180deg,
                    rgba(25, 16, 10, 0.9) 0%,
                    rgba(20, 13, 8, 0.92) 100%
                  )`,

                  border: `4px solid #d4af37`,
                  outlineOffset: '-6px',

                  boxShadow: `inset 0 2px 4px rgba(0, 0, 0, 0.3),
                    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                    inset 2px 0 4px rgba(0, 0, 0, 0.2),
                    inset -2px 0 4px rgba(0, 0, 0, 0.2),
                    0 0 8px rgba(212, 175, 55, 0.6),
                    0 0 16px rgba(212, 175, 55, 0.3),
                    0 2px 4px rgba(0, 0, 0, 0.3)`,

                  width: '85px',
                  height: '85px',
                  cursor: 'pointer',
                  userSelect: 'none',

                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: '0',
                    left: '0',
                    right: '0',
                    bottom: '0',
                    background: 'var(--afnm-locationcharacterlist-4-0)',
                    mask: `
                      radial-gradient(
                        ellipse at center,
                        transparent 0%,
                        transparent 30%,
                        black 70%,
                        black 100%
                      )
                    `,
                    WebkitMask: `
                      radial-gradient(
                        ellipse at center,
                        transparent 0%,
                        transparent 30%,
                        black 70%,
                        black 100%
                      )
                    `,
                    borderRadius: '50%',
                    pointerEvents: 'none',
                  },

                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: '3px',
                    left: '3px',
                    right: '3px',
                    bottom: '3px',
                    border: 'var(--afnm-locationcharacterlist-4-1)',
                    boxShadow: `inset 0 0 3px rgba(0, 0, 0, 0.5)`,
                    borderRadius: '50%',
                    pointerEvents: 'none',
                  },

                  '&:where([data-hover-enabled="true"]):hover': {
                    background: `radial-gradient(
                          ellipse at center,
                          rgba(25, 16, 10, 0.95) 0%,
                          rgba(35, 22, 14, 0.93) 40%,
                          rgba(40, 26, 16, 0.92) 60%,
                          rgba(45, 29, 19, 0.9) 80%,
                          rgba(50, 32, 21, 0.88) 100%
                        ),
                        linear-gradient(180deg,
                          rgba(40, 26, 16, 0.9) 0%,
                          rgba(35, 22, 14, 0.92) 100%
                        )`,
                    border: '4px solid #ffd700',
                    boxShadow: `inset 0 2px 4px rgba(0, 0, 0, 0.2),
                          inset 0 -2px 4px rgba(0, 0, 0, 0.4),
                          inset 2px 0 4px rgba(0, 0, 0, 0.15),
                          inset -2px 0 4px rgba(0, 0, 0, 0.15),
                          0 0 12px rgba(212, 175, 55, 0.8),
                          0 0 20px rgba(255, 215, 0, 0.4),
                          0 4px 8px rgba(0, 0, 0, 0.4)`,
                  },
                }}
              >
                <Box
                  component="img"
                  src={getCharacterVisuals(e.character, props.flags).portrait}
                  sx={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                  }}
                />
              </Box>
              {pulsingQuestCharacters.has(e.character.name) && (
                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    inset: '-5px',
                    border: '3px solid #ffe16b',
                    borderRadius: '50%',
                    boxShadow: '0 0 12px 4px rgba(255, 215, 0, 0.9)',
                    pointerEvents: 'none',
                    animation: 'questCharacterPulse 1.5s ease-in-out infinite',
                    '@keyframes questCharacterPulse': {
                      '0%, 100%': { opacity: 0.65, transform: 'scale(0.9)' },
                      '50%': { opacity: 1, transform: 'scale(1.08)' },
                    },
                    '@media (prefers-reduced-motion: reduce)': {
                      animation: 'none',
                      opacity: 1,
                    },
                  }}
                />
              )}
              {(charactersData.characterNotifications.includes(e.character.name) ||
                questCharacters.has(e.character.name)) && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: '-5px',
                    right: '5px',
                    pointerEvents: 'none',
                  }}
                >
                  <Typography
                    sx={{
                      color: 'red',
                      fontSize: '250%',
                      fontWeight: 600,

                      textShadow:
                        '1px 1px 0px #000, -1px 1px 0px #000, 1px -1px 0px #000, -1px -1px 0px #000',
                    }}
                  >
                    !
                  </Typography>
                </Box>
              )}
            </Box>
          </TutorialWrapper>
        </GameTooltip>
      );
    });
  };

  const createArcs = () => {
    const output: ReactNode[] = [];

    let radius = 290;
    let i = 0;
    while (i < props.characters.length) {
      const arcLength = 90 * (Math.PI / 180) * radius;
      const num = Math.floor(arcLength / 85);

      const numChars = num - 2;

      const s = i;
      const chars: {
        character: Character;
        relationship: CharacterRelationship;
      }[] = [];
      for (; i < props.characters.length && i < s + numChars; i++) {
        chars.push(props.characters[i]);
      }

      output.push(
        <ArcLayout
          radius={radius}
          angleStart={145}
          arcLength={90}
          sx={{ position: 'absolute', top: '50%', left: '50%' }}
        >
          {[<Box />, ...createCharacterComponents(chars), <Box />]}
        </ArcLayout>,
      );

      radius += 90;
    }

    return output;
  };

  return (
    <>
      <GameFlowBinding
        flow={() =>
          !props.canClick || !isSelectionOwner
            ? undefined
            : defineGameFlow(z.object({ character: z.string() }).strict(), {
                name: 'interact_with_character',
                description:
                  'Search characters currently present and open their available interactions directly.',
                priority: 0,
                state: { location: props.location },
                options: props.characters.map(({ character, relationship }) => ({
                  id: character.name,
                  relationship,
                  questRelevant: questCharacters.has(character.name),
                })),
                plan: ({ character }) => {
                  if (
                    !props.characters.some((entry) => entry.character.name === character) ||
                    charactersData.characterData[character]?.beaten
                  )
                    throw new Error('Character unavailable here.');
                  return {
                    summary: { character },
                    commit: () => {
                      dispatch(setSelectedCharacter(character));
                      playSfx('ChangeTab');
                    },
                  };
                },
              })
        }
      />
      {props.isArc ? (
        createArcs()
      ) : (
        <TutorialWrapper elementId={locationCharacterList}>
          <Box
            id="locationCharacterList"
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column-reverse',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '10px',
              mt: 1,
            }}
          >
            {createCharacterComponents(props.characters)}
          </Box>
        </TutorialWrapper>
      )}
      {selected && isSelectionOwner && (
        <SelectedCharacterDialog
          selected={selected}
          location={props.location}
          canInteract={props.canInteract}
          performInteraction={props.performInteraction}
        />
      )}
    </>
  );
};

export default React.memo(LocationCharacterList);
