// Pure computation of the standing chips (standees) to render for a given playback
// state: their world positions, poses, opacities, clash lunges, and draw order. No
// React, no side effects; the component wraps this in a useMemo.
import type { TournamentMatch, TournamentRound } from '../../types/tournament';
import type { BracketLayout, Vec2 } from './bracketLayout';
import type { ChipView, FighterRef, Side } from './bracketTypes';
import type { BarLayout } from './bracketPlacements';
import { PODIUM_FIGHTER_SCALE } from './bracketPlacements';
import type { MatchAnimState } from './bracketTypes';

export interface ComputeChipsParams {
  /** The round currently animating, or null when nothing is resolving. */
  effResolving: number | null;
  matchStates: MatchAnimState[];
  migrated: boolean;
  currentRound: TournamentRound | undefined;
  allLiveRounds: TournamentRound[];
  layout: BracketLayout;
  currentCol: number;
  /** Next-round home positions, keyed by fighter, used once survivors migrate. */
  currentHome: Map<string, Vec2>;
  sideFighter: (m: TournamentMatch, side: Side) => FighterRef | null;
  placements: (FighterRef | null)[];
  placementByKey: Map<string, number>;
  barLayout: BarLayout | null;
}

export function computeChips(params: ComputeChipsParams): ChipView[] {
  const {
    effResolving,
    matchStates,
    migrated,
    currentRound,
    allLiveRounds,
    layout,
    currentCol,
    currentHome,
    sideFighter,
    placements,
    placementByKey,
    barLayout,
  } = params;

  const out: ChipView[] = [];
  const added = new Set<string>();
  const stand = (f: FighterRef, pos: Vec2, z = 2, slideMs = 480, scale = 1): void => {
    out.push({
      key: f.key,
      idle: f.idle,
      hit: f.hit,
      x: pos.x,
      y: pos.y,
      pose: 'idle',
      facing: 1,
      opacity: 1,
      clash: '',
      slideMs,
      z,
      scale,
    });
    added.add(f.key);
  };

  if (effResolving === null) {
    const rl = layout.rounds[currentCol];
    if (currentRound && rl) {
      currentRound.matches.forEach((match, mi) => {
        const f1 = sideFighter(match, 'first');
        if (f1) stand(f1, rl.matches[mi].left);
        const f2 = sideFighter(match, 'second');
        if (f2) stand(f2, rl.matches[mi].right);
      });
    }
  } else {
    const rl = layout.rounds[effResolving];
    const round = allLiveRounds[effResolving];
    if (rl && round) {
      round.matches.forEach((match, mi) => {
        const state = matchStates[mi] ?? 'unresolved';
        const lay = rl.matches[mi];
        (['first', 'second'] as Side[]).forEach((side) => {
          const f = sideFighter(match, side);
          if (!f) return;
          const isTop = side === 'first';
          const base = isTop ? lay.left : lay.right;
          const clash: '' | 'top' | 'bottom' = state === 'clash' ? (isTop ? 'top' : 'bottom') : '';

          // A fighter with a placement (any top-8 loser, or the champion) flies down
          // to their standings slot when the match resolves and stays there.
          const slotIdx = placementByKey.get(f.key);
          const slot = slotIdx != null && barLayout ? barLayout.slots[slotIdx] : null;
          // The podium draws its fighters larger than the bracket does. A chip flying to a
          // podium carries that scale from the moment it leaves, so its size tweens across the
          // flight alongside its position; taking the scale only once it is resting would snap
          // it to size the instant the flight ended.
          const podiumScale = slotIdx != null ? (PODIUM_FIGHTER_SCALE[8 - slotIdx] ?? 1) : 1;

          if (match.victor !== side) {
            // Loser: lunges on clash, then either flies to the standings bar or fades.
            if (slot && state === 'resolved') {
              out.push({
                key: f.key,
                idle: f.idle,
                hit: f.hit,
                x: slot.x,
                y: slot.y,
                pose: 'idle',
                facing: 1,
                opacity: 1,
                clash: '',
                slideMs: 820,
                z: 5,
                scale: podiumScale,
              });
            } else {
              out.push({
                key: f.key,
                idle: f.idle,
                hit: f.hit,
                x: base.x,
                y: base.y,
                pose: state === 'resolved' ? 'hit' : 'idle',
                facing: 1,
                opacity: state === 'resolved' && !slot ? 0 : 1,
                clash,
                slideMs: 400,
                z: state === 'resolved' ? 1 : 3,
              });
            }
            added.add(f.key);
            return;
          }

          // Winner. The final winner (champion) has a placement, so they fly to the
          // standings bar's 1st slot; every other winner advances to the next round.
          if (slot) {
            const pos = state === 'resolved' ? slot : base;
            out.push({
              key: f.key,
              idle: f.idle,
              hit: f.hit,
              x: pos.x,
              y: pos.y,
              pose: 'idle',
              facing: 1,
              opacity: 1,
              clash,
              slideMs: state === 'resolved' ? 820 : 420,
              z: 6,
              scale: state === 'resolved' ? podiumScale : 1,
            });
            added.add(f.key);
            return;
          }

          // Advancing winner: base -> winner slot on resolve -> next-round home on migrate.
          let pos = base;
          let slideMs = 420;
          if (state === 'resolved') pos = lay.winner;
          if (migrated) {
            const home = currentHome.get(f.key);
            if (home) {
              pos = home;
              slideMs = 640;
            }
          }
          out.push({
            key: f.key,
            idle: f.idle,
            hit: f.hit,
            x: pos.x,
            y: pos.y,
            pose: 'idle',
            facing: 1,
            opacity: 1,
            clash,
            slideMs,
            z: 6,
          });
          added.add(f.key);
        });
      });
    }
  }

  // Everyone already resting in the standings bar, kept present across later rounds.
  if (barLayout) {
    placements.forEach((ref, slotIdx) => {
      if (!ref || added.has(ref.key)) return;
      // Only the podium keeps a standing piece; ranks 4-8 are listed on banners instead, so
      // their slot is absent and they simply do not stand.
      const slot = barLayout.slots[slotIdx];
      if (slot) stand(ref, slot, 5, 700, PODIUM_FIGHTER_SCALE[8 - slotIdx] ?? 1);
    });
  }

  return out;
}
