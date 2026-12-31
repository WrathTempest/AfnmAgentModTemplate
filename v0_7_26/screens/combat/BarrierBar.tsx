import { Box } from '@mui/material';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from 'motion/react';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { barrierGradient, barrierTier, barrierTierFilter, energyOverlaySx } from './phaseBarStyle';

interface BarrierBarProps {
  ratio: number;
  left: boolean;
}

interface BarrierLayerProps extends BarrierBarProps {
  tier: number;
  complete: boolean;
  displayedRatio: MotionValue<number>;
  afterimageRatio: MotionValue<number>;
}

const BarrierLayer: React.FC<BarrierLayerProps> = ({
  tier,
  complete,
  ratio,
  displayedRatio,
  afterimageRatio,
  left,
}) => {
  const fill = (value: number) => (complete ? 1 : Math.max(0, Math.min(1, value - tier)));
  // Size the artwork once per target/tier, then animate only its transform.
  // At rest scale=1 preserves the gradient, border and energy texture exactly.
  // A zero target uses a nonzero basis so an interrupted drain stays finite.
  const basis = fill(ratio) || 1;
  const scaleX = useTransform(displayedRatio, (value) => fill(value) / basis);
  const afterimageScaleX = useTransform(afterimageRatio, (value) => fill(value) / basis);
  const colourFilter = barrierTierFilter(tier);
  const style: React.CSSProperties = {
    position: 'absolute',
    height: '100%',
    width: `${basis * 100}%`,
    ...(left ? { left: 0 } : { right: 0 }),
    transformOrigin: left ? 'left center' : 'right center',
    background: barrierGradient(left),
    willChange: 'transform',
  };
  return (
    <>
      <motion.div
        style={{
          ...style,
          scaleX: afterimageScaleX,
          filter: `${colourFilter} brightness(0.6) saturate(0.3)`,
        }}
      />
      <motion.div
        style={{
          ...style,
          scaleX,
          filter: colourFilter,
          border: '1px solid #40E0D0',
          boxShadow: 'inset 0 0 6px rgba(64, 224, 208, 0.4)',
          overflow: 'hidden',
        }}
      >
        <Box sx={energyOverlaySx} />
      </motion.div>
    </>
  );
};

export const BarrierBar: React.FC<BarrierBarProps> = ({ ratio, left }) => {
  const displayedRatio = useMotionValue(ratio);
  const afterimageRatio = useMotionValue(ratio);
  const [tier, setTier] = useState(() => barrierTier(ratio));
  const tierRef = useRef(tier);

  useMotionValueEvent(displayedRatio, 'change', (value) => {
    const next = barrierTier(value);
    if (next !== tierRef.current) {
      tierRef.current = next;
      setTier(next);
    }
  });

  useLayoutEffect(() => {
    // Animate the total amount so wrapping never restarts completed layers.
    const animation = animate(displayedRatio, ratio, {
      duration: 0.3,
      ease: 'easeOut',
    });
    const afterimage = animate(afterimageRatio, ratio, { duration: 1.5, ease: 'easeInOut' });
    return () => {
      animation.stop();
      afterimage.stop();
    };
  }, [ratio, displayedRatio, afterimageRatio]);

  // Exact multiples stay full until the next colour starts filling over them.
  const layers = [
    ...(tier > 0 ? [{ tier: tier - 1, complete: true }] : []),
    { tier, complete: false },
  ];

  return (
    <>
      {layers.map(({ tier: layerTier, complete }) => (
        <BarrierLayer
          key={layerTier}
          tier={layerTier}
          complete={complete}
          ratio={ratio}
          displayedRatio={displayedRatio}
          afterimageRatio={afterimageRatio}
          left={left}
        />
      ))}
    </>
  );
};
