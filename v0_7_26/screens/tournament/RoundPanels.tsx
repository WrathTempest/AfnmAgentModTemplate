import React, { useMemo } from 'react';
import Prando from 'prando';
import type { BracketLayout } from './bracketLayout';
import { PLATE_H, roundHeaderLayout } from './bracketConstants';
import { roundLabel } from './bracketHelpers';
import { BracketPanel } from './BracketPanel';
import { Nameplate } from './Nameplate';
import { HarmonyBoard } from './HarmonyBoard';
import { ROUND_KIND_THEME } from './roundKindTheme';
import { playerBenchComplexity } from '../../data/tournament/tournamentCraftRecipe';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { roundKindFor } from '../../data/tournament/tournamentRoundKinds';
import { t } from '../../util/translation';
import type { TournamentConfig } from '../../types/event';

interface RoundPanelsProps {
  layout: BracketLayout;
  currentCol: number;
  resolvingRound: number | null;
  /** The running tournament, which is what says how each round is contested. */
  config: TournamentConfig | undefined;
  /** The draw seed, which every crafting round's board is derived from. */
  seed: number | undefined;
}

/**
 * One golden panel per round: a gold-framed box (clear bounds) whose swirling
 * atmosphere is clipped inside, with the frame glow and a few sparkles spilling
 * off the edges. Drawn behind the connectors and nodes. Completed rounds are darkened.
 *
 * A round says what it is twice, so a mixed card is readable from the overview camera
 * without reading anything: named under its title on the plate, and in the colour of the
 * stone it is cut from. A crafting round also hangs its judges' board in the band above the
 * panel, between the plate and the stone, which is the only strip of the column the
 * fighters' standees do not reach up into.
 */
export const RoundPanels: React.FC<RoundPanelsProps> = ({
  layout,
  currentCol,
  resolvingRound,
  config,
  seed,
}) => {
  const { flags } = useGameFlags();
  const sparkles = useMemo(
    () =>
      layout.rounds.map((rl) => {
        const rng = new Prando('afnm-panel-' + rl.roundIndex);
        const count = Math.max(3, Math.min(9, Math.round((rl.bounds.w * rl.bounds.h) / 260000)));
        return Array.from({ length: count }, (_, id) => ({
          id,
          left: rng.next(-5, 105),
          top: rng.next(-3, 103),
          size: rng.next(3, 8),
          delay: rng.next(0, 6),
          dur: rng.next(3.5, 7),
          big: rng.next() > 0.6,
        }));
      }),
    [layout],
  );

  return (
    <>
      {layout.rounds.map((rl) => {
        const kind = roundKindFor(config, rl.roundIndex);
        const header = roundHeaderLayout(kind === 'crafting');

        return (
          <BracketPanel
            key={`panel-${rl.roundIndex}`}
            className={
              rl.roundIndex < currentCol && rl.roundIndex !== resolvingRound
                ? 'completed'
                : undefined
            }
            fillClassName={`kind-${kind}`}
            style={{
              position: 'absolute',
              left: rl.bounds.x,
              top: rl.bounds.y,
              width: rl.bounds.w,
              height: rl.bounds.h,
            }}
          >
            {sparkles[rl.roundIndex].map((s) => (
              <span
                key={s.id}
                className={`bkt-spark kind-${kind}${s.big ? ' big' : ''}`}
                style={{
                  left: `${s.left}%`,
                  top: `${s.top}%`,
                  width: s.size,
                  height: s.size,
                  animationDelay: `${s.delay}s`,
                  animationDuration: `${s.dur}s`,
                }}
              />
            ))}

            {/* Round nameplate, always straddling the panel's top edge so the header reads as
                part of the round rather than floating above it. It names the round, names how
                the round is contested, and on a crafting round carries the judges' board. */}
            <Nameplate
              title={roundLabel(rl.matches.length)}
              subtitle={t(ROUND_KIND_THEME[kind].label)}
              width={rl.bounds.w + 44}
              height={header.plateHeight}
              textHeight={PLATE_H}
              style={{
                position: 'absolute',
                left: '50%',
                top: header.plateTop,
                transform: 'translateX(-50%)',
              }}
            >
              {header.carriesBoard && (
                <HarmonyBoard complexity={playerBenchComplexity(seed ?? 0, rl.roundIndex, flags)} />
              )}
            </Nameplate>
          </BracketPanel>
        );
      })}
    </>
  );
};
