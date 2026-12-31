import { PlayerEntity } from '../types/entity';
import { getFullItem } from './getFullItem';
import { ItemDesc } from '../types/item';

export function getArtefactSlots(player: Pick<PlayerEntity, 'socialStats' | 'artefacts'>): number {
  const counted = new Set<string>();
  return (
    player.socialStats.artefactslots +
    player.artefacts.reduce((bonus, desc) => {
      if (!desc || counted.has(desc.name)) return bonus;
      counted.add(desc.name);
      const item = getFullItem(desc);
      return bonus + (item.kind === 'artefact' ? (item.extraArtefactSlots ?? 0) : 0);
    }, 0)
  );
}

/** Keep every occupied slot that still fits; return overflow without losing item metadata. */
export function fitArtefactSlots(player: Pick<PlayerEntity, 'socialStats' | 'artefacts'>): {
  artefacts: PlayerEntity['artefacts'];
  unequipped: ItemDesc[];
} {
  let artefacts = [...player.artefacts];
  const unequipped: ItemDesc[] = [];
  while (artefacts.filter(Boolean).length > getArtefactSlots({ ...player, artefacts })) {
    const removed = artefacts.pop();
    if (removed) unequipped.push(removed);
  }
  const capacity = getArtefactSlots({ ...player, artefacts });
  if (artefacts.slice(capacity).some(Boolean)) {
    artefacts = artefacts.filter((entry) => entry !== undefined);
  }
  artefacts.length = capacity;
  return { artefacts, unequipped };
}
