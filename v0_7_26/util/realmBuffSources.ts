import { Buff } from '../types/buff';
import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import {
  ArtefactItem,
  ClothingItem,
  MountItem,
  PillarShardItem,
  CondensationArtItem,
  TalismanItem,
} from '../types/item';
import { Realm, realms } from '../types/realm';
import { itemMap } from '../data/items/items';

/**
 * Buff sources the player could carry into combat that are NOT reachable by
 * walking stance techniques (which is what buildConditionKeysFromStances does
 * first). Currently:
 *   - Pillar Creation shards (combat buffs; only meaningful once at or past
 *     pillarCreation. Issue #6735.)
 *   - Qi Condensation art (combat buffs; meaningful once at or past
 *     qiCondensation. Same issue.)
 *   - Persistent month-buffs the player currently holds (corruption /
 *     formation / blueprint / sickness buffs - typically written by realm
 *     events at worldShaping+).
 *
 * Returned buffs are flat (no stacks), so the condition picker only needs the
 * name/flag/buffType metadata. `collectBuffsFromTechniques` walks them via the
 * same recursion as stance techniques, so children reached via buffSelf /
 * convertSelf / merge etc. also appear in the dropdown.
 */
export const collectRealmConditionBuffs = (
  player: Pick<PlayerEntity, 'realm' | 'monthBuffs'> | undefined,
  _breakthrough: Pick<BreakthroughState, 'pillarCreation' | 'qiCondensation'> | undefined,
): Buff[] => {
  const buffs: Buff[] = [];

  const playerRealm: Realm = (player?.realm ?? 'mundane') as Realm;
  const inOrAbove = (realm: Realm) => realms.indexOf(playerRealm) >= realms.indexOf(realm);

  // Pulled from the breakthrough state's pillar grid; pillarStats exposes the
  // resolved combat buffs, but the picker shows them regardless of whether
  // they are currently activated so the player can author rules ahead of
  // swapping shards.
  if (inOrAbove('pillarCreation')) {
    const shards = _breakthrough?.pillarCreation?.shards ?? [];
    for (const shardRef of shards) {
      const shard = itemMap[shardRef.shard] as PillarShardItem | undefined;
      if (!shard || shard.kind !== 'pillar_shard') continue;
      // The condition picker should reflect the shard branch selected in the
      // pillar layout, just like getPillarCreationStats does for combat.
      const variant = shard.variants?.[shardRef.variantIndex ?? 0];
      for (const cb of variant?.combatBuffs ?? []) {
        if (cb.buff) buffs.push(cb.buff);
      }
    }
  }

  if (inOrAbove('qiCondensation')) {
    const art = _breakthrough?.qiCondensation?.art;
    if (art) {
      const condArt = itemMap[art.name] as CondensationArtItem | undefined;
      if (condArt?.kind === 'condensation_art') {
        for (const cb of condArt.combatBuffs ?? []) {
          if (cb.buff) buffs.push(cb.buff);
        }
      }
    }
  }

  // Persistent buffs currently carried on the player. The picker shows them
  // regardless of realm tier because they're whatever the player has equipped;
  // tallied flat (canonical names from rehydration are already in player.monthBuffs).
  if (player?.monthBuffs) {
    for (const saved of player.monthBuffs) {
      if (saved) buffs.push(saved);
    }
  }

  return buffs;
};

/**
 * Buff sources from the player's currently equipped combat items: clothing,
 * talismans, artefacts, mount. Surfaced into the stance rule and item rule
 * condition pickers so authors can target effects like the "Stacks of Martyred
 * Zeal" condition the user requested in issue #7156. That is, buffs the player
 * only has because they are wearing or wielding the item, not buffs reachable
 * by walking stance techniques.
 *
 * Cauldron and flame slots are skipped: those are crafting-only items whose
 * buffs are `CraftingBuff`, not combat `Buff`, so they never appear in the
 * combat entity's variable scope and a stance or item rule cannot meaningfully
 * gate on them.
 *
 * Returned buffs are flat, with no stacks. The downstream
 * `collectBuffsFromTechniques` walk reaches any sub-buffs via buffSelf,
 * convertSelf, and merge.
 */
export const collectEquippedItemConditionBuffs = (
  player: PlayerEntity | undefined,
): Buff[] => {
  if (!player) return [];
  const buffs: Buff[] = [];

  const collectFrom = (item: ClothingItem | TalismanItem | ArtefactItem | MountItem) => {
    for (const entry of item.buffs ?? []) {
      if (entry.buff) buffs.push(entry.buff);
    }
  };

  if (player.clothing) {
    const clothing = itemMap[player.clothing.name] as ClothingItem | undefined;
    if (clothing?.kind === 'clothing') collectFrom(clothing);
  }

  for (const talisman of player.talismans ?? []) {
    if (!talisman) continue;
    const item = itemMap[talisman.name] as TalismanItem | undefined;
    if (item?.kind === 'talisman') collectFrom(item);
  }

  for (const artefact of player.artefacts ?? []) {
    if (!artefact) continue;
    const item = itemMap[artefact.name] as ArtefactItem | undefined;
    if (item?.kind === 'artefact') collectFrom(item);
  }

  if (player.mount) {
    const mount = itemMap[player.mount.name] as MountItem | undefined;
    if (mount?.kind === 'mount') collectFrom(mount);
  }

  return buffs;
};
