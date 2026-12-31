// Base condition names for stance rules - exported for translation extraction

export const stanceConditionToName: Record<string, string> = {
  Health: 'Health',
  'Temporary Health': 'Temporary Health',
  'Total Health': 'Total Health',
  'Enemy Health': 'Enemy Health',
  'Enemy Barrier': 'Enemy Barrier',
  Toxicity: 'Toxicity',
  Barrier: 'Barrier',
  'Qi Droplets': 'Qi Droplets',
  'Missing Qi Droplets': 'Missing Qi Droplets',
  'Qi Droplets Used': 'Qi Droplets Used',
  /** Number of distinct active buffs applied by pills during combat. */
  'Active Pill Effects': 'Active Pill Effects',
  /**
   * Current combat round number (1-based as displayed in combat; 0 during the
   * pre-round-1 baseline). Available as the `round` variable in expression
   * evaluation; updated on each entity when a round ends.
   */
  Round: 'Round',
  /** Number of enemies still standing (1 for a solo boss, higher for a horde). */
  'Enemy Count': 'Enemy Count',
  'Enemy Realm': 'Enemy Realm',
  sixfoldResonance: 'Sixfold Resonance',
};
