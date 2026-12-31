import React, { useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import type { ItemDesc } from '../../types/item';
import { getFullItem } from '../../util/getFullItem';
import { rarityToColour } from '../../types/rarity';

const ITEM_SIZE_PX = 100;

export interface FlyingItemDesc {
  id: string;
  itemDesc: ItemDesc;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  controlX: number;
  controlY: number;
  duration: number;
  rotation: number;
}

interface FlyingItemProps {
  desc: FlyingItemDesc;
  onDone: () => void;
  size?: number;
}

export const FlyingItem: React.FC<FlyingItemProps> = ({ desc, onDone, size = ITEM_SIZE_PX }) => {
  const ref = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const half = size / 2;

    const tick = (now: number) => {
      const t = Math.min((now - t0) / desc.duration, 1);
      const e = Math.pow(t, 1.9);
      const inv = 1 - e;
      const x = inv * inv * desc.startX + 2 * inv * e * desc.controlX + e * e * desc.targetX;
      const y = inv * inv * desc.startY + 2 * inv * e * desc.controlY + e * e * desc.targetY;
      const scale = 1 - e * 0.8;
      const opacity = t < 0.85 ? 1 : Math.max(0, 1 - (t - 0.85) / 0.15);
      const rot = e * desc.rotation;
      const el = ref.current;
      if (el) {
        el.style.transform = `translate(${x - half}px, ${y - half}px) scale(${scale}) rotate(${rot}deg)`;
        el.style.opacity = String(opacity);
      }
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        doneRef.current();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [desc, size]);

  const item = getFullItem(desc.itemDesc);
  const half = size / 2;
  const glowColor = rarityToColour[item.rarity] ?? '#ffffff';

  return (
    <Box
      ref={ref}
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        willChange: 'transform, opacity',
        zIndex: 1199,
      }}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        transform: `translate(${desc.startX - half}px, ${desc.startY - half}px)`,
      }}
    >
      <Box
        component="img"
        src={item.icon}
        alt=""
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        }}
        style={{
          filter: `drop-shadow(0 0 4px ${glowColor}) drop-shadow(0 0 10px ${glowColor}) drop-shadow(0 0 18px ${glowColor})`,
        }}
      />
    </Box>
  );
};
