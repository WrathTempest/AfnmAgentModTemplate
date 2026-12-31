import type { ArenaActor, ArenaRelease, ArenaScene } from './scene';

/** Match the consumed instance, including the last body of a stacked guardian buff. */
export function sacrificedPuppet(
  release: ArenaRelease,
  previous: ArenaScene,
  deaths: readonly ArenaActor[],
): ArenaActor | undefined {
  const group = release.cue?.technique.vfxSacrificeGroup;
  if (!group || !release.attack) return;
  const buffs = previous.actors
    .find((actor) => actor.id === release.source)
    ?.buffs.filter(
      (buff) =>
        buff.stacks > 0 && (buff.buffType === group || buff.flag === group || buff.name === group),
    );
  if (!buffs?.length) return;
  const selected = buffs.reduce((a, b) =>
    (a.guardianHp ?? a.stacks) <= (b.guardianHp ?? b.stacks) ? a : b,
  );
  return deaths.find(
    (actor) =>
      actor.owner === release.source &&
      actor.id.startsWith(`${release.source}:buff:${selected.uniqueId ?? selected.name}:`),
  );
}
