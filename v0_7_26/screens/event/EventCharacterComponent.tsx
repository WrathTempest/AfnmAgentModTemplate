import React, { useState, useEffect } from 'react';
import { Box } from '@mui/material';
import { useSelector } from 'react-redux';
import { characterMap } from '../../data/characters/characters';
import useEventData from './useEventData';
import { EventCharacterSprite } from './EventCharacterSprite';
import { getEventCharacterPose, getSpeechImage } from '../../util/getCharacterVisuals';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import {
  buildManifestationCharacter,
  MANIFESTATION_CHARACTER_NAME,
} from '../../util/buildManifestationCharacter';
import type { Character, SpeechPose } from '../../types/character';
import type { RootState } from '../../store';
import { resolveGeneratedSectCharacter } from '../../util/sectWorldCharacters';

/** Brightness applied to characters that are not the active speaker. */
const DARKENED_BRIGHTNESS = 0.35;

interface ShownCharacter {
  key: string;
  pose?: SpeechPose;
}

// Keep the outgoing speaker's last expression through the slide. A new
// expression on the same character crossfades in place.
function useSpeakerTransition(key?: string, pose?: SpeechPose) {
  const [current, setCurrent] = useState<ShownCharacter>();
  const [previous, setPrevious] = useState<ShownCharacter>();

  if (key !== current?.key || pose !== current?.pose) {
    if (key !== current?.key) setPrevious(current);
    setCurrent(key !== undefined ? { key, pose } : undefined);
  }

  useEffect(() => {
    if (!previous) return;
    const timer = setTimeout(() => setPrevious(undefined), 500);
    return () => clearTimeout(timer);
  }, [previous]);

  return { current, previous };
}

const EventCharacterComponent: React.FC = () => {
  const { flags } = useGameFlags();
  const { eventData } = useEventData();
  const manifestation = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.manifestation,
  );
  const manifestationFigment = useSelector((state: RootState) =>
    state.breakthrough.lifeFlourishing?.storedFigments.find(
      (f) => f.id === state.breakthrough.lifeFlourishing?.manifestation?.figmentId,
    ),
  );
  const sect = useSelector((state: RootState) => state.sect);

  const multi = eventData.multiCharacters;
  const poseFor = (key?: string) => (key ? getEventCharacterPose(eventData, key) : undefined);

  const singleKey = multi ? undefined : eventData.character;
  const single = useSpeakerTransition(singleKey, poseFor(singleKey));
  const left = useSpeakerTransition(multi?.leftShown, poseFor(multi?.leftShown));
  const right = useSpeakerTransition(multi?.rightShown, poseFor(multi?.rightShown));

  const resolveCharacter = (characterKey: string): Character | null | undefined =>
    characterKey === MANIFESTATION_CHARACTER_NAME
      ? manifestation
        ? buildManifestationCharacter(manifestation, manifestationFigment)
        : null
      : (characterMap[characterKey] ?? resolveGeneratedSectCharacter(sect, characterKey));

  const renderCharacter = ({ key: characterKey, pose }: ShownCharacter, isExiting: boolean) => {
    const character = resolveCharacter(characterKey);
    if (!character) {
      return null;
    }
    return (
      <Box
        key={characterKey}
        style={{
          animation: `${isExiting ? 'slideOutFade' : 'slideInFade'} 0.5s ease-out forwards`,
        }}
        sx={{
          position: "fixed",
          bottom: "-20vh",
          left: "50vw",
          display: "flex",
          pointerEvents: 'none',
          opacity: 1,

          '@keyframes slideInFade': {
            from: {
              opacity: 0,
              transform: 'translate(-40%, 0) scaleX(-1)',
            },
            to: {
              opacity: 1,
              transform: 'translate(-50%, 0) scaleX(-1)',
            },
          },

          '@keyframes slideOutFade': {
            from: {
              opacity: 1,
              transform: 'translate(-50%, 0) scaleX(-1)',
            },
            to: {
              opacity: 0,
              transform: 'translate(-60%, 0) scaleX(-1)',
            },
          }
        }}>
        <EventCharacterSprite
          image={getSpeechImage(character, flags, pose)}
          scale={character.imageScale}
          active={!isExiting}
        />
      </Box>
    );
  };

  const renderSide = (
    { key: characterKey, pose }: ShownCharacter,
    side: 'left' | 'right',
    isExiting: boolean,
    isActive: boolean,
  ) => {
    const character = resolveCharacter(characterKey);
    if (!character) {
      return null;
    }
    // Left side anchored left and faces right; right side anchored right and
    // faces left, so the two groups face each other.
    const leftPos = side === 'left' ? '25vw' : '75vw';
    const enter = side === 'left' ? 'sideInLeft' : 'sideInRight';
    const exit = side === 'left' ? 'sideOutLeft' : 'sideOutRight';
    return (
      <Box
        key={`${side}-${isExiting ? 'prev' : 'cur'}-${characterKey}`}
        style={{
          filter: `brightness(${isActive ? 1 : DARKENED_BRIGHTNESS})`,
          animation: `${isExiting ? exit : enter} 0.5s ease-out forwards`,
          left: leftPos,
        }}
        sx={{
          position: "fixed",
          bottom: "-20vh",
          display: "flex",
          pointerEvents: 'none',
          transition: 'filter 0.4s ease',

          // Left group faces right (scaleX 1); right group faces left (scaleX -1).
          '@keyframes sideInLeft': {
            from: { opacity: 0, transform: 'translate(-60%, 0) scaleX(1)' },
            to: { opacity: 1, transform: 'translate(-50%, 0) scaleX(1)' },
          },

          '@keyframes sideOutLeft': {
            from: { opacity: 1, transform: 'translate(-50%, 0) scaleX(1)' },
            to: { opacity: 0, transform: 'translate(-40%, 0) scaleX(1)' },
          },

          '@keyframes sideInRight': {
            from: { opacity: 0, transform: 'translate(-40%, 0) scaleX(-1)' },
            to: { opacity: 1, transform: 'translate(-50%, 0) scaleX(-1)' },
          },

          '@keyframes sideOutRight': {
            from: { opacity: 1, transform: 'translate(-50%, 0) scaleX(-1)' },
            to: { opacity: 0, transform: 'translate(-60%, 0) scaleX(-1)' },
          }
        }}>
        <EventCharacterSprite
          image={getSpeechImage(character, flags, pose)}
          scale={character.imageScale}
          active={isActive && !isExiting}
        />
      </Box>
    );
  };

  if (multi) {
    const speaker = eventData.character;
    const leftActive = !!speaker && multi.left.includes(speaker);
    const rightActive = !!speaker && multi.right.includes(speaker);
    return (
      <>
        {left.previous && renderSide(left.previous, 'left', true, leftActive)}
        {left.current && renderSide(left.current, 'left', false, leftActive)}
        {right.previous && renderSide(right.previous, 'right', true, rightActive)}
        {right.current && renderSide(right.current, 'right', false, rightActive)}
      </>
    );
  }

  return (
    <>
      {single.previous && renderCharacter(single.previous, true)}
      {single.current && renderCharacter(single.current, false)}
    </>
  );
};

export default EventCharacterComponent;
