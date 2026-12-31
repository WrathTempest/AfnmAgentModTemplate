import { describe, expect, it } from 'vitest';
import { attunementGem, craftingAttunementGem } from '../data/items/attunementGems';
import { attunementKeyVI, attunementKeys } from '../data/mysticalRegion/keys/attunementKeys';
import { decreeKey } from '../data/mysticalRegion/keys/decreeKey';
import { mandateKey } from '../data/mysticalRegion/keys/mandateKey';
import { mysticalRegionKeys } from '../data/mysticalRegion/keys/keys';
import { attunementReplicationComplete } from '../data/quests/questFlags';
import { techniqueElements } from '../types/element';
import { getMysticalRegionRewardPools } from './getMysticalRegionRewardPools';
import { contentTypeToProgress } from '../types/mysticalRegion';
import { selectMysticalRegionCurseChoices } from './mysticalRegionCurseChoices';
import { blessings } from '../data/mysticalRegion/blessings/blessings';
import { getAttunementKey } from './attunements';
import { getTechniqueTypes } from './techniqueTypes';
import { techniqueMap } from '../data/techniques/techniques';
import { craftingTechniqueMap } from '../data/crafting/allActions';
import { craftingTechniqueType } from '../types/craftingTechnique';
import { getGemPoolScore, rollAttunementGemChoices, selectGemUsage } from './attunementGems';
import { getFullItem } from './getFullItem';
import { createEnemyCombatEntity } from './createEnemyCombatEntity';
import { shadowOfTheEmperorVIGlitch } from '../data/monsters/mysticalRegion/shadowOfTheEmperor';
import { glitchPlusBlessing } from '../data/mysticalRegion/blessings/glitch';

const unlocked = { [attunementReplicationComplete]: 1 };

describe('dedicated attunement keys', () => {
  it.each(attunementKeys)(
    'registers realm-matched gems for $name without duplicate pools',
    (key) => {
      expect(mysticalRegionKeys).toContain(key);
      const pools = getMysticalRegionRewardPools(key, unlocked);
      expect(pools).toHaveLength(1);
      const focused = pools[0].attunementPools ?? [];
      expect(
        focused.map((pool) => {
          const roll = pool.rewards[0].item.dropAttunements;
          return roll?.school ?? roll?.craftingType;
        }),
      ).toEqual([...techniqueElements, ...craftingTechniqueType]);
      const count = key.realm === 'lifeFlourishing' ? 2 : 1;
      for (const pool of focused) {
        const item = pool.rewards[0].item;
        const roll = item.dropAttunements;
        expect(roll).toMatchObject({ realm: key.realm, count });
        expect(key.rewardRarities).toContain(getFullItem(item).rarity);
        const gems = rollAttunementGemChoices(item, 5, undefined, () => 0.001);
        expect(gems, pool.name).toHaveLength(5);
        expect(new Set(gems.map((gem) => getAttunementKey(gem.attunements))).size).toBe(5);
        let draws = 0;
        const bonusChoices = rollAttunementGemChoices(item, 5, undefined, () =>
          draws++ === 0 ? 0.00099 : 0.5,
        );
        expect(bonusChoices.map((gem) => gem.attunements?.length)).toEqual([
          count + 1,
          count,
          count,
          count,
          count,
        ]);
        for (const gem of gems) {
          expect(gem.dropAttunements).toBeUndefined();
          expect(gem.attunements).toHaveLength(count);
          for (const entry of gem.attunements ?? []) {
            if (roll?.school) {
              expect(getTechniqueTypes(techniqueMap[entry.technique])).toContain(roll.school);
            } else {
              expect(entry.crafting).toBe(true);
              expect(craftingTechniqueMap[entry.technique].type).toBe(roll?.craftingType);
            }
          }
        }
      }
    },
  );

  it('uses combat and crafting history for both pool suggestions and gem rolls', () => {
    const usage = {
      combatUsageBias: {
        combats: 1,
        schools: { weapon: 0.5, cloud: 0.5 },
        techniques: { Mistforge: 1 },
      },
      craftingActionUses: { 'Energised Fusion': 50 },
    };
    const pools = getMysticalRegionRewardPools(attunementKeyVI, unlocked)[0].attunementPools ?? [];
    for (const pool of pools) {
      const item = pool.rewards[0].item;
      const roll = item.dropAttunements;
      const dualSchool = roll?.school === 'weapon' || roll?.school === 'cloud';
      const fusion = roll?.craftingType === 'fusion';
      expect(getGemPoolScore(pool, usage)).toBe(dualSchool ? 0.5 : fusion ? 1 : 0);
      if (!dualSchool && !fusion) continue;
      const gems = rollAttunementGemChoices(item, 5, usage, () => 0.5);
      expect(gems[0].attunements?.[0].technique).toBe(fusion ? 'Energised Fusion' : 'Mistforge');
      const techniques = gems.flatMap(
        (gem) => gem.attunements?.map((entry) => entry.technique) ?? [],
      );
      const preferred = fusion ? 'Energised Fusion' : 'Mistforge';
      expect(techniques.filter((name) => name === preferred)).toHaveLength(5);
      expect(new Set(techniques.filter((name) => name !== preferred)).size).toBe(5);
      expect(new Set(gems.map((gem) => getAttunementKey(gem.attunements))).size).toBe(5);
    }
  });

  it('weights a crafting pool and its gems from the equipped loadout when history is missing', () => {
    const loadout = ['Energised Fusion'];
    const usage = selectGemUsage.resultFunc(undefined, undefined, loadout);
    const pools = getMysticalRegionRewardPools(attunementKeyVI, unlocked)[0].attunementPools ?? [];
    const pool = pools.find(
      (entry) => entry.rewards[0].item.dropAttunements?.craftingType === 'fusion',
    );
    if (!pool) throw new Error('Missing fusion pool');
    expect(getGemPoolScore(pool, usage)).toBe(1);
    const gems = rollAttunementGemChoices(pool.rewards[0].item, 5, usage, () => 0.5);
    expect(gems).toHaveLength(5);
    expect(
      gems.every((gem) => gem.attunements?.some((entry) => entry.technique === loadout[0])),
    ).toBe(true);
    const history = { Focus: 3 };
    expect(selectGemUsage.resultFunc(undefined, history, loadout).craftingActionUses).toEqual(
      { Focus: 3, 'Energised Fusion': 1 },
    );
  });

  it('offers distinct curses for both gem caches and requires the final guardian', () => {
    const progress = contentTypeToProgress[attunementKeyVI.contentType];
    expect(progress.filter((step) => step === 'curse')).toHaveLength(4);
    expect(progress.filter((step) => step === 'elite')).toHaveLength(2);
    expect(progress.slice(-2)).toEqual(['boss', 'reward']);
    expect(attunementKeyVI.hasCorePedestal).toBe(false);
    const chosen: string[] = [];
    for (const step of progress) {
      if (step !== 'curse') continue;
      const choices = selectMysticalRegionCurseChoices({
        cursePool: blessings,
        rewardPool: getMysticalRegionRewardPools(attunementKeyVI, unlocked),
        alreadyChosenCurseNames: chosen,
        count: 3,
        pickIndex: () => 0,
      });
      expect(choices).toHaveLength(3);
      expect(new Set(choices.map((choice) => choice.curse.buff.name)).size).toBe(3);
      expect(new Set(choices.map((choice) => choice.reward.name)).size).toBe(3);
      expect(choices.every((choice) => choice.reward.rewards.length === 1)).toBe(true);
      for (const choice of choices) {
        expect(chosen).not.toContain(choice.curse.buff.name);
        expect(
          choice.reward.rewards.every((reward) =>
            [attunementGem.name, craftingAttunementGem.name].includes(reward.item.name),
          ),
        ).toBe(true);
      }
      chosen.push(choices[0].curse.buff.name);
    }
  });

  it('uses the matrix trial boss strength and preserves guardian mechanics', () => {
    const pool = attunementKeyVI.overrideEncounterPool;
    if (!pool) throw new Error('Missing attunement encounters');
    const boss = pool.boss[0];
    const baseline = createEnemyCombatEntity(shadowOfTheEmperorVIGlitch, {});
    const amplified = createEnemyCombatEntity(boss, {});
    expect(amplified.stats.power / baseline.stats.power).toBeCloseTo(3);
    expect(amplified.stats.maxhp / baseline.stats.maxhp).toBeCloseTo(3);
    expect(boss.stances).toEqual(shadowOfTheEmperorVIGlitch.stances);
    expect(boss.spawnCondition).toEqual(shadowOfTheEmperorVIGlitch.spawnCondition);
    expect(attunementKeyVI.factionCurses).toContain(glitchPlusBlessing.buff.name);
  });

  it.each(attunementKeys)('uses matching amplified guardians for $name', (key) => {
    const pool = key.overrideEncounterPool;
    if (!pool) throw new Error('Missing attunement encounters');
    expect(pool.elite).toHaveLength(3);
    expect(pool.boss.length).toBeGreaterThan(0);
    for (const enemy of [...pool.elite, ...pool.boss]) {
      expect(enemy.realm).toBe(key.realm);
      expect(enemy.realmProgress).toBe('Late');
      expect(enemy.statMultipliers).toMatchObject({ hp: 3, power: 3 });
    }
  });

  it('keeps ordinary keys mixed and gates gem rewards on the quest', () => {
    for (const key of [mandateKey, decreeKey]) {
      const lockedPools = getMysticalRegionRewardPools(key, {});
      expect(lockedPools.map((pool) => pool.name)).toEqual(key.rewardPools);
      expect(getMysticalRegionRewardPools(key, unlocked)).toHaveLength(lockedPools.length + 1);
    }
  });
});
