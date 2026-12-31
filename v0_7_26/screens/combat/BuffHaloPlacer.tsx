import React, { ReactNode, useEffect, useState } from 'react';
import { Buff, HaloCombatImage } from '../../types/buff';
import { TechniqueElement } from '../../types/element';
import BuffHalo from './BuffHalo';
import { BuffComparer } from './BuffComparer';
import { RenderBounds } from './RenderBounds';

interface BuffHaloPlacerProps {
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

// Shape of the arc over the entity's head. The arc spans HALO_SPAN degrees,
// centred straight up (-90deg). RADIUS_X/Y control how wide and tall the arc
// is, CENTER_TOP sits it above the head (negative = above the avatar box top).
const HALO_SPAN = 100;
const HALO_RADIUS_X = 22;
const HALO_RADIUS_Y = 12;
const HALO_CENTER_TOP = 0;

// BuffHalo expects a single or array of regular schools. Origin is a distinct
// category with no single school, so collapse it to 'none' for display.
const buffDisplayElement = (
  type: Buff['type'],
): TechniqueElement | TechniqueElement[] => {
  if (type === 'origin' || type === undefined) return 'none';
  if (Array.isArray(type) && type.length === 0) return 'none';
  return type;
};
// Per-buff cap. Each halo buff renders at most this many stack icons.
// Independent of the total cap below, which protects against many
// different halo buffs accumulating and freezing the renderer.
const MAX_HALO_ICONS = 7;
// Hard total cap on halo icons rendered for one entity. When more halo
// icons would be needed than this, the trailing ones are dropped so the
// scene stays cheap to render. Symptoms of breaching this in the wild
// were multi-thousand icon counts freezing the game (issue #5109).
const MAX_HALO_ICONS_TOTAL = 14;

let counter = 0;

const requiredFor = (buff: Buff): number => {
  if (buff.combatImage?.position !== 'halo') {
    return 0;
  }
  return Math.min(
    buff.combatImage.showSingleInstance ? (buff.stacks > 0 ? 1 : 0) : buff.stacks,
    MAX_HALO_ICONS,
  );
};

const BuffHaloPlacer: React.FC<BuffHaloPlacerProps> = ({ buffs, enemyBounds, left }) => {
  const [lastBuffsToPlace, setLastBuffsToPlace] = useState<PlacedBuff[]>([]);

  // Create a stable signature of the buffs to track actual changes
  const buffSignature = React.useMemo(() => {
    return buffs
      .map((buff) => {
        if (buff.combatImage?.position === 'halo') {
          return `${buff.uniqueId ?? buff.name}:${requiredFor(buff)}`;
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

  // Remaining slots available for new halo icons this render. The cap is
  // re-evaluated per render and reserved against the *current* place list,
  // so reducing the cap on a later patch still clamps the visible count.
  let remainingSlots = Math.max(0, MAX_HALO_ICONS_TOTAL - buffsToPlace.length);

  for (const buff of buffs) {
    if (buff.combatImage?.position === 'halo') {
      const key = groupKey(buff);
      seenKeys.add(key);

      const lastBuffs = buffsToPlace.filter((e) => groupKey(e.buff) === key);

      for (let i = 0; i < buffsToPlace.length; i++) {
        if (groupKey(buffsToPlace[i].buff) === key) {
          buffsToPlace[i].buff = buff;
        }
      }

      const required = requiredFor(buff);

      if (lastBuffs.length === required) {
        continue;
      }

      while (lastBuffs.length > required) {
        const toRemove = lastBuffs.splice(0, 1)[0];
        removedBuffs.push(toRemove);

        buffsToPlace = buffsToPlace.filter((e) => e !== toRemove);
        // Removing a stale entry frees a slot in the total budget.
        remainingSlots = Math.min(MAX_HALO_ICONS_TOTAL, remainingSlots + 1);
      }

      const desired = required - lastBuffs.length;
      const newNeeded = Math.max(0, Math.min(desired, remainingSlots));
      for (let i = 0; i < newNeeded; i++) {
        newBuffs.push(buff);
      }
      remainingSlots -= newNeeded;
    }
  }

  // Remove placed buffs whose source buff no longer exists.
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
  if (buffsToPlace.length > MAX_HALO_ICONS_TOTAL) {
    const dropped = buffsToPlace.slice(MAX_HALO_ICONS_TOTAL);
    buffsToPlace = buffsToPlace.slice(0, MAX_HALO_ICONS_TOTAL);
    for (const toDrop of dropped) {
      removedBuffs.push(toDrop);
    }
  }

  const output: ReactNode[] = [];

  for (const toPlace of removedBuffs) {
    output.push(
      <BuffHalo
        key={`${toPlace.buff.uniqueId ?? toPlace.buff.name}-${toPlace.index}`}
        buffName={toPlace.buff.name}
        stacks={0}
        combatImage={toPlace.buff.combatImage as HaloCombatImage}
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

  const count = buffsToPlace.length;
  for (let i = 0; i < count; i++) {
    // Spread icons symmetrically across the arc, centred straight up.
    const t = count === 1 ? 0.5 : i / (count - 1);
    const angle = -90 + (t - 0.5) * HALO_SPAN;
    const radians = angle * (Math.PI / 180);

    const x = Math.cos(radians);
    const y = Math.sin(radians);

    const toPlace = buffsToPlace[i];
    toPlace.left = `${-15 + (50 + x * HALO_RADIUS_X)}%`;
    toPlace.top = `${HALO_CENTER_TOP + HALO_RADIUS_Y * y}%`;

    output.push(
      <BuffHalo
        key={`${toPlace.buff.uniqueId ?? toPlace.buff.name}-${toPlace.index}`}
        buffName={toPlace.buff.name}
        stacks={toPlace.buff.stacks}
        combatImage={toPlace.buff.combatImage as HaloCombatImage}
        animations={toPlace.buff.combatImage?.animations?.join(',') ?? ''}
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

export default React.memo(BuffHaloPlacer, BuffComparer);
