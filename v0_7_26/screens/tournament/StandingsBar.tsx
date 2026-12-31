import React from 'react';
import { t } from '../../util/translation';
import { PLATE_H } from './bracketConstants';
import type { BarLayout, StandingCell } from './bracketPlacements';
import {
  PLAQUE_CORNER_SIZE,
  PLAQUE_NAME_PLATE,
  PLAQUE_RANK_PLATE,
  PODIUM_NAME_PLATE,
  PODIUM_RANK_PLATE,
  PODIUM_SHELF_INSET,
  PODIUM_SHELVES,
  PRIZE_CHIP_SIZE,
  standingCell,
} from './bracketPlacements';
import podiumGold from '../../assets/ui/podium.png';
import podiumSilver from '../../assets/ui/podiumSilver.png';
import podiumBronze from '../../assets/ui/podiumBronze.png';
import type { FighterRef } from './bracketTypes';
import { cumulativeRewardsForRank } from '../../data/tournament/tournamentStanding';
import { useTournamentConfig } from './useTournament';
import { BracketPanel } from './BracketPanel';
import { Nameplate } from './Nameplate';
import { TournamentRewardIcons } from './TournamentRewardIcons';

interface StandingsBarProps {
  barLayout: BarLayout;
  placements: (FighterRef | null)[];
  finalRoundIdx: number;
  /** The round currently animating; its fighters' name plates are withheld until it settles. */
  effResolving: number | null;
}

const medalForRank = (rank: number): '' | 'gold' | 'silver' | 'bronze' =>
  rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : '';

/** Podium art per placing. All three are drawn to the same proportions and carry their deck and
 *  shelves at the same heights, so one set of landmark constants places every podium's fighter
 *  and prizes. */
const PODIUM_ART: Record<number, string> = {
  1: podiumGold,
  2: podiumSilver,
  3: podiumBronze,
};

/** Fixed drift offsets and phases for the champion's qi motes. Deterministic, so they don't
 *  re-scatter on every render the way Math.random would. */
const MOTES = [
  { x: -0.3, delay: 0, dur: 5.2 },
  { x: -0.12, delay: 1.7, dur: 6.1 },
  { x: 0.08, delay: 0.8, dur: 4.6 },
  { x: 0.26, delay: 2.9, dur: 5.8 },
  { x: 0.34, delay: 3.6, dur: 5.1 },
  { x: -0.22, delay: 4.4, dur: 6.4 },
];

/**
 * The top-8 final standings.
 *
 * There is no panel behind any of it: the standings stand free over the arena, so the podiums
 * and plaques are the only things drawn. Ranks 1-3 take real podiums, each a lit back-board the
 * fighter stands in front of, over a stand whose face carries their prizes, capped by a rank
 * plate and closed by their name. Ranks 4-8 fall away as a descending pyramid of shaped
 * plaques carrying the same three parts, so the whole board reads with one grammar.
 *
 * Every shelf carries the FULL haul that placement pays, every shallower rung folded in, so it
 * matches the prizes dialog and what the payout actually hands over.
 */
export const StandingsBar: React.FC<StandingsBarProps> = ({
  barLayout,
  placements,
  finalRoundIdx,
  effResolving,
}) => {
  const rewards = useTournamentConfig()?.rewards;

  const cells: StandingCell[] = React.useMemo(
    () => Array.from({ length: 8 }, (_, i) => standingCell(i, barLayout.width)),
    [barLayout.width],
  );

  const champion = cells.find((c) => c.rank === 1)!;

  /**
   * Prizes for a podium placing, laid into the two shelves the podium art already draws. A
   * haul long enough to want both is split across them; a short one fills only the top shelf.
   */
  const podiumPrizes = (cell: StandingCell) => {
    const haul = rewards ? cumulativeRewardsForRank(cell.rank, rewards) : undefined;
    if (!haul || (haul.items.length === 0 && haul.money === 0 && haul.favour === 0)) return null;

    const chips = PRIZE_CHIP_SIZE[cell.rank];
    // Each awarded currency counts as a chip when deciding whether to use a second shelf.
    const split =
      haul.items.length + (haul.money > 0 ? 1 : 0) + (haul.favour > 0 ? 1 : 0) > 4
        ? Math.ceil(haul.items.length / 2)
        : haul.items.length;
    const rows = [
      { money: haul.money, favour: haul.favour, items: haul.items.slice(0, split) },
      { money: undefined, favour: undefined, items: haul.items.slice(split) },
    ];

    return rows.map((row, ri) =>
      row.items.length === 0 && row.money === undefined && row.favour === undefined ? null : (
        <div
          key={`shelf-${cell.rank}-${ri}`}
          style={{
            position: 'absolute',
            left: cell.panelX + cell.panelW * PODIUM_SHELF_INSET,
            top: cell.panelY + cell.panelH * PODIUM_SHELVES[ri].y,
            width: cell.panelW * (1 - PODIUM_SHELF_INSET * 2),
            height: cell.panelH * PODIUM_SHELVES[ri].h,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            // The bar behind is click-through so it can still pan; the shelf opts back in so
            // the reward chips can be hovered for tooltips.
            pointerEvents: 'auto',
            zIndex: 14,
          }}
        >
          <TournamentRewardIcons
            money={row.money}
            favour={row.favour}
            items={row.items}
            size={chips}
          />
        </div>
      ),
    );
  };

  /** Prizes for a pyramid plaque: one row centred on the plaque's face, both ways. */
  const plaquePrizes = (cell: StandingCell) => {
    const haul = rewards ? cumulativeRewardsForRank(cell.rank, rewards) : undefined;
    if (!haul || (haul.items.length === 0 && haul.money === 0 && haul.favour === 0)) return null;
    return (
      <div
        style={{
          position: 'absolute',
          left: cell.fighterCx,
          top: cell.shelfY,
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'auto',
          width: cell.panelW - 42,
          boxSizing: 'border-box',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 14,
        }}
      >
        <TournamentRewardIcons
          money={haul.money}
          favour={haul.favour}
          items={haul.items}
          size={PRIZE_CHIP_SIZE[cell.rank]}
        />
      </div>
    );
  };

  return (
    <div
      className="bkt-placebar"
      style={{
        position: 'absolute',
        left: barLayout.x,
        top: barLayout.y,
        width: barLayout.width,
        height: barLayout.height,
      }}
    >
      {/* Podium back-boards and stands, drawn under the standees (chips sit at z-index 2) so a
          fighter always stands in front of their own board. */}
      {/* The podium art carries the whole piece: framed back-board, cabinet, shelves and base.
          One image behind everything is enough. A standee is anchored by its feet, so it sits
          entirely above the deck line while the cabinet sits entirely below it; there is no
          overlap to interleave and nothing to clip. */}
      {cells
        .filter((c) => c.podium)
        .map((cell) => (
          <div
            key={`pod-${cell.rank}`}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: cell.panelX,
              top: cell.panelY,
              width: cell.panelW,
              height: cell.panelH,
              backgroundImage: `url(${PODIUM_ART[cell.rank]})`,
              backgroundSize: '100% 100%',
              zIndex: 0,
            }}
          />
        ))}

      {/* Motes of qi rising off the champion's podium. The art already carries its own
          sunburst, so there is no drawn radiance on top of it. */}
      {MOTES.map((m, mi) => (
        <div
          key={`mote-${mi}`}
          className="bkt-champ-mote"
          style={{
            left: champion.fighterCx + champion.panelW * m.x,
            top: champion.feetY - 12,
            animationDelay: `${m.delay}s`,
            animationDuration: `${m.dur}s`,
            zIndex: 1,
          }}
        />
      ))}

      {/* Ranks 4-8: the same framed stone panel the round columns are drawn on, at plaque size,
          carrying a rank plate on the top edge, prizes across the middle, and the name below. */}
      {cells
        .filter((c) => !c.podium)
        .map((cell) => (
          <BracketPanel
            key={`plaque-${cell.rank}`}
            cornerSize={PLAQUE_CORNER_SIZE}
            style={{
              position: 'absolute',
              left: cell.panelX,
              top: cell.panelY,
              width: cell.panelW,
              height: cell.panelH,
              zIndex: 3,
            }}
          />
        ))}

      {/* Rank plates, prizes and names for every placing. */}
      {cells.map((cell, i) => {
        const medal = medalForRank(cell.rank);
        const fighter = placements[i];
        const slotRound = i >= 6 ? finalRoundIdx : i >= 4 ? finalRoundIdx - 1 : finalRoundIdx - 2;
        const rankPlate = cell.podium ? PODIUM_RANK_PLATE : PLAQUE_RANK_PLATE;
        const namePlate = cell.podium ? PODIUM_NAME_PLATE : PLAQUE_NAME_PLATE;

        return (
          <React.Fragment key={`slot-${cell.rank}`}>
            <Nameplate
              title={cell.rank === 1 ? t('Champion') : t('Rank {n}', { n: String(cell.rank) })}
              width={Math.min(cell.panelW * rankPlate.w, rankPlate.max)}
              height={cell.rank === 1 ? PODIUM_RANK_PLATE.hChampion : rankPlate.h}
              tier={medal || undefined}
              style={{
                position: 'absolute',
                left: cell.fighterCx,
                top: cell.rankY,
                transform: 'translateX(-50%)',
                zIndex: 16,
              }}
            />
            {cell.podium ? podiumPrizes(cell) : plaquePrizes(cell)}
            {fighter && slotRound !== effResolving && (
              <Nameplate
                title={t(fighter.name)}
                width={Math.min(cell.panelW * namePlate.w, namePlate.max)}
                height={namePlate.h}
                tier={medal || undefined}
                style={{
                  position: 'absolute',
                  left: cell.fighterCx,
                  top: cell.nameY,
                  transform: 'translateX(-50%)',
                  zIndex: 16,
                }}
              />
            )}
          </React.Fragment>
        );
      })}

      <Nameplate
        title={t('Final Standings')}
        width={720}
        style={{
          position: 'absolute',
          left: '50%',
          top: -(PLATE_H - 20),
          transform: 'translateX(-50%)',
        }}
      />
    </div>
  );
};
