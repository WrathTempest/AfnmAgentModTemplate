import React from 'react';
import { PEDESTAL_SIZE, type MatchLayout, type Vec2 } from './bracketLayout';

interface BracketLinesProps {
  lay: MatchLayout;
  bright: boolean;
}

/** The two black-ink S-curves from a match's paired tiles into its winner slot. */
export const BracketLines: React.FC<BracketLinesProps> = ({ lay, bright }) => {
  const r = PEDESTAL_SIZE / 2;

  // A smooth horizontal S-curve, so connectors flow like brushed ink rather than
  // right-angle elbows. Control points pull horizontally from each endpoint.
  const curve = (a: Vec2, b: Vec2): string => {
    const dx = (b.x - a.x) * 0.5;
    return `M ${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`;
  };

  // Only draw within-match lines (left/right to winner), not inter-round connectors
  const paths: string[] = [
    curve({ x: lay.left.x + r, y: lay.left.y }, { x: lay.winner.x - r, y: lay.winner.y }),
    curve({ x: lay.right.x + r, y: lay.right.y }, { x: lay.winner.x - r, y: lay.winner.y }),
  ];

  return (
    <>
      {paths.map((d) => (
        <path key={d} d={d} className={bright ? 'bkt-ink bright' : 'bkt-ink'} />
      ))}
    </>
  );
};
