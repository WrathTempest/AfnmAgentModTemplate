import { addMetric } from '../../util/playerMetrics';
import Prando from 'prando';
import type { AppDispatch } from '../../store';
import { Character } from '../../types/character';
import { EnemyEntity, Item, rarities, PlayerEntity } from '../../types';
import { FallenStarData, FallenStar } from '../../types/fallenStar';
import { Buff } from '../../types';
import { getFullItem } from '../../util/getFullItem';
import { unknownItem } from '../../data/items/unknownItem';
import { starbreaker } from '../../data/items/trophies/starBreaker';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { initCombat } from '../../store/slices/combatSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { GameLocation } from '../../types/location';
import { CharactersState } from '../../types/reduxState';
import { BreakthroughState } from '../../types/breakthrough';
import { AnalyticsContextProps } from '../../components/hooks/analytics/AnalyticsContext';
import { getCompanionRaidBuff } from './getCompanionRaidBuff';
import { getCompanionCombatVfx } from '../../util/getCompanionCombatVfx';
import { t } from '../../util/translation';

interface RaidHandlerParams {
  raidParty: Character[];
  counteringCharacters: Character[];
  characterBuffMap: Record<string, number>;
  fallenStar: FallenStarData;
  currentStar: FallenStar;
  slicedBuffs: Buff[];
  difficultyTier: string;
  difficultyTierIndex: number;
  player: PlayerEntity;
  currentLocationDef: GameLocation;
  characters: CharactersState;
  breakthrough: BreakthroughState;
  flags: Record<string, number>;
  calendar: { month: number };
  dispatch: AppDispatch;
  analytics: AnalyticsContextProps;
}

export const handleBeginRaid = ({
  raidParty,
  counteringCharacters,
  characterBuffMap,
  fallenStar,
  currentStar,
  slicedBuffs,
  difficultyTier,
  difficultyTierIndex,
  player,
  currentLocationDef,
  characters,
  breakthrough,
  flags,
  calendar,
  dispatch,
  analytics,
}: RaidHandlerParams) => {
  const rng = new Prando();

  // Generate enemy lineup
  let chosenEnemies: EnemyEntity[] = [];
  chosenEnemies.push(
    currentStar.monsterPool.elite[rng.nextInt(0, currentStar.monsterPool.elite.length - 1)],
  );
  chosenEnemies.push(
    currentStar.monsterPool.basic[rng.nextInt(0, currentStar.monsterPool.basic.length - 1)],
  );
  chosenEnemies.push(
    currentStar.monsterPool.basic[rng.nextInt(0, currentStar.monsterPool.basic.length - 1)],
  );
  chosenEnemies.push(
    currentStar.monsterPool.elite[rng.nextInt(0, currentStar.monsterPool.elite.length - 1)],
  );
  chosenEnemies.push(
    currentStar.monsterPool.basic[rng.nextInt(0, currentStar.monsterPool.basic.length - 1)],
  );
  chosenEnemies.push(
    currentStar.monsterPool.basic[rng.nextInt(0, currentStar.monsterPool.basic.length - 1)],
  );
  chosenEnemies.push(
    currentStar.monsterPool.elite[rng.nextInt(0, currentStar.monsterPool.elite.length - 1)],
  );

  // Remove countered buffs
  const counterBuffIndices = Object.values(characterBuffMap);
  const remainingBuffs = slicedBuffs.filter((_, index) => !counterBuffIndices.includes(index));

  // Apply buffs and stat multipliers to enemies
  chosenEnemies = chosenEnemies.map(
    (e): EnemyEntity => ({
      ...e,
      statMultipliers: {
        hp: 3.8 * (fallenStar.remainingThreatPercentage / 100),
        power: 2.8 * (fallenStar.remainingThreatPercentage / 100),
      },
      spawnCondition: {
        hpMult: 1,
        buffs: remainingBuffs.map((buff) => ({ ...buff })),
      },
    }),
  );

  // Generate loot
  const rewardPool = currentStar.rewardPool
    .map((e) => getFullItem(e))
    .filter((e) => {
      if (!e || e.name === unknownItem.name) {
        return false;
      }

      const rarityIndex = rarities.indexOf(e.rarity);
      if (rarityIndex > difficultyTierIndex + 1) {
        return false;
      }

      return true;
    });

  const weightedPool: Item[] = [];
  rewardPool.forEach((e) => {
    let weight = rarities.length - rarities.indexOf(e.rarity);
    if (rarities.indexOf(e.rarity) <= difficultyTierIndex) {
      weight *= 2;
    }
    for (let i = 0; i < weight; i++) {
      weightedPool.push(e);
    }
  });

  let numRewards = 10 + difficultyTierIndex + rng.nextInt(0, 6);
  const lootShareCount =
    raidParty.filter((character) => character.fallenStarRaid?.takesLootShare !== false).length +
    counteringCharacters.length +
    1;
  numRewards = 2 + Math.floor(numRewards / lootShareCount);

  const loot: Item[] = [];
  for (let i = 0; i < numRewards; i++) {
    const item = weightedPool[rng.nextInt(0, weightedPool.length - 1)];
    if (!item) {
      continue;
    }

    const existingItem = loot.find((e) => e.name === item.name);
    if (existingItem) {
      existingItem.stacks += item.stacks;
    } else {
      loot.push({ ...item });
    }
  }

  // Add special trophy for solo transcendent raids
  if (raidParty.length === 0 && difficultyTier === 'transcendent') {
    loot.push(starbreaker);
  }

  // Assign loot to last enemy
  chosenEnemies[chosenEnemies.length - 1].drops = loot.map((e) => ({
    item: {
      ...e,
      stacks: 1,
    },
    amount: e.stacks,
    chance: 1,
  }));

  // Setup player combat entity with buffs
  const playerCombat = createPlayerCombatEntity(player, breakthrough);
  playerCombat.buffs = playerCombat.buffs.filter((e) => !e.name.endsWith('Aid'));

  // Add raid party buffs
  raidParty.forEach((character) => {
    let followBuff = character.followInteraction?.buff;
    if (!followBuff) {
      followBuff = getCompanionRaidBuff(character, characters, flags);
    }
    if (followBuff) {
      playerCombat.buffs.push({
        ...followBuff,
        companionId: character.name,
        vfx: getCompanionCombatVfx(character, followBuff),
        name: t("{characterName}'s Aid", {
          characterName: character.displayName ?? character.name,
        }),
        icon: character.portrait,
        combatImage: {
          position: 'companion',
          image: character.image,
        },
      });
    }
  });

  const firstEnemy = createEnemyCombatEntity(chosenEnemies[0], flags);

  // Initialize combat
  const allyCount = raidParty.length + counteringCharacters.length;
  dispatch(
    initCombat({
      player: player,
      playerState: playerCombat,
      breakthrough,
      enemies: chosenEnemies,
      enemyState: firstEnemy,
      background: currentLocationDef.image,
      screenEffect: currentLocationDef.screenEffect,
      combatTitle:
        allyCount > 0
          ? t('{percentage}% Raid ({allyCount} Allies)', {
              percentage: fallenStar.remainingThreatPercentage,
              allyCount: allyCount,
            })
          : t('{percentage}% Raid (Solo)', {
              percentage: fallenStar.remainingThreatPercentage,
            }),
    }),
    flags,
  );

  addMetric('starRaidsStarted/' + difficultyTier);

  // Set flags and analytics
  dispatch(
    setFlag({
      flag: 'fallenStarAttempted',
      value: 1,
    }),
  );

  // OPTIMIZED: Consolidate ally data into main raid event (was: 1 event per ally)
  analytics.addDesignEvent(['fallenStarRaid'], {
    realm: player.realm + ' ' + player.realmProgress,
    age: player.socialStats.age + calendar.month / 12,
    partySize: raidParty.length + counteringCharacters.length,
    rewardTier: difficultyTier,
    combatAllies: raidParty.map((e) => e.displayName ?? e.name).join(', '),
    counterAllies: counteringCharacters.map((e) => e.displayName ?? e.name).join(', '),
  });
};
