import { getGuidanceRecipes, getPurchasedGuidanceItems } from './guidanceRecipes';
import { describe, expect, it } from 'vitest';
import type { SectDisciple, SectTechniqueSchool } from '../../types/sect';
import { guidanceSlipMissions } from '../../data/quests/sectLocations/slipMissions';
import { beastPuppetTypes } from '../trainingGround/beastPuppetData';
import {
  createGuidanceTarget,
  getGuidancePuppets,
  makeGuidanceCombat,
  makeGuidanceFighter,
  makeGuidanceBreakthrough,
  prepareDiscipleGuidance,
} from './guidanceData';
import { getGuidanceAssetUrl, normalizeGuidanceEntityImage } from './guidanceImageUrls';
import { sectDiscipleVisuals } from '../../data/sect/sectDiscipleVisuals';
import { realms } from '../../types/realm';
import { getTotalStances } from '../../util/getTotalStances';
import { getExpectedBattlesense } from '../../util/getExpectedBattlesense';
import { getBattlesenseBonus } from '../../util/getBattlesenseBonus';
import { bloodTechniques } from '../../data/techniques/blood/bloodTechniques';
import { blossomTechniques } from '../../data/techniques/blossom/blossomTechniques';
import { celestialTechniques } from '../../data/techniques/celestial/celestialTechniques';
import { cloudTechniques } from '../../data/techniques/cloud/cloudTechniques';
import { fistTechniques } from '../../data/techniques/fist/fistTechniques';
import { weaponTechniques } from '../../data/techniques/weapon/weaponTechniques';
import type { Technique } from '../../types/technique';
import { techniques, techniqueMap } from '../../data/techniques/techniques';
import { tournamentMonsters } from '../../data/monsters/tournament/tournament';
import { fighterSchool } from '../../data/guidance/guidanceLibrary';
import { itemMap } from '../../data/items/items';
import { recipes } from '../../data/items/recipes/recipes';
import { getMaxQiDroplets } from '../../util/getMaxQiDroplets';
import { getFullItem } from '../../util/getFullItem';
import { maxRealmAffinity } from '../../util/maxRealmAffinity';
import { getGuidanceEquipmentWeight } from './guidanceBuild';
import { blossomfallRobePlus } from '../../data/items/clothing/blossomfallRobe';

const schoolPools: Record<SectTechniqueSchool, Technique[]> = {
  blood: bloodTechniques,
  blossom: blossomTechniques,
  celestial: celestialTechniques,
  cloud: cloudTechniques,
  fist: fistTechniques,
  weapon: weaponTechniques,
};

const disciple: SectDisciple = {
  memberType: 'generated',
  id: 'guidance-test',
  forename: 'Test',
  surname: 'Disciple',
  sex: 'female',
  visualId: 'femaleI',
  rank: 'outerDisciple',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  ageMonths: 240,
  aptitude: 0.5,
  coreCompressions: 0,
  monthsAtProgress: 0,
  monthsRequiredForProgress: 12,
  school: 'fist',
  inductedAt: { year: 1, month: 1, day: 1 },
  rankedAt: { year: 1, month: 1, day: 1 },
};

describe('disciple guidance setup', () => {
  it('samples Meridian Opening talismans sold by shops alongside craftable gear', () => {
    const stock = getPurchasedGuidanceItems();
    expect(stock.has('Flow Talisman (II)')).toBe(true);
    expect(stock.has('Metal Shard Talisman (II)')).toBe(true);
    const pool = prepareDiscipleGuidance(disciple).equipmentPool ?? [];
    const soldTalismans = pool.filter(
      ({ name }) =>
        itemMap[name].kind === 'talisman' &&
        itemMap[name].realm === 'meridianOpening' &&
        stock.has(name),
    );
    expect(new Set(soldTalismans.map(({ name }) => name)).size).toBeGreaterThanOrEqual(2);
  });

  it('rewards each guidance mission with one slip and one fragment', () => {
    for (const quest of guidanceSlipMissions) {
      expect(
        quest.rewards.filter((reward) => reward.kind === 'item').map((reward) => reward.amount),
      ).toEqual([1, 1]);
    }
  });

  it('scales every puppet phase without changing the training-ground definition', () => {
    const pupil: SectDisciple = { ...disciple, realm: 'lifeFlourishing' };
    const profile = prepareDiscipleGuidance(pupil);
    const puppet = beastPuppetTypes.find((entry) => entry.name === 'Feng Hao');
    if (!puppet) throw new Error('Missing multi-phase puppet');
    const original = puppet.createPuppet(1, pupil.realm, 'Late');
    const trial = makeGuidanceCombat(pupil, profile, puppet, 1, {}, 0.25);
    expect(original.phases?.length).toBeGreaterThan(0);
    for (const [index, phase] of [trial.enemies[0], ...(trial.enemies[0].phases ?? [])].entries()) {
      const baseline = [original, ...(original.phases ?? [])][index];
      expect(phase.statMultipliers?.hp).toBe((baseline.statMultipliers?.hp ?? 1) * 0.25);
      expect(phase.statMultipliers?.power).toBe((baseline.statMultipliers?.power ?? 1) * 0.25);
    }
    expect(puppet.createPuppet(1, pupil.realm, 'Late')).toEqual(original);
  });
  it('removes reward-only and dropped gear from legacy guidance and limits research-only gear', () => {
    for (const realm of [
      'meridianOpening',
      'qiCondensation',
      'coreFormation',
      'pillarCreation',
      'lifeFlourishing',
    ] as const) {
      for (let index = 0; index < 12; index++) {
        const pupil = { ...disciple, realm, school: 'celestial' as const, id: `sources-${index}` };
        const profile = prepareDiscipleGuidance(pupil);
        const allowed = getGuidanceRecipes(pupil, false);
        const purchased = getPurchasedGuidanceItems();
        expect(allowed.filter((recipe) => !purchased.has(recipe.name)).length).toBeLessThanOrEqual(
          1,
        );
        const allowedNames = new Set(
          allowed.flatMap((recipe) => [
            recipe.baseItem.name,
            recipe.perfectItem.name,
            ...(recipe.sublimeItem ? [recipe.sublimeItem.name] : []),
          ]),
        );
        for (const name of purchased)
          if (itemMap[name]?.kind === 'talisman' && itemMap[name].realm === realm)
            allowedNames.add(name);
        for (const item of profile.equipmentPool ?? [])
          expect(allowedNames.has(item.name), item.name).toBe(true);
        expect(profile.equipmentPool?.some((item) => item.name.includes('Lu Bu Lin Sash'))).toBe(
          false,
        );
        const migrated = prepareDiscipleGuidance(
          {
            ...pupil,
            guidance: {
              ...profile,
              techniquePoolVersion: 7,
              equipment: {
                clothing: { name: 'Lu Bu Lin Sash+ (II)' },
                talismans: [{ name: 'Lu Bu Lin Insignia+ (II)' }],
                artefacts: [{ name: 'Thousand Year Blade' }],
              },
            },
          },
          { newRequest: false },
        );
        expect(migrated.style).toEqual(profile.style);
        const equipped = [
          migrated.equipment?.clothing,
          ...(migrated.equipment?.talismans ?? []),
          ...(migrated.equipment?.artefacts ?? []),
        ].filter((item) => item !== undefined);
        expect(equipped.length).toBeGreaterThan(0);
        for (const item of equipped) expect(allowedNames.has(item.name), item.name).toBe(true);
        expect(
          prepareDiscipleGuidance({ ...pupil, guidance: migrated }, { newRequest: false }),
        ).toEqual(migrated);
      }
    }
  });

  it.each(['coreFormation', 'pillarCreation', 'lifeFlourishing'] as const)(
    'equips the best available current-realm clothing in %s and corrects legacy defaults',
    (realm) => {
      for (let index = 0; index < 20; index++) {
        const pupil = { ...disciple, realm, school: 'blossom' as const, id: `default-${index}` };
        const profile = prepareDiscipleGuidance(pupil);
        const clothing = profile.equipment?.clothing;
        if (!clothing || !profile.equipment) throw new Error('Missing clothing');
        expect(itemMap[clothing.name].realm).toBe(realm);
        const equipped = itemMap[clothing.name];
        if (equipped.kind !== 'clothing') throw new Error('Expected clothing');
        const options = getGuidanceRecipes(pupil, false)
          .map((recipe) => recipe.sublimeItem ?? recipe.perfectItem)
          .filter((item) => item.kind === 'clothing' && item.realm === realm);
        expect(getGuidanceEquipmentWeight(itemMap[clothing.name], pupil.school)).toBe(
          Math.max(...options.map((item) => getGuidanceEquipmentWeight(item, pupil.school))),
        );
        const wrongClothing = itemMap['Ying Meihua Sash S (IV)'];
        if (!wrongClothing) throw new Error('Missing off-school clothing');
        const legacy = {
          ...profile,
          techniquePoolVersion: 5,
          equipment: { ...profile.equipment, clothing: { name: wrongClothing.name } },
        };
        const migrated = prepareDiscipleGuidance(
          { ...pupil, guidance: legacy },
          { newRequest: false },
        );
        expect(migrated.style).toEqual(profile.style);
        const corrected = migrated.equipment?.clothing;
        if (!corrected) throw new Error('Missing corrected clothing');
        expect(itemMap[corrected.name].realm).toBe(realm);
        expect(getGuidanceEquipmentWeight(itemMap[corrected.name], pupil.school)).toBe(
          getGuidanceEquipmentWeight(itemMap[clothing.name], pupil.school),
        );
        expect(
          prepareDiscipleGuidance({ ...pupil, guidance: migrated }, { newRequest: false })
            .equipment,
        ).toEqual(migrated.equipment);
      }
    },
  );

  it('does not treat fist clothing with shared buffs as blossom gear', () => {
    const fistClothing = itemMap['Ying Meihua Sash S (IV)'];
    expect(fistClothing).toBeDefined();
    expect(getGuidanceEquipmentWeight(fistClothing, 'blossom')).toBe(1);
    expect(getGuidanceEquipmentWeight(fistClothing, 'fist')).toBe(6);
    const pupil = { ...disciple, realm: 'coreFormation' as const, school: 'blossom' as const };
    const profile = prepareDiscipleGuidance(pupil);
    if (!profile.equipment) throw new Error('Missing equipment');
    const legacy = {
      ...profile,
      techniquePoolVersion: 6,
      equipment: { ...profile.equipment, clothing: { name: fistClothing.name } },
    };
    const migrated = prepareDiscipleGuidance({ ...pupil, guidance: legacy }, { newRequest: false });
    const clothing = migrated.equipment?.clothing;
    if (!clothing) throw new Error('Missing clothing');
    const item = itemMap[clothing.name];
    if (item.kind !== 'clothing') throw new Error('Expected clothing');
    expect(item.realm).toBe('coreFormation');
    const availableClothing = getGuidanceRecipes(pupil, false)
      .map((recipe) => recipe.sublimeItem ?? recipe.perfectItem)
      .filter((candidate) => candidate.kind === 'clothing');
    expect(getGuidanceEquipmentWeight(item, pupil.school)).toBe(
      Math.max(
        ...availableClothing.map((candidate) =>
          getGuidanceEquipmentWeight(candidate, pupil.school),
        ),
      ),
    );
    expect(item.name).not.toBe(fistClothing.name);
    expect(migrated.equipmentPool).toContainEqual(clothing);
    expect(migrated.style).toEqual(profile.style);
  });

  it('weights mechanical school interactions above general-purpose gear', () => {
    expect(getGuidanceEquipmentWeight(blossomfallRobePlus, 'blossom')).toBe(6);
    expect(getGuidanceEquipmentWeight(blossomfallRobePlus, 'fist')).toBe(1);
  });

  it.each([
    'meridianOpening',
    'qiCondensation',
    'coreFormation',
    'pillarCreation',
    'lifeFlourishing',
  ] as const)('samples an expanded persistent gear pool per equipment type in %s', (realm) => {
    for (const school of ['blood', 'blossom', 'celestial', 'cloud', 'fist', 'weapon'] as const) {
      for (let index = 0; index < 10; index++) {
        const pupil = { ...disciple, realm, school, id: `small-pool-${index}` };
        const profile = prepareDiscipleGuidance(pupil);
        for (const kind of ['clothing', 'talisman', 'artefact'] as const) {
          const options =
            profile.equipmentPool?.filter((desc) => itemMap[desc.name].kind === kind) ?? [];
          const availableCount = new Set(
            getGuidanceRecipes(pupil, false)
              .map((recipe) => recipe.sublimeItem ?? recipe.perfectItem)
              .filter((item) => item.kind === kind)
              .map((item) => item.name),
          ).size;
          expect(options.length, `${realm}:${school}:${kind}`).toBeGreaterThanOrEqual(
            Math.min(4, availableCount),
          );
          expect(options.length, `${realm}:${school}:${kind}`).toBeLessThanOrEqual(7);
          expect(new Set(options.map((desc) => desc.name)).size).toBe(options.length);
        }
        expect(prepareDiscipleGuidance({ ...pupil, guidance: profile }).equipmentPool).toEqual(
          profile.equipmentPool,
        );
      }
    }
  });

  it('prefers school-compatible defaults within the restricted equipment pool', () => {
    for (const school of ['blossom', 'fist'] as const) {
      for (let index = 0; index < 32; index++) {
        const profile = prepareDiscipleGuidance({
          ...disciple,
          realm: 'coreFormation',
          school,
          id: `bias-${index}`,
        });
        const clothing = profile.equipment?.clothing;
        if (!clothing) throw new Error('Missing clothing');
        const offered = (profile.equipmentPool ?? [])
          .map((desc) => itemMap[desc.name])
          .filter((item) => item.kind === 'clothing');
        expect(getGuidanceEquipmentWeight(itemMap[clothing.name], school)).toBe(
          Math.max(...offered.map((item) => getGuidanceEquipmentWeight(item, school))),
        );
      }
    }
  });

  it('replaces a legacy catalog-wide pool without changing the edited build or equipment', () => {
    const profile = prepareDiscipleGuidance(disciple);
    const old = {
      ...profile,
      techniquePoolVersion: 4,
      equipmentPool: recipes.map((recipe) => ({
        name: (recipe.sublimeItem ?? recipe.perfectItem).name,
      })),
    };
    const migrated = prepareDiscipleGuidance({ ...disciple, guidance: old }, { newRequest: false });
    expect(migrated.style).toEqual(old.style);
    expect(migrated.equipment).toEqual(old.equipment);
    expect(migrated.requests).toBe(old.requests);
    expect(migrated.equipmentPool?.length).toBeLessThan(old.equipmentPool.length);
    expect(
      prepareDiscipleGuidance({ ...disciple, guidance: migrated }, { newRequest: false })
        .equipmentPool,
    ).toEqual(migrated.equipmentPool);
  });
  it.each(realms.slice(realms.indexOf('coreFormation')))(
    'starts %s guidance with a stable condensation art and a full droplet pool',
    (realm) => {
      const pupil = { ...disciple, realm };
      const profile = prepareDiscipleGuidance(pupil);
      const player = makeGuidanceFighter(pupil, profile);
      const breakthrough = makeGuidanceBreakthrough(pupil, profile);
      const art = profile.condensationArt ? getFullItem(profile.condensationArt) : undefined;
      expect(art?.kind).toBe('condensation_art');
      expect(player.qiDroplets).toBe(getMaxQiDroplets(player, breakthrough));
      expect(player.qiDroplets).toBeGreaterThan(0);
      expect(prepareDiscipleGuidance({ ...pupil, guidance: profile }).condensationArt).toEqual(
        profile.condensationArt,
      );
      const old = { ...profile, condensationArt: undefined };
      expect(
        prepareDiscipleGuidance({ ...pupil, guidance: old }, { newRequest: false }).condensationArt,
      ).toEqual(profile.condensationArt);
      const puppet = beastPuppetTypes.find((entry) => entry.baseRealm === 'coreFormation');
      if (!puppet) throw new Error('Missing Core Formation puppet');
      const combat = makeGuidanceCombat(pupil, profile, puppet, 1, {});
      expect(combat.playerState?.stats.qiDroplets).toBe(player.qiDroplets);
      expect(combat.playerState?.maxqiDroplets).toBe(player.qiDroplets);
      for (const buff of art?.kind === 'condensation_art' ? (art.combatBuffs ?? []) : []) {
        expect(combat.playerState?.buffs.some((active) => active.name === buff.buff.name)).toBe(
          true,
        );
      }
    },
  );

  it('has no condensation art or droplets before Core Formation', () => {
    const profile = prepareDiscipleGuidance(disciple);
    expect(profile.condensationArt).toBeUndefined();
    expect(makeGuidanceFighter(disciple, profile).qiDroplets).toBe(0);
    expect(makeGuidanceBreakthrough(disciple, profile).qiCondensation).toBeUndefined();
  });

  it('rounds disciple physical stats down to whole numbers for guidance trials', () => {
    const pupil: SectDisciple = { ...disciple, realm: 'qiCondensation' };
    const profile = prepareDiscipleGuidance(pupil);
    const fighter = makeGuidanceFighter(pupil, profile);

    expect(fighter.physicalStats.eyes).toBe(11);
    expect(Object.values(fighter.physicalStats).every(Number.isInteger)).toBe(true);
  });

  it('assigns realm-appropriate affinity to each guidance disciple school', () => {
    const schools: SectTechniqueSchool[] = [
      'blood',
      'blossom',
      'celestial',
      'cloud',
      'fist',
      'weapon',
    ];
    for (const school of schools) {
      const pupil = { ...disciple, school };
      const fighter = makeGuidanceFighter(pupil, prepareDiscipleGuidance(pupil));
      const schoolAffinityCap = maxRealmAffinity[pupil.realm];
      expect(fighter.affinities[school]).toBe(schoolAffinityCap);
      for (const otherSchool of schools.filter((entry) => entry !== school)) {
        expect(fighter.affinities[otherSchool]).toBe(schoolAffinityCap * 0.6);
      }
    }

    const blossomDisciple: SectDisciple = { ...disciple, school: 'blossom' };
    const profile = prepareDiscipleGuidance(blossomDisciple);
    const puppet = beastPuppetTypes.find((entry) => entry.baseRealm === blossomDisciple.realm);
    if (!puppet) throw new Error('Missing Meridian Opening beast puppet');
    const combat = makeGuidanceCombat(blossomDisciple, profile, puppet, 1, {});

    expect(combat.playerState?.stats.blossomAffinity).toBe(
      Math.floor(maxRealmAffinity[blossomDisciple.realm] * 0.2),
    );
    expect(combat.playerState?.stats.fistAffinity).toBe(
      Math.floor(maxRealmAffinity[blossomDisciple.realm] * 0.6 * 0.2),
    );
  });

  it('fills the pool including droplet capacity granted by equipment', () => {
    const pupil = { ...disciple, realm: 'coreFormation' as const };
    const profile = prepareDiscipleGuidance(pupil);
    const clothing = profile.equipment?.clothing;
    if (!clothing || !profile.equipment) throw new Error('Missing clothing');
    const equipment = {
      ...profile.equipment,
      clothing: { ...clothing, harmonyAugment: { type: 'returningCycle' as const, quality: 4 } },
    };
    const equipped = { ...profile, equipment };
    const player = makeGuidanceFighter(pupil, equipped);
    expect(player.qiDroplets).toBe(
      getMaxQiDroplets(player, makeGuidanceBreakthrough(pupil, equipped)),
    );
    const art = profile.condensationArt ? getFullItem(profile.condensationArt) : undefined;
    expect(player.qiDroplets).toBeGreaterThan(art?.maxDroplets ?? 0);
  });
  it('starts with authored technique sequences and retains only eligible equipment', () => {
    const schools: SectTechniqueSchool[] = [
      'blood',
      'blossom',
      'celestial',
      'cloud',
      'fist',
      'weapon',
    ];
    for (const school of schools) {
      const pupil = { ...disciple, school };
      const profile = prepareDiscipleGuidance(pupil);
      const authored = tournamentMonsters.find(
        (fighter) =>
          fighter.realm === pupil.realm &&
          fighterSchool(fighter) === pupil.school &&
          fighter.stances.length === profile.style.stances.length &&
          fighter.stances.every((stance) =>
            profile.style.stances.some(
              (stored) =>
                stored.name === stance.name &&
                stored.techniques.join('|') ===
                  stance.techniques.map((technique) => technique.name).join('|'),
            ),
          ),
      );
      expect(authored).toBeDefined();
      if (!authored) throw new Error('Missing authored build');
      const allowed = new Set(
        getGuidanceRecipes(pupil, Boolean(authored.mount)).flatMap((recipe) => [
          recipe.baseItem.name,
          recipe.perfectItem.name,
          ...(recipe.sublimeItem ? [recipe.sublimeItem.name] : []),
        ]),
      );
      for (const name of getPurchasedGuidanceItems())
        if (itemMap[name]?.kind === 'talisman' && itemMap[name].realm === pupil.realm)
          allowed.add(name);
      for (const item of profile.equipmentPool ?? [])
        expect(allowed.has(item.name), item.name).toBe(true);
    }
  });

  it.each([
    'meridianOpening',
    'qiCondensation',
    'coreFormation',
    'pillarCreation',
    'lifeFlourishing',
  ] as const)('provides persistent realm-relevant equipment and quality through %s', (realm) => {
    const pupil = { ...disciple, realm };
    const profile = prepareDiscipleGuidance(pupil);
    const pool = profile.equipmentPool ?? [];
    const crafted = new Set(
      recipes.flatMap((recipe) => [
        recipe.perfectItem.name,
        ...(recipe.sublimeItem ? [recipe.sublimeItem.name] : []),
      ]),
    );
    const currentRealm = pool.filter(
      (item) => itemMap[item.name].realm === realm && crafted.has(item.name),
    );
    expect(currentRealm.length).toBeGreaterThan(0);
    for (const item of currentRealm) {
      if (realms.indexOf(realm) >= realms.indexOf('coreFormation')) {
        if (item.harmonyAugment) {
          expect(item.harmonyAugment.quality).toBeGreaterThanOrEqual(1);
          expect(item.harmonyAugment.quality).toBeLessThanOrEqual(4);
        }
      } else expect(item.harmonyAugment).toBeUndefined();
    }
    if (realms.indexOf(realm) >= realms.indexOf('coreFormation')) {
      expect(currentRealm.some((item) => item.harmonyAugment)).toBe(true);
    }
    const fighter = makeGuidanceFighter(pupil, profile);
    expect(fighter.clothing).toEqual(profile.equipment?.clothing);
    expect(fighter.artefacts).toEqual(profile.equipment?.artefacts);
    expect(fighter.talismans).toEqual(profile.equipment?.talismans);
    const again = prepareDiscipleGuidance({ ...pupil, guidance: profile });
    expect(again.equipment).toEqual(profile.equipment);
    expect(again.equipmentPool).toEqual(pool);
    expect(prepareDiscipleGuidance(pupil)).toEqual(profile);
  });

  it('removes an over-realm mirror from a saved loadout and its picker pool', () => {
    const profile = prepareDiscipleGuidance(disciple);
    if (!profile.equipment || !profile.equipmentPool) throw new Error('Missing equipment');
    const mirror = { name: 'Prismatic Tide Mirror S' };
    const restored = prepareDiscipleGuidance(
      {
        ...disciple,
        guidance: {
          ...profile,
          equipment: { ...profile.equipment, artefacts: [...profile.equipment.artefacts, mirror] },
          equipmentPool: [...profile.equipmentPool, mirror],
        },
      },
      { newRequest: false },
    );
    expect(restored.equipment).toEqual(profile.equipment);
    expect(restored.equipmentPool).toEqual(profile.equipmentPool);
  });

  it.each([false, true])('repairs a two-slot Meridian Opening save (equipped: %s)', (equipped) => {
    const profile = prepareDiscipleGuidance(disciple);
    const options = [{ name: 'Te Jinshu Insignia+ (II)' }, { name: 'Metal Shard Talisman (II)' }];
    const restored = prepareDiscipleGuidance(
      {
        ...disciple,
        guidance: {
          ...profile,
          equipmentSlots: { talismans: 2, artefacts: 1 },
          equipment: { talismans: equipped ? options : [], artefacts: [] },
          equipmentPool: options,
        },
      },
      { newRequest: false },
    );
    expect(makeGuidanceFighter(disciple, restored).socialStats.talismanslots).toBe(1);
    expect(restored.equipmentSlots?.talismans).toBe(1);
    expect(restored.equipment?.talismans).toEqual(equipped ? options.slice(0, 1) : []);
    expect(restored.equipmentPool).toEqual(options);
  });

  it('adds equipment to older profiles while retaining guidance edits', () => {
    const profile = prepareDiscipleGuidance(disciple);
    const old = {
      ...profile,
      equipment: undefined,
      equipmentPool: undefined,
      techniquePoolVersion: 2,
    };
    const migrated = prepareDiscipleGuidance({ ...disciple, guidance: old }, { newRequest: false });
    expect(migrated.style).toEqual(old.style);
    expect(migrated.requests).toBe(old.requests);
    expect(migrated.equipment?.clothing).toBeDefined();
    expect(migrated.equipmentPool?.length).toBeGreaterThan(0);
  });
  it('keeps bundled fighter images out of the custom image protocol', () => {
    expect(getGuidanceAssetUrl('nineMountainSectCultivatorFIII.webp')).toBe(
      sectDiscipleVisuals.femaleIII.image,
    );
    expect(getGuidanceAssetUrl('/assets/nineMountainSectCultivatorFIII.webp')).toBe(
      '/assets/nineMountainSectCultivatorFIII.webp',
    );
    expect(getGuidanceAssetUrl('customimg://uploaded-fighter.webp')).toBe(
      'customimg://uploaded-fighter.webp',
    );
    expect(getGuidanceAssetUrl('data:image/webp;base64,AAAA')).toBe('data:image/webp;base64,AAAA');
    expect(
      normalizeGuidanceEntityImage({
        idle: 'nineMountainSectCultivatorFIII.webp',
        hit: 'nineMountainSectCultivatorFIII-hit.webp',
        variants: [{ condition: 'hp < 10', idle: 'nineMountainSectCultivatorFIII-wounded.webp' }],
      }),
    ).toEqual({
      idle: sectDiscipleVisuals.femaleIII.image,
      hit: sectDiscipleVisuals.femaleIII.hitImage,
      variants: [{ condition: 'hp < 10', idle: './nineMountainSectCultivatorFIII-wounded.webp' }],
    });
  });

  it('adds twice the primary baseline as distinct off-school techniques', () => {
    const profile = prepareDiscipleGuidance({ ...disciple, school: 'blood' });
    const primary = profile.knownTechniques.filter(({ name }) => {
      const type = techniqueMap[name]?.type;
      return Array.isArray(type) ? type.includes('blood') : type === 'blood';
    });
    const secondary = profile.knownTechniques.filter(
      ({ name }) => !primary.some((technique) => technique.name === name),
    );
    expect(secondary.length).toBe(primary.length * 2);
    expect(new Set(profile.knownTechniques.map((technique) => technique.name)).size).toBe(
      profile.knownTechniques.length,
    );
    const refreshed = prepareDiscipleGuidance(
      { ...disciple, school: 'blood', guidance: profile },
      { newRequest: false },
    );
    expect(refreshed.knownTechniques).toEqual(profile.knownTechniques);
    expect(refreshed.requests).toBe(profile.requests);
  });

  it('draws extras from every school rather than a fixed secondary school', () => {
    const selectedSchools = new Set<string>();
    let mixedExtras = false;
    for (let index = 0; index < 30; index++) {
      const profile = prepareDiscipleGuidance({
        ...disciple,
        school: 'blood',
        id: `all-schools-${index}`,
      });
      const extras = new Set<string>();
      for (const known of profile.knownTechniques) {
        const type = techniqueMap[known.name]?.type;
        if (typeof type === 'string' && type !== 'blood') {
          selectedSchools.add(type);
          extras.add(type);
        }
      }
      if (extras.size > 1) mixedExtras = true;
    }
    expect([...selectedSchools].sort()).toEqual([
      'blossom',
      'celestial',
      'cloud',
      'fist',
      'weapon',
    ]);
    expect(mixedExtras).toBe(true);
  });

  it('generates the complete pool before building the fighter', () => {
    const pupil: SectDisciple = { ...disciple, school: 'blood' };
    const profile = prepareDiscipleGuidance(pupil);
    const bodyForging = schoolPools.blood.filter((technique) => technique.realm === 'bodyForging');
    const meridianOpening = schoolPools.blood
      .filter((technique) => technique.realm === 'meridianOpening')
      .slice(0, 4);
    const baseline = [...bodyForging, ...meridianOpening].map((technique) => ({
      name: technique.name,
    }));
    const previous = { ...profile, knownTechniques: baseline };
    const prepared = prepareDiscipleGuidance({ ...pupil, guidance: previous });
    expect(prepared.knownTechniques.length).toBeGreaterThanOrEqual(baseline.length + 4);
    const fighter = makeGuidanceFighter(pupil, prepared);
    expect(fighter.knownTechniques).toBe(prepared.knownTechniques);
    expect(makeGuidanceFighter(pupil, prepared).knownTechniques).toBe(prepared.knownTechniques);
    expect(makeGuidanceFighter(pupil, previous).knownTechniques).toBe(previous.knownTechniques);
    expect(previous.knownTechniques).toEqual(baseline);
  });

  it.each(realms.slice(realms.indexOf('meridianOpening'), realms.indexOf('lifeFlourishing') + 1))(
    'samples each school by realm through %s, then adds extras',
    (realm) => {
      const schools: SectTechniqueSchool[] = [
        'blood',
        'blossom',
        'celestial',
        'cloud',
        'fist',
        'weapon',
      ];
      for (const school of schools) {
        const profile = prepareDiscipleGuidance({ ...disciple, school, realm });
        const names = new Set(profile.knownTechniques.map((technique) => technique.name));
        const realmIndex = realms.indexOf(realm);
        let minimum = 0;
        for (let index = realms.indexOf('bodyForging'); index <= realmIndex; index++) {
          const pool = techniques.filter(
            (technique) =>
              technique.realm === realms[index] &&
              (Array.isArray(technique.type)
                ? technique.type.includes(school)
                : technique.type === school),
          );
          const unique = new Set(pool.map((technique) => technique.name));
          const count = [...unique].filter((name) => names.has(name)).length;
          const required =
            index === realms.indexOf('bodyForging')
              ? unique.size
              : Math.min(unique.size, 5 + realmIndex - index);
          minimum += required;
          expect(count).toBeGreaterThanOrEqual(required);
        }
        expect(names.size).toBeGreaterThan(minimum);
        expect(names.size).toBe(profile.knownTechniques.length);
        expect(
          [...names].every((name) => {
            const techniqueRealm = techniqueMap[name]?.realm;
            return techniqueRealm && realms.indexOf(techniqueRealm) <= realmIndex;
          }),
        ).toBe(true);
      }
    },
  );

  it('draws non-crystal and shared-school techniques from the full catalog', () => {
    const selected = new Set<string>();
    for (let index = 0; index < 30; index++) {
      const profile = prepareDiscipleGuidance({
        ...disciple,
        id: `full-catalog-${index}`,
        realm: 'coreFormation',
      });
      profile.knownTechniques.forEach((technique) => selected.add(technique.name));
    }
    expect([...selected].some((name) => techniqueMap[name]?.disableCrystalDrop)).toBe(true);
    expect([...selected].some((name) => Array.isArray(techniqueMap[name]?.type))).toBe(true);
  });

  it.each(
    realms.slice(realms.indexOf('meridianOpening')).map((realm) => ({
      realm,
      battlesense: Math.floor(getExpectedBattlesense(realm) / 2),
    })),
  )(
    'uses $battlesense Battle Sense, half the amount available through Late $realm',
    ({ realm, battlesense }) => {
      const pupil = { ...disciple, realm };
      const fighter = makeGuidanceFighter(pupil, prepareDiscipleGuidance(pupil));
      expect(fighter.socialStats.battlesense).toBe(battlesense);
      expect(getTotalStances(fighter)).toBe(2 + Math.floor(battlesense / 10));
    },
  );

  it('uses Late-stage guidance stats even for an Early-stage disciple', () => {
    const pupil: SectDisciple = { ...disciple, realmProgress: 'Early' };
    const fighter = makeGuidanceFighter(pupil, prepareDiscipleGuidance(pupil));
    expect(fighter.realmProgress).toBe('Late');
    expect(fighter.socialStats.battlesense).toBe(
      Math.floor(getExpectedBattlesense('meridianOpening') / 2),
    );
    expect(fighter.socialStats.battlesense).toBeGreaterThan(
      Math.floor(getExpectedBattlesense('bodyForging') / 2),
    );
    expect(getExpectedBattlesense('bodyForging')).toBeGreaterThan(10);
  });

  it('uses Late stage for both sides of a trial without changing the sect disciple', () => {
    const pupil: SectDisciple = { ...disciple, realmProgress: 'Early' };
    const profile = prepareDiscipleGuidance(pupil);
    const puppet = beastPuppetTypes.find((entry) => entry.baseRealm === pupil.realm);
    if (!puppet) throw new Error('Missing trial puppet');
    const trial = makeGuidanceCombat(pupil, profile, puppet, 1, {});
    expect(trial.player?.realmProgress).toBe('Late');
    expect(trial.playerState?.realmProgress).toBe('Late');
    expect(trial.enemies[0].realmProgress).toBe('Late');
    expect(trial.enemies[0].isBeastPuppet).toBe(true);
    expect(trial.enemyState?.isBeastPuppet).toBe(true);
    expect(pupil.realmProgress).toBe('Early');
  });

  it('uses the same Battle Sense for the fighter and the actual trial combat bonus', () => {
    const profile = prepareDiscipleGuidance(disciple);
    const puppet = beastPuppetTypes.find((entry) => entry.baseRealm === disciple.realm);
    if (!puppet) throw new Error('Missing Meridian Opening trial puppet');
    const trial = makeGuidanceCombat(disciple, profile, puppet, 1, {});
    const battlesense = Math.floor(getExpectedBattlesense(disciple.realm) / 2);
    expect(trial.player?.socialStats.battlesense).toBe(battlesense);
    expect(trial.playerState?.battlesenseBonus).toBe(getBattlesenseBonus(battlesense) / 100);
  });

  it('keeps every slotted technique known and expands the pool on a repeat request', () => {
    const first = prepareDiscipleGuidance(disciple);
    const slotted = first.style.stances.flatMap((stance) => stance.techniques).filter(Boolean);
    expect(slotted.length).toBeGreaterThan(0);
    expect(
      slotted.every((name) => first.knownTechniques.some((known) => known.name === name)),
    ).toBe(true);

    const second = prepareDiscipleGuidance({ ...disciple, guidance: first });
    expect(second.style).toEqual(first.style);
    expect(second.knownTechniques.length).toBeGreaterThan(first.knownTechniques.length);
    expect(second.requests).toBe(2);
  });

  it('starts each school with a usable Meridian Opening style', () => {
    const schools: SectTechniqueSchool[] = [
      'blood',
      'blossom',
      'celestial',
      'cloud',
      'fist',
      'weapon',
    ];
    for (const school of schools) {
      const profile = prepareDiscipleGuidance({ ...disciple, school });
      expect(profile.style.stances.length).toBeGreaterThan(0);
      expect(profile.style.stances.every((stance) => stance.techniques.some(Boolean))).toBe(true);
      const baseline = schoolPools[school].filter((technique) => technique.realm === 'bodyForging');
      expect(baseline.length).toBeGreaterThan(0);
      const knownNames = profile.knownTechniques.map((technique) => technique.name);
      expect(knownNames).toEqual(
        expect.arrayContaining(baseline.map((technique) => technique.name)),
      );
      expect(new Set(knownNames).size).toBe(knownNames.length);
      expect(
        knownNames.some((name) => !baseline.some((technique) => technique.name === name)),
      ).toBe(true);
    }
  });

  it('includes the full school baseline when preparing a repeat request', () => {
    const profile = { ...prepareDiscipleGuidance(disciple), knownTechniques: [] };
    const baseline = schoolPools[disciple.school].filter(
      (technique) => technique.realm === 'bodyForging',
    );
    const next = prepareDiscipleGuidance({ ...disciple, guidance: profile });
    expect(next.knownTechniques.map((technique) => technique.name)).toEqual(
      expect.arrayContaining(baseline.map((technique) => technique.name)),
    );
    expect(next.style).toEqual(profile.style);
    expect(makeGuidanceFighter(disciple, next).knownTechniques).toBe(next.knownTechniques);
  });

  it('selects unlocked beasts at the disciple realm and calibrates a trial tier', () => {
    const beast = beastPuppetTypes.find((entry) => entry.baseRealm === 'meridianOpening');
    expect(beast).toBeDefined();
    if (!beast) return;
    const flags = { [`kill${beast.name}`]: 1 };
    expect(getGuidancePuppets(disciple, {})).toEqual([]);
    expect(getGuidancePuppets(disciple, flags).map((entry) => entry.id)).toEqual([beast.id]);
    expect(getGuidancePuppets({ ...disciple, realm: 'bodyForging' }, flags)).toEqual([]);
    expect(guidanceSlipMissions.some((quest) => quest.name.includes('Body Forging'))).toBe(false);
    const earlierBeast = beastPuppetTypes.find((entry) => entry.baseRealm === 'bodyForging');
    expect(earlierBeast).toBeDefined();
    if (earlierBeast) {
      const earlierFlags = { [`kill${earlierBeast.name}`]: 1 };
      expect(
        getGuidancePuppets(disciple, earlierFlags).some((entry) => entry.id === earlierBeast.id),
      ).toBe(false);
    }
    const target = createGuidanceTarget(
      disciple,
      prepareDiscipleGuidance(disciple),
      flags,
      'guidance-test',
    );
    if (target) {
      expect(target.discipleId).toBe(disciple.id);
      expect(target.puppetId).toBe(beast.id);
      expect(target.weakeningFactor).toBeGreaterThan(0);
    }
  }, 30000);
});
