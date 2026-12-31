import React from 'react';
import { Star } from '@mui/icons-material';
import type { Vec2 } from './bracketLayout';
import type { TournamentCraftSide, TournamentMatchCraft } from '../../types/tournament';
import { starsMade } from '../../data/tournament/tournamentCraftRound';
import { harmonyConfigs } from '../../harmony';
import { CauldronVessel } from '../crafting/CauldronVessel';

/** Side of the pot on the sand, in world units. The frame is drawn around it, so it reaches
 *  wider than this. */
const CAULDRON_SIZE = 150;
/** Star size and spacing for a bench's quality, in world units. */
const STAR_SIZE = 46;
const STAR_STEP = 30;
/** How far above and below the pot each competitor's stars stand. */
const BENCH_OFFSET = 116;
/** Delay between one star rising and the next, so they are counted rather than dumped. */
const STAR_STAGGER_MS = 90;
/** How long the pot is worked before the first star can rise. */
const FIRST_STAR_DELAY_MS = 320;

/** One competitor's stars, rising out of the pot as the piece comes together. */
const Bench: React.FC<{
  side: TournamentCraftSide | undefined;
  /** World-space offset from the pot: negative stands the stars above it. */
  dy: number;
  /** Set once the judges have called the match. */
  outcome: 'win' | 'lose' | undefined;
}> = ({ side, dy, outcome }) => {
  if (!side) return null;
  // Whole stars, the same rule the nodes and the dialogs read a craft by. Rounding here
  // instead put a third star on the sand for a competitor the board recorded as a two.
  const count = starsMade(side);
  if (count === 0) return null;

  const width = (count - 1) * STAR_STEP + STAR_SIZE;
  return (
    <div
      style={{
        position: 'absolute',
        left: -width / 2,
        top: dy,
        width,
        height: STAR_SIZE,
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        <Star
          key={i}
          className={`bkt-craft-star${outcome ? ` ${outcome}` : ''}`}
          style={{
            fontSize: STAR_SIZE,
            left: i * STAR_STEP + STAR_SIZE / 2,
            // The stagger belongs to the rise; once the result lands every star turns at once,
            // so the winner flares as one bench and the loser collapses as one bench.
            animationDelay: outcome ? '0ms' : `${FIRST_STAR_DELAY_MS + i * STAR_STAGGER_MS}ms`,
            zIndex: count - i,
          }}
        />
      ))}
    </div>
  );
};

interface CraftClashProps {
  /** Where the pot stands: midway between the two competitors' tiles. */
  pos: Vec2;
  craft: TournamentMatchCraft;
  /** Set once the judges have called it, which is what turns the two benches. */
  victor: 'first' | 'second' | undefined;
}

/**
 * A crafting matchup on the board.
 *
 * A cauldron drops in between the two competitors and is worked, throwing up a star for
 * every point of quality: the first competitor's above the pot, the second's below it. When
 * the judges call it the winning bench flares gold and the losing one greys over and falls
 * apart, so the result is legible from across the arena without a word being said.
 */
export const CraftClash: React.FC<CraftClashProps> = ({ pos, craft, victor }) => {
  // Whichever working took the round is the one left standing in the pot, so the board says
  // what won it as well as who.
  const winner = victor === 'first' ? craft.first : victor === 'second' ? craft.second : undefined;
  const sigil = winner ? harmonyConfigs[winner.harmony] : undefined;
  const Sigil = sigil?.icon;

  return (
    <div style={{ position: 'absolute', left: pos.x, top: pos.y, width: 0, height: 0, zIndex: 3 }}>
      {victor && <div className="bkt-craft-flash" />}
      {/* The same pot the player works at the bench, dropped onto the sand: the crafting
          screen's own vessel, with the heat of a worked pot in place of its condition wash. */}
      <div className="bkt-cauldron">
        <CauldronVessel size={CAULDRON_SIZE}>
          <div className="bkt-cauldron-heat" />
          {Sigil && sigil && (
            <Sigil
              className="bkt-cauldron-sigil"
              style={{ color: sigil.iconColour, stroke: sigil.iconBorderColour }}
            />
          )}
        </CauldronVessel>
      </div>
      <Bench
        side={craft.first}
        dy={-BENCH_OFFSET}
        outcome={victor ? (victor === 'first' ? 'win' : 'lose') : undefined}
      />
      <Bench
        side={craft.second}
        dy={BENCH_OFFSET}
        outcome={victor ? (victor === 'second' ? 'win' : 'lose') : undefined}
      />
    </div>
  );
};
