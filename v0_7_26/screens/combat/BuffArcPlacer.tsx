import React, { ReactNode, useEffect, useState } from 'react';
import { Buff } from '../../types/buff';
import { getBuffCombatImage } from '../../util/buffCombatImage';
import { isDancingWeapon } from './presentation/dancingWeaponMotion';
import { TechniqueElement } from '../../types/element';
import BuffArc from './BuffArc';
import { BuffComparer } from './BuffComparer';
import { RenderBounds } from './RenderBounds';

interface BuffArcPlacerProps {
  buffs: Buff[];
  enemyBounds: React.MutableRefObject<RenderBounds>;
  left: boolean;
}

interface PlacedBuff {
  index: number;
  buff: Buff;
  top: string;
  left: string;
}

// BuffArc expects a single or array of regular schools. Origin is a distinct
// category with no single school, so collapse it to 'none' for display.
const buffDisplayElement = (type: Buff['type']): TechniqueElement | TechniqueElement[] => {
  if (type === 'origin' || type === undefined) return 'none';
  if (Array.isArray(type) && type.length === 0) return 'none';
  return type;
};

// Per-buff cap. Each arc buff renders at most this many stack icons.
// Independent of the total cap below, which protects against many
// different arc buffs accumulating and freezing the renderer.
const MAX_ARC_ICONS_PER_BUFF = 9;
// Hard total cap on arc icons rendered for one entity. When more arc
// icons would be needed than this, the trailing ones are dropped so the
// scene stays cheap to render. Symptoms of breaching this in the wild
// were multi-thousand icon counts freezing the game (issue #5109).
const MAX_ARC_ICONS_TOTAL = 24;

let counter = 0;

const BuffArcPlacer: React.FC<BuffArcPlacerProps> = ({ buffs, enemyBounds, left }) => {
  const [lastBuffsToPlace, setLastBuffsToPlace] = useState<PlacedBuff[]>([]);

  // Create a stable signature of the buffs to track actual changes
  const buffSignature = React.useMemo(() => {
    return buffs
      .map((buff) => {
        if (buff.combatImage?.position === 'arc') {
          const required = Math.min(
            buff.combatImage.showSingleInstance ? (buff.stacks > 0 ? 1 : 0) : buff.stacks,
            MAX_ARC_ICONS_PER_BUFF,
          );
          return `${buff.uniqueId ?? buff.name}:${required}`;
        }
        return '';
      })
      .filter(Boolean)
      .join(',');
  }, [buffs]);

  const removedBuffs: PlacedBuff[] = [];
  const newBuffs: Buff[] = [];
  let buffsToPlace = [...lastBuffsToPlace];

  const groupKey = (b: Buff): string => b.uniqueId ?? b.name;
  const seenKeys = new Set<string>();

  // Remaining slots available for new arc icons this render. The cap is
  // re-evaluated per render and reserved against the *current* place list,
  // so reducing the cap on a later patch still clamps the visible count.
  let remainingSlots = Math.max(0, MAX_ARC_ICONS_TOTAL - buffsToPlace.length);

  for (const buff of buffs) {
    if (buff.combatImage?.position === 'arc') {
      const key = groupKey(buff);
      seenKeys.add(key);

      const lastBuffs = buffsToPlace.filter((e) => groupKey(e.buff) === key);

      for (let i = 0; i < buffsToPlace.length; i++) {
        if (groupKey(buffsToPlace[i].buff) === key) {
          buffsToPlace[i].buff = buff;
        }
      }

      const required = Math.min(
        buff.combatImage.showSingleInstance ? (buff.stacks > 0 ? 1 : 0) : buff.stacks,
        MAX_ARC_ICONS_PER_BUFF,
      );

      if (lastBuffs.length === required) {
        continue;
      }

      while (lastBuffs.length > required) {
        const toRemove = lastBuffs.splice(0, 1)[0];
        removedBuffs.push(toRemove);

        buffsToPlace = buffsToPlace.filter((e) => e !== toRemove);
        // Removing a stale entry frees a slot in the total budget.
        remainingSlots = Math.min(MAX_ARC_ICONS_TOTAL, remainingSlots + 1);
      }

      const desired = required - lastBuffs.length;
      const newNeeded = Math.max(0, Math.min(desired, remainingSlots));
      for (let i = 0; i < newNeeded; i++) {
        newBuffs.push(buff);
      }
      remainingSlots -= newNeeded;
    }
  }

  // Remove placed buffs whose source buff no longer exists (e.g. a multi-instance buff was destroyed).
  for (const placed of [...buffsToPlace]) {
    if (!seenKeys.has(groupKey(placed.buff))) {
      removedBuffs.push(placed);
      buffsToPlace = buffsToPlace.filter((e) => e !== placed);
    }
  }

  for (const buff of newBuffs) {
    buffsToPlace.push({
      index: counter++,
      buff,
      top: '',
      left: '',
    });
  }

  // Safety net: if the persisted place list ever exceeds the cap (e.g. the
  // cap was lowered by a future patch), trim the trailing entries. The
  // diffing loop above already keeps the list at or below the cap during
  // normal operation, so this only fires as a one-time cleanup.
  if (buffsToPlace.length > MAX_ARC_ICONS_TOTAL) {
    const dropped = buffsToPlace.slice(MAX_ARC_ICONS_TOTAL);
    buffsToPlace = buffsToPlace.slice(0, MAX_ARC_ICONS_TOTAL);
    for (const toDrop of dropped) {
      removedBuffs.push(toDrop);
    }
  }

  const output: ReactNode[] = [];

  for (const toPlace of removedBuffs) {
    const image = getBuffCombatImage(toPlace.buff);
    if (image?.position !== 'arc') continue;
    output.push(
      <BuffArc
        key={`${toPlace.buff.uniqueId ?? toPlace.buff.name}-${toPlace.index}`}
        buffName={toPlace.buff.name}
        dancingWeapon={isDancingWeapon(toPlace.buff)}
        stacks={0}
        combatImage={image}
        animations={''}
        i={0}
        left={toPlace.left}
        top={toPlace.top}
        enemyBounds={enemyBounds}
        needsFlip={!left}
        element={buffDisplayElement(toPlace.buff.type)}
      />,
    );
  }

  const step = 11;
  let current = 0;
  for (let i = 0; i < buffsToPlace.length; i++) {
    const angle = current + step;
    const radians = angle * (Math.PI / 180);

    current -= step * 2;

    const x = Math.cos(radians);
    const y = Math.sin(radians);

    const toPlace = buffsToPlace[i];
    const image = getBuffCombatImage(toPlace.buff);
    if (image?.position !== 'arc') continue;
    toPlace.left = image.effect === 'lightningOrb' ? '18%' : `${-15 + (50 + x * 50)}%`;
    toPlace.top = image.effect === 'lightningOrb' ? '22%' : `${25 + 50 * y}%`;

    output.push(
      <BuffArc
        key={`${toPlace.buff.uniqueId ?? toPlace.buff.name}-${toPlace.index}`}
        buffName={toPlace.buff.name}
        stacks={toPlace.buff.stacks}
        dancingWeapon={isDancingWeapon(toPlace.buff)}
        combatImage={image}
        animations={image.animations?.join(',') ?? ''}
        i={i}
        left={toPlace.left}
        top={toPlace.top}
        enemyBounds={enemyBounds}
        needsFlip={!left}
        element={buffDisplayElement(toPlace.buff.type)}
      />,
    );
  }

  useEffect(() => {
    setTimeout(() => {
      setLastBuffsToPlace(buffsToPlace);
    }, 250);
  }, [buffSignature]);

  return output.reverse();
};

export default React.memo(BuffArcPlacer, BuffComparer);
