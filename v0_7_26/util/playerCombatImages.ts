import type { CombatEntity } from '../types/entity';
import type { ResolvedImagePack } from '../types/entityImage';

type Pose = 'support' | 'defensive' | 'utility' | 'aggressive' | 'offensive' | 'hit';

// Missing poses inherit the idle image AND its framing in resolveImagePack.
// Apply the same framing to idle itself, including when restoring an older fight.
export function playerCombatImages(pack: ResolvedImagePack, preserveScale?: CombatEntity) {
  const pose = (key: Pose) => ({
    image: pack[key],
    scale: preserveScale?.[`${key}Image`]?.scale ?? pack[`${key}Scale`],
    imageOffset: pack[`${key}Offset`],
    flipX: pack.flipX,
  });
  return {
    image: pack.idle,
    renderScale: preserveScale?.renderScale ?? pack.idleScale,
    imageOffset: preserveScale?.imageOffset ?? pack.idleOffset,
    imageFlipX: pack.flipX,
    supportImage: pose('support'),
    defensiveImage: pose('defensive'),
    utilityImage: pose('utility'),
    aggressiveImage: pose('aggressive'),
    offensiveImage: pose('offensive'),
    hitImage: pose('hit'),
  };
}
