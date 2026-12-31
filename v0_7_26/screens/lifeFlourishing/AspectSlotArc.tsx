import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { cssVariableStyle, inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { setSlottedAspect } from '../../store/slices/breakthroughSlice';
import { minorAspects } from '../../data/life/minorAspects';
import { locationMap } from '../../data/locations/locations';
import { worldAspectMap } from '../../data/life/worldAspects';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import { formatEssenceRate } from '../../util/formatEssenceRate';
import { Close } from '@mui/icons-material';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { minorAspectSlots } from '../../data/tutorial/tutorialIds';

const SLOT_SIZE = 76;

/**
 * The three minor aspect slots arrayed in a shallow arc below the main aspect
 * icon on the World tab. Each slot can hold any unlocked aspect (major or
 * minor). Clicking an empty slot opens a popover of unlocked aspects;
 * clicking a filled slot offers to clear it.
 */
export const AspectSlotArc: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const slottedRaw = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.slottedAspectIds,
  );
  const unlockedMinor =
    useSelector((state: RootState) => state.breakthrough.lifeFlourishing?.unlockedMinorAspectIds) ??
    [];
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);

  // Always render three slots, even on saves predating the always-on layout.
  const slotted: (string | undefined)[] = (() => {
    const base = slottedRaw ?? [];
    const out: (string | undefined)[] = [...base];
    while (out.length < 3) out.push(undefined);
    return out.slice(0, 3);
  })();

  // Only minor aspects can be slotted; major aspects are not offered. An aspect
  // already slotted in another slot is hidden so it cannot be chosen twice.
  const choices = minorAspects.filter(
    (m) =>
      unlockedMinor.includes(m.id) &&
      !slotted.some((id, index) => id === m.id && index !== pickerSlot),
  );

  const handleSlotClick = (index: number) => {
    const current = slotted[index];
    if (current) {
      // Filled slot: clear it.
      playSfx('Cancel');
      dispatch(setSlottedAspect({ slotIndex: index, aspectId: undefined }));
      return;
    }
    playSfx('ChangeTab');
    setPickerSlot(index);
  };

  const handlePick = (aspectId: string) => {
    if (pickerSlot === null) return;
    playSfx('Confirm');
    dispatch(setSlottedAspect({ slotIndex: pickerSlot, aspectId }));
    setPickerSlot(null);
  };

  const aspectFlow = () => defineGameFlow(z.object({ slots: z.array(z.string().nullable()).length(3) }).strict(), {
    name: 'configure_minor_aspects',
    description: 'Set all three minor aspect slots together. Use null for an empty slot. Only unlocked minor aspects can be assigned, each at most once.',
    priority: 0,
    state: { slots: slotted.map(id => id ?? null), availableSlots: slottedRaw?.length ?? 0 },
    options: minorAspects.filter(aspect => unlockedMinor.includes(aspect.id)).map(aspect => ({ id: aspect.id, name: t(aspect.displayName), generation: aspect.essenceGeneration })),
    plan(input) {
      const seen = new Set<string>();
      for (const [index, id] of input.slots.entries()) {
        if (id === null) continue;
        if (index >= (slottedRaw?.length ?? 0)) throw new Error('Aspect slot unavailable.');
        if (seen.has(id) || !unlockedMinor.includes(id) || !minorAspects.some(aspect => aspect.id === id)) throw new Error('Aspect locked, unknown or repeated.');
        seen.add(id);
      }
      return { summary: input, commit: () => {
        for (let slotIndex = 0; slotIndex < 3; slotIndex++) dispatch(setSlottedAspect({ slotIndex, aspectId: undefined }));
        input.slots.forEach((id, slotIndex) => { if (id) dispatch(setSlottedAspect({ slotIndex, aspectId: id })); });
        setPickerSlot(null);
        playSfx('Confirm');
      } };
    },
  });

  // Three absolute slot positions, arranged as an arc around the central
  // Expand button so none of them collide with it. Slot 0 sits left of the
  // button, slot 1 directly below it, slot 2 to the right.
  const SLOT_POSITIONS: { x: number; y: number }[] = [
    { x: -135, y: 230 },
    { x: 135, y: 230 },
  ];

  return (
    <>
      <GameFlowBinding flow={aspectFlow} />
      {slotted.map((aspectId, i) => {
        const pos = SLOT_POSITIONS[i] ?? SLOT_POSITIONS[SLOT_POSITIONS.length - 1];
        const aspect = aspectId ? worldAspectMap[aspectId] : undefined;
        const location = aspect ? locationMap[aspect.location] : undefined;
        const slotEl = (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              zIndex: 9,
            }}
            style={{
              transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  {aspect ? (
                    <>
                      <Typography
                        sx={{
                          fontSize: "130%",
                          fontFamily: "fancyFont",
                          color: "#f3e3b8"
                        }}>
                        {typeof aspect.displayName === 'string'
                          ? t(aspect.displayName)
                          : t(aspect.displayName)}
                      </Typography>
                      {aspect.essenceGeneration.map((g) => (
                        <Typography key={g.essence} sx={{
                          fontSize: "100%"
                        }}>
                          {formatEssenceRate(g)}
                        </Typography>
                      ))}
                      <Typography
                        sx={{
                          fontSize: "95%",
                          color: "#c9a86a",
                          mt: 1
                        }}>
                        {t('Click to remove the minor world aspect.')}
                      </Typography>
                    </>
                  ) : (
                    <Typography sx={{
                      fontSize: "120%"
                    }}>
                      {t('Click to assign a minor world aspect.')}
                    </Typography>
                  )}
                </GameTooltipBox>
              )}
            >
              <Box
                role="button"
                tabIndex={0}
                onClick={() => handleSlotClick(i)}
                sx={{
                  borderRadius: '50%',
                  cursor: 'pointer',
                  boxShadow: 'var(--afnm-aspectslotarc-7-2)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.08)',
                    boxShadow: 'var(--afnm-aspectslotarc-7-3)',
                  },
                }}
                style={cssVariableStyle({
                  width: inlineCssLength(inlineDimension(SLOT_SIZE)),
                  height: inlineCssLength(inlineDimension(SLOT_SIZE)),
                  '--afnm-aspectslotarc-7-2': aspect
                    ? 'inset 0 0 12px rgba(0, 0, 0, 0.55), 0 0 12px rgba(255, 210, 120, 0.4)'
                    : 'inset 0 0 8px rgba(0, 0, 0, 0.4)',
                  '--afnm-aspectslotarc-7-3': aspect
                    ? '0 0 18px rgba(255, 210, 120, 0.7)'
                    : '0 0 10px rgba(220, 180, 100, 0.5)',
                  border: aspect
                    ? '2px solid rgba(220, 180, 100, 0.8)'
                    : '2px dashed rgba(220, 180, 100, 0.3)',
                  background: location
                    ? `center / cover url(${location.icon})`
                    : 'rgba(0, 0, 0, 0.4)',
                })}
              >
                {!aspect && (
                  <Typography
                    sx={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'rgba(220, 180, 100, 0.6)',
                      fontFamily: 'fancyFont',
                      fontSize: '180%',
                    }}
                  >
                    +
                  </Typography>
                )}
              </Box>
            </GameTooltip>
          </Box>
        );
        // Highlight the first slot for the World tab tutorial's aspect-slot step.
        return i === 0 ? (
          <TutorialWrapper key={i} elementId={minorAspectSlots}>
            {slotEl}
          </TutorialWrapper>
        ) : (
          slotEl
        );
      })}
      {/* Picker popover */}
      {pickerSlot !== null && (
        <Box
          data-controller-modal="aspect-picker"
          role="dialog"
          aria-label={t('Select aspect')}
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 50,
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPickerSlot(null);
          }}
        >
          <GameFlowBinding flow={aspectFlow} />
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '180%',
              color: '#fff5d6',
              letterSpacing: '3px',
            }}
          >
            {t('Set a minor world aspect')}
          </Typography>
          {choices.length === 0 && (
            <Typography
              sx={{ fontSize: '110%', color: '#c9a86a', textAlign: 'center', maxWidth: 520 }}
            >
              {t('You have no minor world aspects unlocked yet.')}
            </Typography>
          )}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 2,
              maxWidth: 720,
            }}
          >
            {choices.map((c) => {
              const location = locationMap[c.location];
              return (
                <Box
                  role="button"
                  tabIndex={0}
                  key={c.id}
                  onClick={() => handlePick(c.id)}
                  sx={{
                    width: 200,
                    padding: 1.5,
                    border: '1px solid rgba(220, 180, 100, 0.5)',
                    borderRadius: 2,
                    cursor: 'pointer',
                    background: 'rgba(20, 14, 28, 0.7)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                    '&:hover': {
                      background: 'rgba(40, 28, 56, 0.85)',
                      borderColor: 'rgba(255, 210, 120, 0.9)',
                    },
                  }}
                >
                  {location && (
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                      }}
                      style={{
                        background: `center / cover url(${location.icon})`,
                      }}
                    />
                  )}
                  <Typography sx={{ fontFamily: 'fancyFont', fontSize: '120%', color: '#fff5d6' }}>
                    {typeof c.displayName === 'string' ? t(c.displayName) : t(c.displayName)}
                  </Typography>
                  {c.essenceGeneration.map((g) => (
                    <Typography
                      key={g.essence}
                      sx={{ fontSize: '85%', color: '#c9a86a', textAlign: 'center' }}
                    >
                      {formatEssenceRate(g)}
                    </Typography>
                  ))}
                </Box>
              );
            })}
          </Box>
          <Box
            role="button"
            data-controller-close
            aria-label={t('Close')}
            tabIndex={0} onClick={() => setPickerSlot(null)} sx={{ mt: 2, cursor: 'pointer' }}>
            <Close sx={{ color: '#c9a86a', fontSize: 36 }} />
          </Box>
        </Box>
      )}
    </>
  );
};
