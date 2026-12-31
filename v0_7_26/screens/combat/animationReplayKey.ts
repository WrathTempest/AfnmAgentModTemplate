// Effect-dependency key for replaying a one-shot animation off its queue entries.
// Queue entries outlive the round cadence in 'Instant (Animated)' (1s lifetime vs
// ~600ms rounds), so entries overlap and the array changes on expiry as well as on
// add. The key must only change when a NEW entry arrives, never when an old one
// expires, or the animation replays spuriously.
export const animationReplayKey = (animations: { id: string }[]): string | undefined =>
  animations.length > 0 ? animations[animations.length - 1].id : undefined;
