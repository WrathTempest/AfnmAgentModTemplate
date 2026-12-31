import { describe, expect, it } from 'vitest';
import { animationReplayKey } from './animationReplayKey';

// Reproduces the 'Instant (Animated)' damage-loop bug: queue entries live
// 1000ms * speedMult but rounds begin every ~600ms (500ms animationPlaying hold
// + 100ms auto-battle timer), so a new 'hurt' entry is added before the previous
// one expires and the queue never empties. The avatar's replay effect depends on
// this key; it must fire only when a new entry arrives, not when an old one
// expires, otherwise the hit pose re-triggers on every expiry and the animation
// appears to loop until a different pose plays.
describe('animationReplayKey', () => {
  const first = { id: 'player_hurt1', animation: 'player_hurt' };
  const second = { id: 'player_hurt2', animation: 'player_hurt' };
  const third = { id: 'player_hurt3', animation: 'player_hurt' };

  it('changes when a new entry is added', () => {
    expect(animationReplayKey([first, second])).not.toBe(animationReplayKey([first]));
  });

  it('does not change when an older entry expires while a newer one remains', () => {
    // t=0: round 1 adds hurt#1. t=600: round 2 adds hurt#2. t=1000: hurt#1
    // expires while hurt#2 is still live. The key must stay stable across that
    // expiry so the hurt animation does not replay.
    expect(animationReplayKey([second])).toBe(animationReplayKey([first, second]));
  });

  it('does not change across an interleaved expiry-then-add of the same round', () => {
    // t=1000: hurt#1 expires (no replay), t=1200: round 3 adds hurt#3 (replay).
    // Only the add may change the key; the expiry alone must not.
    const beforeExpiry = animationReplayKey([first, second]);
    const afterExpiry = animationReplayKey([second]);
    const afterAdd = animationReplayKey([second, third]);
    expect(afterExpiry).toBe(beforeExpiry);
    expect(afterAdd).not.toBe(afterExpiry);
  });

  it('is undefined when no entries remain', () => {
    expect(animationReplayKey([])).toBeUndefined();
  });
});
