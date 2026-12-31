/** Presentation tuning. Full technique recordings are never dropped for density. */
export const combatMix = {
  gain: 0.65,
  // Duel cues are sparse foreground actions. The mass-battle mix needs more
  // headroom because many actors sound together, so it keeps the default gain.
  duelGain: 2,
  // The spell bank was authored with mass-battle headroom. Match its duel
  // playback to legacy combat cues, including each spell's contact accents.
  duelSpellGain: 2,
  // Leave 1.5 dB for transient overshoot after the peak limiter.
  outputGain: 0.84,
  procGain: 0.22,
  attackPlaybackRate: [0.92, 1.08],
  // Let attacks from the same action arrive before a support-only cue becomes audible.
  supportLead: 0.04,
  step: 0.01,
  attack: 0.015,
  release: 0.14,
  bodyBudget: 3,
  bodyDensity: 0.28,
  // Bound coherent copies of a recording without removing any attacks or hits.
  recordingBudget: 2.5,
  // Combined source energy after repeated-recording control, in mix-reference units.
  battleBudget: 3,
  tailDensity: 0.75,
  tailAgainstBodies: 1.1,
  foregroundThreshold: 0.72,
  foregroundDuck: 0.45,
  tailDuck: 0.8,
  minimumBody: 0.8,
  minimumTail: 0.25,
  // Make room in the spell only where its contact would otherwise be masked.
  contact: { lead: 0.035, hold: 0.035, release: 0.085, ratio: 2, minimumSpell: 0.9 },
  limiter: { threshold: -2, knee: 0, ratio: 20, attack: 0.001, release: 0.08 },
};
