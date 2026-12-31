import type { CombatEntity } from '../types/entity';
import { cloudArcImage, creepingFrostOverlay } from './cloudArcImage';
import type { Buff } from '../types/buff';
import celestialForgeIcon from '../assets/techniques/dual/celestialForge.png';
import { dreamLayer } from '../data/life/forms/tier1/illusionist';
import { celestialCombatImage, isCelestialBodyBuff } from './celestialCombatImage';

/** Resolve state-based visuals and refresh retired render modes in saved snapshots. */
export function getBuffCombatImage(
  buff: Buff,
  ownerBuffs: readonly Buff[] = [],
): Buff['combatImage'] {
  if (buff.name === 'Dancing Celestial Hexahedron')
    return {
      image: celestialForgeIcon,
      position: 'floating',
      flight: 'hover',
      offset: { x: 88, y: -30 },
    };
  if (isCelestialBodyBuff(buff.name))
    return celestialCombatImage(buff, ownerBuffs.length ? ownerBuffs : [buff]);
  const variants = buff.combatImageByState;
  const tier = variants?.tiers.findLast(
    (entry) => (buff.internalState?.[variants.key] ?? 0) >= entry.minimum,
  );
  if (tier && !tier.image) return undefined;
  const empowered = buff.combatImageByBuff;
  if (empowered && ownerBuffs.some((entry) => entry.name === empowered.buff && entry.stacks > 0))
    return empowered.image;
  if (tier) return tier.image;
  const image = buff.combatImage;
  if (
    buff.name === 'Creeping Frost' &&
    (image?.position === 'arc' || image?.position === 'overlay')
  )
    return creepingFrostOverlay;
  if (image?.position === 'arc' && !image.effect) {
    if (buff.name === 'Ball Lightning') return cloudArcImage('lightningOrb', image.image);
  }
  if (image?.position === 'guardian' && buff.name === dreamLayer.name)
    return dreamLayer.combatImage;
  return image;
}

export function opponentOverlayBuffs(source?: CombatEntity): Buff[] {
  if (!source) return [];
  return [source, ...(source.party ?? [])].flatMap((actor) =>
    actor.stats.hp <= 0
      ? []
      : actor.buffs.flatMap((buff) => {
          const image = getBuffCombatImage(buff, actor.buffs);
          return buff.stacks > 0 && image?.position === 'overlay' && image.onOpponent
            ? [{ ...buff, combatImage: image }]
            : [];
        }),
  );
}
