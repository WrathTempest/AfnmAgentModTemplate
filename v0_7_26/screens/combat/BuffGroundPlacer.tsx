import React, { ReactNode } from 'react';
import { Buff, GroundCombatImage } from '../../types/buff';
import { TechniqueElement } from '../../types/element';
import BuffGround from './BuffGround';
import { BuffComparer } from './BuffComparer';
import { RenderBounds } from './RenderBounds';

interface BuffGroundPlacerProps {
  buffs: Buff[];
  enemyBounds: React.MutableRefObject<RenderBounds>;
  left: boolean;
}

const buffDisplayElement = (
  type: Buff['type'],
): TechniqueElement | TechniqueElement[] => {
  if (type === 'origin' || type === undefined) return 'none';
  if (Array.isArray(type) && type.length === 0) return 'none';
  return type;
};

const BuffGroundPlacer: React.FC<BuffGroundPlacerProps> = ({
  buffs,
  enemyBounds,
  left: isLeft,
}) => {
  const output: ReactNode[] = [];
  const ARC_DEPTH = 30; // Controls how deep the arc is. Higher value = deeper arc.
  const HORIZONTAL_SPACING = 15; // Horizontal distance between buffs in percent.
  const BASE_TOP_OFFSET = -2; // Minimum top offset at the arc's lowest point (50% left).
  const WRAP_VERTICAL_OFFSET = 10; // Vertical offset added each time the placement wraps around 100%.

  const buffPositions: { index: number; left: number; top: number }[] = [];

  for (let i = 0; i < buffs.length; i++) {
    // Calculate raw horizontal position
    const rawLeft = i * HORIZONTAL_SPACING;

    // Calculate effective horizontal position (0-100%) and wrap count
    const leftPercent = rawLeft % 90;
    const wrapCount = Math.floor(rawLeft / 90);

    // Calculate vertical position based on arc
    // Normalize leftPercent to -0.5 to 0.5 (center is 0)
    const normalizedLeft = leftPercent / 90 - 0.5;
    // Calculate arc offset (quadratic function, lowest at normalizedLeft = 0)
    const arcOffset = ARC_DEPTH * (normalizedLeft * normalizedLeft); // or normalizedLeft ** 2

    // Calculate vertical offset due to wrapping
    const wrapOffset = wrapCount * WRAP_VERTICAL_OFFSET;

    // Final top position
    const topPercent = BASE_TOP_OFFSET + arcOffset + wrapOffset;

    buffPositions.push({ index: i, left: leftPercent - 5, top: topPercent });
  }

  buffPositions.sort((a, b) => a.top - b.top);

  buffPositions.forEach((e) => {
    const toPlace = buffs[e.index];

    output.push(
      <BuffGround
        key={`${toPlace.name}-${e.index}`} // Ensure unique key even with duplicated buffs
        buffName={toPlace.name}
        stacks={toPlace.stacks}
        combatImage={toPlace.combatImage as GroundCombatImage}
        animations={toPlace.combatImage?.animations?.join(',') ?? ''}
        i={e.index}
        left={e.left + '%'}
        top={e.top + '%'}
        enemyBounds={enemyBounds}
        needsFlip={!isLeft}
        element={buffDisplayElement(toPlace.type)}
      />,
    );
  });

  return output.reverse();
};

export default React.memo(BuffGroundPlacer, BuffComparer);
