import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { Add } from '@mui/icons-material';
import { essenceMap } from '../../data/life/essence/essences';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { lifeEssenceSlots } from '../../data/tutorial/tutorialIds';

const EMPTY_SLOT_COLOR = 'rgba(180, 180, 200, 0.4)';

const SLOT_COUNT = 9;
const DEFAULT_RADIUS = 200;

interface EssenceSlotGridProps {
  /** Per-essence assigned tier on this figment. Each point of tier across
   *  all entries becomes one filled slot in the ring (so an essence at T3
   *  fills 3 slots, an essence at T2 fills 2, etc). */
  assignedTiers: Record<string, number>;
  /** Fired when any slot is clicked. The shared editor dialog handles
   *  the actual assignment changes, so the ring is just a visual readout
   *  with one click target. */
  onSlotClick: () => void;
  /** Distance in px from centre to each slot. Defaults to 200. */
  radius?: number;
  /** Angular gap (in degrees) at the BOTTOM of the ring where no slot is
   *  placed. Used so a secondary lifeform slot can sit there without
   *  colliding with the essence slots. Defaults to 0 (no gap, even
   *  distribution). */
  bottomGapDeg?: number;
}

interface FilledSlot {
  essenceName: string;
  /** Which tier point within this essence is this? 1, 2 or 3. */
  tierIndex: number;
}

export const EssenceSlotGrid: React.FC<EssenceSlotGridProps> = ({
  assignedTiers,
  onSlotClick,
  radius = DEFAULT_RADIUS,
  bottomGapDeg = 0,
}) => {
  // Build a flat list of filled slots, one per tier-point assigned. Then
  // pad with undefined up to SLOT_COUNT.
  const padded: (FilledSlot | undefined)[] = useMemo(() => {
    // Sort essences by tier descending, then by name, so the ring layout is
    // stable and the visually heavier essences (higher assigned tier) cluster
    // first. Within each essence the tier pips run from T1 outwards.
    const entries = Object.entries(assignedTiers)
      .filter(([, tier]) => tier > 0)
      .sort(([nameA, tierA], [nameB, tierB]) => {
        if (tierA !== tierB) return tierB - tierA;
        return nameA.localeCompare(nameB);
      });
    const filled: FilledSlot[] = [];
    entries.forEach(([essenceName, tier]) => {
      for (let i = 1; i <= tier; i++) {
        filled.push({ essenceName, tierIndex: i });
      }
    });
    return Array.from({ length: SLOT_COUNT }).map((_, i) => filled[i]);
  }, [assignedTiers]);

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
      }}
    >
      {padded.map((slot, slotIndex) => {
        let angle: number;
        if (bottomGapDeg > 0) {
          const gapRad = (bottomGapDeg * Math.PI) / 180;
          const halfGap = gapRad / 2;
          const arcRad = Math.PI * 2 - gapRad;
          const step = SLOT_COUNT > 1 ? arcRad / (SLOT_COUNT - 1) : 0;
          angle = Math.PI / 2 + halfGap + slotIndex * step;
        } else {
          angle = (slotIndex / SLOT_COUNT) * Math.PI * 2 - Math.PI / 2;
        }
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const essence = slot ? essenceMap[slot.essenceName] : undefined;
        const colour = essence?.color ?? EMPTY_SLOT_COLOR;
        const icon = essence?.icon;

        const slotEl = (
          <Box
            role="button"
            tabIndex={0}
            key={slotIndex}
            onClick={onSlotClick}
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              pointerEvents: 'auto',
              cursor: 'pointer',
            }}
            style={{
              transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
            }}
          >
            <Box
              sx={{
                position: 'relative',
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.7)',
                boxShadow: 'var(--afnm-essenceslotgrid-2-0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                '&:hover': {
                  transform: 'scale(1.08)',
                  boxShadow: 'var(--afnm-essenceslotgrid-2-1)',
                },
              }}
              style={cssVariableStyle({
                '--afnm-essenceslotgrid-2-0': slot ? `0 0 14px ${colour}` : 'none',
                '--afnm-essenceslotgrid-2-1': slot
                  ? `0 0 22px ${colour}`
                  : `0 0 14px rgba(220, 180, 100, 0.4)`,
                border: slot ? `2px solid ${colour}` : `2px dashed ${colour}`,
              })}
            >
              {slot && icon ? (
                <>
                  <Box
                    component="img"
                    src={icon}
                    sx={{
                      width: '70%',
                      height: '70%',
                      objectFit: 'contain',
                    }}
                    style={{
                      filter: `drop-shadow(0 0 4px ${colour})`,
                    }}
                  />
                  <Typography
                    sx={{
                      position: 'absolute',
                      bottom: -2,
                      right: -2,
                      fontFamily: 'fancyFont',
                      fontSize: '70%',
                      background: 'rgba(0,0,0,0.85)',
                      borderRadius: '50%',
                      width: 16,
                      height: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      lineHeight: 1,
                    }}
                    style={{
                      color: colour,
                      border: `1px solid ${colour}`,
                    }}
                  >
                    {slot.tierIndex}
                  </Typography>
                </>
              ) : (
                <Add
                  sx={{ fontSize: 22 }}
                  style={{
                    color: colour,
                  }}
                />
              )}
            </Box>
          </Box>
        );
        // Highlight the first slot for the Life tab tutorial's essence step.
        return slotIndex === 0 ? (
          <TutorialWrapper key={slotIndex} elementId={lifeEssenceSlots}>
            {slotEl}
          </TutorialWrapper>
        ) : (
          slotEl
        );
      })}
    </Box>
  );
};
