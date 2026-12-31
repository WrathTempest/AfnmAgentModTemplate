import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { useTutorialSurface } from '../../components/tutorial/tutorialContext';
import React, { useCallback, useMemo, useState } from 'react';
import { Box, TextField, Typography } from '@mui/material';
import { Edit } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { setManifestationFocus, setManifestationName } from '../../store/slices/breakthroughSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { t } from '../../util/translation';
import { lifeformMap } from '../../data/life/forms/forms';
import { worldAspectMap } from '../../data/life/worldAspects';
import { locationMap } from '../../data/locations/locations';
import MemoBackgroundImage from '../../components/mui/BackgroundImage';
import { ASPECTS, ASPECT_COLOUR, ASPECT_GLOW } from '../../data/life/manifestationAspects';
import { AspectOrb } from './manifestation/AspectOrb';
import { DiaryPanel } from './manifestation/DiaryPanel';
import type { ManifestationAspect } from '../../types/breakthrough';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { lifeManifestAspects } from '../../data/tutorial/tutorialIds';
import { getFigmentCustomIdleUrl } from '../../util/getFigmentCustomImages';

const ORB_SIZE = 130;
const ORBIT_RADIUS = 250;

const ORB_POSITIONS: Record<ManifestationAspect, { x: number; y: number }> = {
  creativity: { x: 0, y: -ORBIT_RADIUS },
  empathy: {
    x: -ORBIT_RADIUS * Math.cos(Math.PI / 5.5),
    y: ORBIT_RADIUS * Math.sin(Math.PI / 5.5),
  },
  agency: {
    x: ORBIT_RADIUS * Math.cos(Math.PI / 5.5),
    y: ORBIT_RADIUS * Math.sin(Math.PI / 5.5),
  },
};

export const ManifestationTab: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const manifestation = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.manifestation,
  );
  const figment = useSelector((state: RootState) => {
    const lf = state.breakthrough.lifeFlourishing;
    if (!lf?.manifestation) return null;
    return lf.storedFigments.find((f) => f.id === lf.manifestation?.figmentId) ?? null;
  });
  const worldAspectId = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.worldAspectId,
  );
  useTutorialSurface(manifestation ? tutorialContexts.lifeManifestation : undefined, 0);

  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState('');

  const startEdit = useCallback(() => {
    if (!manifestation) return;
    setDraftName(manifestation.name);
    setEditing(true);
  }, [manifestation]);

  const commitEdit = useCallback(() => {
    const next = draftName.trim();
    if (next) dispatch(setManifestationName(next));
    setEditing(false);
  }, [draftName, dispatch]);

  const handleFocus = useCallback(
    (aspect: ManifestationAspect) => {
      if (!manifestation) return;
      if (manifestation.focus === aspect) return;
      playSfx('Confirm');
      dispatch(setManifestationFocus(aspect));
    },
    [dispatch, manifestation, playSfx],
  );

  const primaryForm = useMemo(() => {
    if (!figment?.primarySpecies) return null;
    return lifeformMap[figment.primarySpecies] ?? null;
  }, [figment]);

  const aspect = worldAspectId ? worldAspectMap[worldAspectId] : undefined;
  const backdrop = aspect ? locationMap[aspect.location] : undefined;
  const currentLocation = manifestation ? locationMap[manifestation.locationName] : undefined;

  if (!manifestation || !figment || !primaryForm || !backdrop) {
    return null;
  }

  const focusColour = ASPECT_COLOUR[manifestation.focus];
  const focusGlow = ASPECT_GLOW[manifestation.focus];
  const aspectValues: Record<ManifestationAspect, number> = {
    creativity: manifestation.creativity,
    empathy: manifestation.empathy,
    agency: manifestation.agency,
  };

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <GameFlowBinding flow={() => defineGameFlow(
        z.object({ name: z.string().trim().min(1).max(100), focus: z.enum(['creativity', 'empathy', 'agency']) }).strict(),
        {
          name: 'configure_manifestation',
          description: 'Set the manifestation name and focus together.',
          priority: 0,
          state: { name: manifestation.name, focus: manifestation.focus, ...aspectValues },
          options: ASPECTS.map(aspect => ({ id: aspect })),
          plan: input => ({ summary: input, commit: () => {
            dispatch(setManifestationName(input.name));
            handleFocus(input.focus);
            setEditing(false);
          } }),
        },
      )} />
      {/* Aspect backdrop (same as Life tab) */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0.18,
          maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 20%, rgba(0,0,0,0.2) 70%)',
        }}
      >
        <MemoBackgroundImage image={backdrop.image} screenEffect={backdrop.screenEffect} />
      </Box>

      {/* Central radial composition */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 540,
          height: 540,
          zIndex: 4,
        }}
      >
        {/* Decorative orbital ring */}
        <Box
          sx={{
            position: 'absolute',
            inset: 30,
            borderRadius: '50%',
            opacity: 0.4,
            transition: 'border-color 0.6s ease, box-shadow 0.6s ease',
            pointerEvents: 'none',
          }}
          style={{
            border: `1px solid ${focusColour}`,
            boxShadow: `0 0 30px ${focusGlow}, inset 0 0 30px ${focusGlow}`,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 60,
            borderRadius: '50%',
            border: '1px solid rgba(220, 180, 100, 0.25)',
            pointerEvents: 'none',
          }}
        />

        {/* Filaments from orbs to portrait */}
        <svg
          width="540"
          height="540"
          viewBox="-270 -270 540 540"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
          }}
        >
          {ASPECTS.map((a) => {
            const pos = ORB_POSITIONS[a];
            const colour = ASPECT_COLOUR[a];
            const ratio = aspectValues[a] / 100;
            const opacity = 0.25 + 0.55 * ratio;
            const isFocused = manifestation.focus === a;
            return (
              <line
                key={a}
                x1={pos.x}
                y1={pos.y}
                x2={0}
                y2={0}
                stroke={colour}
                strokeWidth={isFocused ? 1.5 : 1}
                opacity={opacity}
                style={{
                  filter: isFocused ? `drop-shadow(0 0 6px ${colour})` : undefined,
                  transition: 'opacity 0.4s ease, stroke-width 0.4s ease',
                }}
              />
            );
          })}
        </svg>

        {/* Portrait disc */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 200,
            height: 200,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 50% 30%, rgba(20, 14, 28, 0.7), rgba(0, 0, 0, 0.95))',
            overflow: 'hidden',
            transition: 'border-color 0.6s ease, box-shadow 0.6s ease',
          }}
          style={{
            border: `4px solid ${focusColour}`,
            boxShadow: `0 0 32px ${focusGlow}, inset 0 0 18px rgba(0, 0, 0, 0.55)`,
          }}
        >
          <Box
            component="img"
            src={getFigmentCustomIdleUrl(figment.customImages) ?? primaryForm.image}
            alt={manifestation.name}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transformOrigin: 'bottom center',
              animation: 'manifestBreath 5s ease-in-out infinite',
              '@keyframes manifestBreath': {
                '0%, 100%': { transform: 'scale(1)' },
                '50%': { transform: 'scale(1.02)' },
              },
            }}
          />
        </Box>

        {/* Aspect orbs at triangle apex points */}
        {ASPECTS.map((a, idx) => {
          const pos = ORB_POSITIONS[a];
          const orbEl = (
            <Box
              key={a}
              sx={{
                position: 'absolute',
                transform: 'translate(-50%, -50%)',
              }}
              style={{
                top: `calc(50% + ${pos.y}px)`,
                left: `calc(50% + ${pos.x}px)`,
              }}
            >
              <AspectOrb
                aspect={a}
                value={aspectValues[a]}
                focused={manifestation.focus === a}
                size={ORB_SIZE}
                onClick={() => handleFocus(a)}
              />
            </Box>
          );
          // Highlight the first orb for the manifestation tutorial's aspect step.
          return idx === 0 ? (
            <TutorialWrapper key={a} elementId={lifeManifestAspects}>
              {orbEl}
            </TutorialWrapper>
          ) : (
            orbEl
          );
        })}
      </Box>

      {/* Name banner under composition */}
      <Box
        sx={{
          position: 'absolute',
          top: 'calc(50% + 290px)',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 5,
          textAlign: 'center',
          minWidth: 360,
        }}
      >
        {editing ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
            }}
          >
            <TextField
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              autoFocus
              onBlur={commitEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitEdit();
                if (e.key === 'Escape') setEditing(false);
              }}
              size="small"
              sx={{
                input: {
                  fontFamily: 'fancyFont',
                  fontSize: '180%',
                  textAlign: 'center',
                  color: '#fff5d6',
                },
              }}
            />
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
            }}
          >
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '220%',
                color: '#fff5d6',
                letterSpacing: '3px',
              }}
              style={{
                textShadow: `0 0 14px ${focusGlow}, 0 2px 4px #000`,
              }}
            >
              {manifestation.name}
            </Typography>
            <GameIconButton
              onClick={startEdit}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ width: 32, height: 32 }}
              tooltip={t('Rename')}
            >
              <Edit fontSize="small" />
            </GameIconButton>
          </Box>
        )}

        {currentLocation && (
          <Typography
            sx={{
              fontSize: '110%',
              color: '#c9a86a',
              opacity: 0.9,
              fontFamily: 'fancyFont',
              letterSpacing: '1.5px',
              textShadow: '0 1px 2px #000',
              mt: 0.5,
            }}
          >
            {parseTooltipLine(
              t('Developing <name>{focus}</name> at <name>{location}</name>', {
                focus: t(
                  manifestation.focus.charAt(0).toUpperCase() + manifestation.focus.slice(1),
                ),
                location: t(currentLocation.displayName ?? currentLocation.name),
              }),
            )}
          </Typography>
        )}
      </Box>

      {/* Diary scroll panel */}
      <DiaryPanel log={manifestation.log} manifestationName={manifestation.name} />
    </Box>
  );
};
