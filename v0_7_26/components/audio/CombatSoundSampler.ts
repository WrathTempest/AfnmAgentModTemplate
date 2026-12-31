import type { CombatSoundClip } from '../../types/combatAudio';

/** Cosmetic sampling is independent of combat RNG and never immediately repeats a take. */
export class CombatSoundSampler {
  private readonly previous = new WeakMap<readonly CombatSoundClip[], number>();

  choose(
    pool: readonly CombatSoundClip[],
    seed: number,
    strength = 0,
  ): CombatSoundClip | undefined {
    if (!pool.length) return;
    const tiers = pool.map((clip) => clip.minStrength ?? 0);
    const eligible = tiers.filter((tier) => tier <= strength);
    const tier = eligible.length ? Math.max(...eligible) : Math.min(...tiers);
    const candidates = pool.flatMap((clip, index) =>
      (clip.minStrength ?? 0) === tier ? [index] : [],
    );
    let choice = seed % candidates.length;
    if (candidates.length > 1 && this.previous.get(pool) === candidates[choice])
      choice = (choice + 1 + ((seed >>> 8) % (candidates.length - 1))) % candidates.length;
    const index = candidates[choice];
    if (index === undefined) return;
    this.previous.set(pool, index);
    return pool[index];
  }
}
