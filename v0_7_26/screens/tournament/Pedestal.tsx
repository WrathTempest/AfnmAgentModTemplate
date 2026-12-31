import React from 'react';
import { Star } from '@mui/icons-material';
import { t } from '../../util/translation';
import { PEDESTAL_SIZE, type Vec2 } from './bracketLayout';
import type { FighterRef } from './bracketTypes';
import type {
  TournamentCraftSide,
  TournamentPillId,
  TournamentPillStacks,
} from '../../types/tournament';
import { starsMade } from '../../data/tournament/tournamentCraftRound';
import { TOURNAMENT_PILLS, TOURNAMENT_PILL_ORDER } from '../../data/tournament/tournamentPills';

interface PedestalProps {
  pos: Vec2;
  fighter: FighterRef | null;
  crossed: boolean | undefined;
  active: boolean;
  winnerSlot?: boolean;
  /** Fighter health as a 0-100 percentage; drives the HP bar below the node. */
  hpPct?: number;
  /** Pills this competitor is carrying; drawn as a row of bottles under the tile. */
  pills?: TournamentPillStacks;
  /** Crafting rounds: the piece this competitor put up, shown where the HP bar would be. */
  craft?: TournamentCraftSide;
  /** True when this node's round is worked at a bench, so no blow will ever be traded at it. */
  craftRound?: boolean;
}

/**
 * A carved-stone hexagon tile that holds one fighter's portrait: the persistent
 * record of a match slot. Grayscales + paints a red cross over the loser, glows while
 * its match is actively resolving, and reads as an empty niche when no fighter is set.
 *
 * What sits under the tile depends on how the round was contested: a bout leaves carried
 * health, a craft leaves the piece that was made and what it scored.
 */
export const Pedestal: React.FC<PedestalProps> = ({
  pos,
  fighter,
  crossed,
  active,
  winnerSlot,
  hpPct,
  pills,
  craft,
  craftRound,
}) => {
  const isCrossed = !!crossed;
  const showCraft = !!fighter && !winnerSlot && craft !== undefined;
  // A bench round never costs anyone health, so its nodes carry a score or nothing at all.
  // Showing a full health bar under a competitor who is about to work a pot reads as a bout
  // that has not started yet.
  const showHp = !!fighter && !winnerSlot && !showCraft && !craftRound && hpPct != null;
  // Every pill they are carrying, whatever the round is contested with. A competitor who spent
  // the card taking crafting pills carries them into a fought round and vice versa, so the
  // node shows the lot rather than the damage pill in fought rounds alone.
  const heldPills =
    fighter && !winnerSlot
      ? TOURNAMENT_PILL_ORDER.flatMap((id): [TournamentPillId, number][] => {
          const stacks = pills?.[id] ?? 0;
          return stacks > 0 ? [[id, stacks]] : [];
        })
      : [];
  const hpWidth = `${Math.max(0, Math.min(100, hpPct ?? 0))}%`;
  return (
    <div
      style={{
        position: 'absolute',
        left: pos.x - (PEDESTAL_SIZE * 1.3) / 2,
        top: pos.y - PEDESTAL_SIZE / 2,
        width: PEDESTAL_SIZE * 1.3,
        height: PEDESTAL_SIZE,
        zIndex: 1,
      }}
    >
      <div className={`bkt-hex${active ? ' active' : ''}`}>
        <div className={`bkt-hex-frame ${!fighter ? 'empty' : isCrossed ? 'out' : 'in'}`}>
          <div className="bkt-hex-face">
            {fighter && (
              <img
                aria-hidden="true"
                alt=""
                className="bkt-portrait"
                src={fighter.idle}
                style={{
                  filter: isCrossed ? 'grayscale(1) brightness(.5) contrast(1.05)' : 'none',
                  transition: 'filter 440ms ease',
                }}
              />
            )}
          </div>
        </div>
      </div>

      {isCrossed && (
        <svg
          viewBox="0 0 100 100"
          style={{
            position: 'absolute',
            left: '15%',
            top: '15%',
            width: '70%',
            height: '70%',
            pointerEvents: 'none',
          }}
        >
          <line x1="22" y1="22" x2="78" y2="78" pathLength={1} className="bkt-cross-l" />
          <line x1="78" y1="22" x2="22" y2="78" pathLength={1} className="bkt-cross-l delay" />
        </svg>
      )}

      {showCraft && (
        <div className={`bkt-score${isCrossed ? ' out' : ''}`}>
          <Star className="bkt-score-star" style={{ fontSize: 22 }} />
          {/* A craft is stamped in whole stars, so 2.7 is a 2 wherever it is read. */}
          <span>{starsMade(craft)}</span>
        </div>
      )}

      {showHp && (
        <div className="bkt-hp">
          <div className="bkt-hp-trail" style={{ width: hpWidth }} />
          <div className="bkt-hp-fill" style={{ width: hpWidth }} />
        </div>
      )}

      {heldPills.length > 0 && (
        <div className="bkt-pills" aria-hidden="true">
          {heldPills.map(([id, stacks]) => (
            // The bottle on its own, the way every other pill in the tournament is drawn.
            <div className="bkt-dmg" key={id}>
              <img src={TOURNAMENT_PILLS[id].icon} alt="" />
              <span>{stacks}</span>
            </div>
          ))}
        </div>
      )}

      {fighter && !winnerSlot && (
        <div className={`bkt-name${showHp || showCraft ? ' with-hp' : ''}`}>{t(fighter.name)}</div>
      )}
    </div>
  );
};
