import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import { PendingEssenceBubble } from './PendingEssenceBubble';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { Item } from '../../types';
import { getFullItem } from '../../util/getFullItem';

export interface EssenceClusterBubble {
  essenceItemName: string;
  index: number;
}

/** Real per-type totals, used for the tooltip breakdown independent of the
 *  capped visible bubble list. */
export interface EssenceTotal {
  essenceItemName: string;
  count: number;
}

interface EssenceClusterProps {
  /** Visible bubbles, already capped by the caller (see MAX_VISIBLE). */
  bubbles: EssenceClusterBubble[];
  /** Full per-type totals so the tooltip stays accurate even when the visible
   *  mass is capped. */
  totals: EssenceTotal[];
  /** Collect every pending essence, regardless of how many are shown. */
  onCollectAll: () => void;
}

const BUBBLE_STAGGER_MS = 70;
const BUBBLE_FADE_MS = 480;
const CLUSTER_RADIUS_PX = 150;

interface ScatterPoint {
  x: number;
  y: number;
}

const sunflowerScatter = (count: number): ScatterPoint[] => {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const points: ScatterPoint[] = [];
  for (let i = 0; i < count; i++) {
    const r = Math.sqrt((i + 0.5) / Math.max(count, 1)) * CLUSTER_RADIUS_PX;
    const a = i * goldenAngle;
    points.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  }
  return points;
};

export const EssenceCluster: React.FC<EssenceClusterProps> = ({
  bubbles,
  totals,
  onCollectAll,
}) => {
  const playSfx = usePlaySfx();
  const [collecting, setCollecting] = useState(false);
  const [snapshot, setSnapshot] = useState<EssenceClusterBubble[] | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Built from the real totals (one entry per essence type) rather than the
  // capped bubble list, so the tooltip breakdown stays correct and cheap even
  // for huge backlogs.
  const groupedItems: Item[] = useMemo(
    () =>
      totals
        .filter((tot) => tot.count > 0)
        .map((tot) => ({
          ...getFullItem({ name: tot.essenceItemName }),
          stacks: tot.count,
        })),
    [totals],
  );

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  const displayedBubbles = snapshot ?? bubbles;
  const scatter = React.useMemo(
    () => sunflowerScatter(displayedBubbles.length),
    [displayedBubbles.length],
  );

  const handleClick = () => {
    if (collecting || bubbles.length === 0) return;
    const items = bubbles.slice();
    setSnapshot(items);
    setCollecting(true);
    // Dispatch the collection immediately so it still completes if the
    // player tab-swaps (which unmounts <WorldTab> → <EssenceCluster>) before
    // the bubble animation finishes. The setTimeout below only resets the
    // local "collecting" snapshot and is safe to cancel on unmount.
    onCollectAll();
    const totalMs = BUBBLE_FADE_MS + Math.max(items.length - 1, 0) * BUBBLE_STAGGER_MS + 60;
    timeoutRef.current = setTimeout(() => {
      setCollecting(false);
      setSnapshot(null);
      timeoutRef.current = null;
    }, totalMs);
  };

  if (displayedBubbles.length === 0) return null;

  return (
    <GameTooltip
      disabled={collecting}
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '150%',
              fontFamily: 'fancyFont',
            }}
          >
            {t('Gathered Essence')}
          </Typography>
          <Typography
            sx={{
              mt: 1,
              fontSize: '120%',
            }}
          >
            {parseTooltipLine(
              groupedItems
                .map((e) =>
                  t(`<num>+{stacks}</num> {name}`, {
                    stacks: e.stacks,
                    name: t(e.displayName ?? e.name),
                  }),
                )
                .join('<br/>'),
            )}
          </Typography>
          <Typography
            sx={{
              mt: 1,
              opacity: 0.8,
            }}
          >
            {t('Click to collect all essence')}
          </Typography>
        </GameTooltipBox>
      )}
    >
      <Box
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onMouseEnter={() => {
          if (!collecting) playSfx('Hover');
        }}
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          zIndex: 3,
        }}
        style={{
          width: `${CLUSTER_RADIUS_PX * 2 + 80}px`,
          height: `${CLUSTER_RADIUS_PX * 2 + 80}px`,
          cursor: collecting ? 'default' : 'pointer',
        }}
      >
        {displayedBubbles.map((b, i) => {
          const pos = scatter[i] ?? { x: 0, y: 0 };
          return (
            <Box
              key={`${b.essenceItemName}-${b.index}`}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                pointerEvents: 'none',
              }}
              style={{
                transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
              }}
            >
              <PendingEssenceBubble
                essenceItemName={b.essenceItemName}
                wobbleOffset={i}
                collecting={collecting}
                collectDelayMs={collecting ? i * BUBBLE_STAGGER_MS : 0}
              />
            </Box>
          );
        })}
      </Box>
    </GameTooltip>
  );
};
