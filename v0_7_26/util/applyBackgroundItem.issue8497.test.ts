/**
 * Regression test for issue #8497: "Doesn't auto equip the cloud when
 * starting a new game".
 *
 * The Storm Chaser teen background grants a Fading Cloud mount. Players who
 * picked that background expected the cloud to land in the mount slot on
 * new-game creation (mirroring how the Militia Soldier background drops
 * tatteredPlateMail into the clothing slot, Forge Orphan puts a wornCauldron
 * in the cauldron slot, etc.). Instead the cloud ended up in the spatial
 * ring inventory and the mount slot stayed empty until the player manually
 * equipped it.
 *
 * Root cause: NewGameScreen.launchGame's background.items loop only
 * auto-equipped clothing, artefact, talisman, and cauldron kinds. Anything
 * else, including mount, fell through to the inventory branch.
 *
 * The auto-equip decision was extracted into applyBackgroundItem so it could
 * be tested without rendering the screen. This file pins the helper's
 * behaviour for every background-granted item kind and especially the mount
 * branch that was missing in the original screen logic.
 */
import { describe, expect, it } from 'vitest';

import { applyBackgroundItem } from './applyBackgroundItem';
import { fadingCloud } from '../data/items/mount/fadingCloud';
import { tatteredPlateMail } from '../data/items/clothing/tatteredPlateMail';
import { decayedDagger } from '../data/items/artefacts/decayedDagger';
import { rustedTalisman } from '../data/items/talisman/rustedTalisman';
import { wornCauldron } from '../data/items/cauldron/wornCauldron';
import { healingPills } from '../data/items/pills/combatPills/healingPill';
import type { Item } from '../types/item';
import type { PlayerEntity } from '../types/entity';

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    imageIndex: 0,
    destiny: [],
    realm: 'bodyForging',
    realmProgress: 'Middle',
    qi: 500,
    hp: 5000,
    sex: 'male',
    forename: 'Tester',
    surname: '',
    physicalStats: {
      flesh: 5,
      digestion: 5,
      muscles: 5,
      dantian: 5,
      meridians: 5,
      eyes: 5,
    },
    socialStats: {
      charisma: 0,
      lifespan: 90,
      age: 18,
      battlesense: 0,
      craftskill: 0,
      artefactslots: 1,
      talismanslots: 1,
      condenseEfficiency: 0,
      pillsPerRound: 1,
      pillReplication: 0,
    },
    affinities: {
      weapon: 0,
      blood: 0,
      celestial: 0,
      cloud: 0,
      blossom: 0,
      none: 0,
      fist: 0,
    },
    reputation: {},
    stances: [],
    clothing: undefined,
    talismans: [],
    artefacts: [],
    cauldron: undefined,
    flame: undefined,
    mount: undefined,
    craftingLoadout: [],
    craftingTechniques: [{ technique: 'Wait' }],
    knownTechniques: [],
    background: [],
    ...overrides,
  }) as PlayerEntity;

describe('applyBackgroundItem (issue #8497: auto-equip the cloud)', () => {
  it('keeps every item in a collection when equipment slots are occupied', () => {
    const player = makePlayer();
    const bundle = [fadingCloud, tatteredPlateMail, decayedDagger, rustedTalisman, wornCauldron];
    for (const item of bundle) {
      expect(applyBackgroundItem(player, item).equipped).toBe(true);
    }
    for (const item of bundle) {
      const extra = { ...item, name: `${item.name} spare` };
      expect(applyBackgroundItem(player, extra).equipped).toBe(false);
    }
    expect(player.mount?.name).toBe(fadingCloud.name);
    expect(player.clothing?.name).toBe(tatteredPlateMail.name);
    expect(player.artefacts).toEqual([{ name: decayedDagger.name }]);
    expect(player.talismans).toEqual([{ name: rustedTalisman.name }]);
    expect(player.cauldron?.name).toBe(wornCauldron.name);
  });

  it('fills additional artefact slots without replacing earlier collection items', () => {
    const player = makePlayer();
    player.socialStats.artefactslots = 2;
    expect(applyBackgroundItem(player, decayedDagger).equipped).toBe(true);
    expect(applyBackgroundItem(player, decayedDagger).equipped).toBe(true);
    expect(applyBackgroundItem(player, decayedDagger).equipped).toBe(false);
    expect(player.artefacts).toHaveLength(2);
  });

  it('auto-equips a mount-kind background item into player.mount', () => {
    const player = makePlayer({ mount: undefined });

    const result = applyBackgroundItem(player, fadingCloud);

    expect(result.equipped).toBe(true);
    expect(player.mount).toEqual({ name: 'Fading Cloud' });
  });

  it('still routes non-equipment kinds (e.g. pill) to inventory', () => {
    const player = makePlayer();
    const pill: Item = healingPills[0];

    const result = applyBackgroundItem(player, pill);

    expect(result.equipped).toBe(false);
    // getItemKey concatenates hiddenPotential (default 0) onto the name; assert
    // the key starts with the pill name so this stays robust to other fields.
    expect(result.inventoryKey?.startsWith(pill.name)).toBe(true);
    // player.mount must remain untouched; non-mount items must not write to it.
    expect(player.mount).toBeUndefined();
  });

  it('keeps the existing auto-equip branches working', () => {
    const player = makePlayer();

    expect(applyBackgroundItem(player, tatteredPlateMail)).toEqual({ equipped: true });
    expect(player.clothing).toEqual({ name: tatteredPlateMail.name });

    expect(applyBackgroundItem(player, decayedDagger)).toEqual({ equipped: true });
    expect(player.artefacts).toEqual([{ name: decayedDagger.name }]);

    expect(applyBackgroundItem(player, rustedTalisman)).toEqual({ equipped: true });
    expect(player.talismans).toEqual([{ name: rustedTalisman.name }]);

    expect(applyBackgroundItem(player, wornCauldron)).toEqual({ equipped: true });
    expect(player.cauldron).toEqual({ name: wornCauldron.name });
  });

  it('Storm Chaser background mount grant ends up in player.mount, not inventory', () => {
    // Mirrors the loop in NewGameScreen.launchGame that the helper replaced.
    // If the helper ever drops the mount branch, this is the failure that
    // catches it.
    const player = makePlayer({ mount: undefined });
    const collected: Item[] = [];

    for (const item of [fadingCloud]) {
      const result = applyBackgroundItem(player, item);
      if (result.equipped) continue;
      collected.push({ ...item });
    }

    expect(player.mount).toEqual({ name: 'Fading Cloud' });
    expect(collected).toEqual([]);
  });
});
