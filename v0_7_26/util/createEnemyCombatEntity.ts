/**
 * Factory for creating a CombatEntity from an EnemyEntity definition.
 * Handles stat calculation, equipment bonuses, image selection, and mod hooks.
 */

import { CombatEntity, EnemyEntity, Stance } from '../types/entity';
import { unknownTechnique } from '../data/techniques/none/unknownTechnique';
import {
  ArtefactEnchantment,
  ArtefactItem,
  ClothingEnchantment,
  ClothingItem,
  MountItem,
  TalismanEnchantment,
  TalismanItem,
} from '../types/item';
import { baseStatNumber, combatStatistics, expectedToxicityPerDigestion } from '../types/stat';
import { realmScaling } from '../types/realm';
import { inlineImagesToEntityImage } from './inlineEntityImage';
import { resolveImagePack } from './resolveImagePack';
import { invalidateEntityHash } from './combatEntityHash';
import { getExpectedPhysicalStat } from './entityUtils';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { getPhysicalStatValue } from './physicalStatScaling';
import { getAffinityMultiplier } from './getAffinityMultiplier';
import { artefactPowerMult } from './getExpectedPlayerPower';
import { getFullItem } from './getFullItem';
import { modHooksRegistry } from '../mod/modHooks';
import {
  type CombatCultivation,
  calculateEnemyHp,
  calculateEnemyPower,
  getEnemyDefensivePowerMultiplier,
} from './battleLengthToTTK';

let inEnemyHookLoop = false;

export const createEnemyCombatEntity = (
  enemy: EnemyEntity,
  gameFlags: Record<string, number>,
  cultivation?: CombatCultivation,
): CombatEntity => {
  if (enemy.preconfiguredCombatEntity) {
    // Preconfigured entities are built elsewhere (e.g. the sect sparring disciple)
    // and ride along on the EnemyEntity, which is persisted with `state.combat`.
    // A save round trip turns any cached buff index into a detached JSON copy, so
    // drop the runtime caches and let them rebuild from the live buff list.
    invalidateEntityHash(enemy.preconfiguredCombatEntity);
    if (enemy.ghostly !== undefined) {
      enemy.preconfiguredCombatEntity.ghostly = enemy.ghostly;
    }
    enemy.preconfiguredCombatEntity.defensivePowerMultiplier = getEnemyDefensivePowerMultiplier(
      enemy.preconfiguredCombatEntity,
    );
    return enemy.preconfiguredCombatEntity;
  }

  const balance = cultivation ? { ...enemy, ...cultivation } : enemy;
  let power = calculateEnemyPower(balance);
  let hp = Math.floor(calculateEnemyHp(balance));

  if (enemy.statMultipliers?.power) {
    power *= enemy.statMultipliers.power;
  }

  if (enemy.statMultipliers?.hp) {
    hp *= enemy.statMultipliers.hp;
  }

  hp = Math.floor(hp);

  // Character enemies (cultivators and other player-equivalent NPCs) are built to
  // the expected physical stats of their realm, so their Max Barrier comes from
  // the expected dantian, the same way the player's does, and their Meridians
  // fill part of it when combat opens. Regular mobs derive Max Barrier from their
  // own difficulty-scaled health and open with no barrier.
  const expectedStat = enemy.isCharacter ? getExpectedPhysicalStat(enemy.realm) : undefined;
  const maxbarrier = Math.floor(hp * 0.75);

  // Resolve every pose through the shared pipeline: the inline image fields
  // Monster pose scales multiply imageScale so size modifiers also affect every
  // pose. Character enemies retain absolute pose scales. Empty slots inherit
  // their closest-priority pose's resolved scale.
  const pack = resolveImagePack(
    inlineImagesToEntityImage(enemy, enemy.isCharacter ? 'absolute' : 'relative'),
    gameFlags,
  );
  const supportImg = {
    image: pack.support,
    scale: pack.supportScale,
    imageOffset: pack.supportOffset,
  };
  const defensiveImg = {
    image: pack.defensive,
    scale: pack.defensiveScale,
    imageOffset: pack.defensiveOffset,
  };
  const utilityImg = {
    image: pack.utility,
    scale: pack.utilityScale,
    imageOffset: pack.utilityOffset,
  };
  const aggressiveImg = {
    image: pack.aggressive,
    scale: pack.aggressiveScale,
    imageOffset: pack.aggressiveOffset,
  };
  const offensiveImg = {
    image: pack.offensive,
    scale: pack.offensiveScale,
    imageOffset: pack.offensiveOffset,
  };
  const hitImg = { image: pack.hit, scale: pack.hitScale, imageOffset: pack.hitOffset };

  // Guard against null/undefined technique entries that can appear in
  // generated NPC files when a submitted build contained mod techniques
  // that were resolved with a cast.  Filter them out here so combat logic
  // never receives a nullish technique object.
  const safeStances: Stance[] = enemy.stances
    .map((stance) => ({
      ...stance,
      techniques: stance.techniques.filter((t) => t != null),
    }))
    .filter((stance) => stance.techniques.length > 0);

  // If every stance ended up empty (all techniques were mod-only), fall back
  // to a single stance containing the unknown technique so combat can still run.
  if (safeStances.length === 0) {
    safeStances.push({ name: 'fallback', techniques: [unknownTechnique] });
  }

  let entity: CombatEntity = {
    entityType: 'Enemy',
    vitalityMultiplier: 1,
    defensivePowerMultiplier: getEnemyDefensivePowerMultiplier({
      entityType: 'Enemy',
      realm: balance.realm,
      realmProgress: balance.realmProgress,
    }),
    name: enemy.name,
    isBeastPuppet: enemy.isBeastPuppet,
    ghostly: enemy.ghostly,
    displayName: enemy.displayName,
    /** Propagate the NPC-character flag so combat logic (e.g. guardian HP scaling)
     *  can distinguish enemies balanced as a player-equivalent from regular mobs. */
    isCharacter: enemy.isCharacter,
    startingBarrierPercent:
      expectedStat === undefined
        ? undefined
        : getPhysicalStatValue('startBarrier', {
            eyes: expectedStat,
            meridians: expectedStat,
            dantian: expectedStat,
            muscles: expectedStat,
            digestion: expectedStat,
            flesh: expectedStat,
          }),
    image: enemy.image,
    supportImage: supportImg,
    defensiveImage: defensiveImg,
    utilityImage: utilityImg,
    aggressiveImage: aggressiveImg,
    offensiveImage: offensiveImg,
    hitImage: hitImg,
    renderScale: enemy.imageScale,
    imageOffset: enemy.imageOffset,
    disableBreathing: enemy.disableBreathing,
    stationary: enemy.stationary,
    realm: enemy.realm,
    realmProgress: enemy.realmProgress,
    stats: {
      maxhp: hp,
      hp: hp,
      barrier: 0,
      maxtoxicity: baseStatNumber * expectedToxicityPerDigestion * realmScaling[enemy.realm],
      toxicity: 0,
      power: power,
      defense: 0,
      protection: 0,
      dr: 0,
      barrierDegenReduction: 0,
      barrierDR: 0,
      lifesteal: 0,
      critchance: 0,
      critmultiplier: 150,
      artefactCritChance: 0,
      artefactpower: power / artefactPowerMult[balance.realm],
      fistAffinity: enemy.affinities ? getAffinityMultiplier(enemy.affinities['fist'] ?? 0) : 0,
      blossomAffinity: enemy.affinities
        ? getAffinityMultiplier(enemy.affinities['blossom'] ?? 0)
        : 0,
      weaponAffinity: enemy.affinities ? getAffinityMultiplier(enemy.affinities['weapon'] ?? 0) : 0,
      cloudAffinity: enemy.affinities ? getAffinityMultiplier(enemy.affinities['cloud'] ?? 0) : 0,
      bloodAffinity: enemy.affinities ? getAffinityMultiplier(enemy.affinities['blood'] ?? 0) : 0,
      celestialAffinity: enemy.affinities
        ? getAffinityMultiplier(enemy.affinities['celestial'] ?? 0)
        : 0,
      barrierMitigation: 0,
      qiDroplets: enemy.qiDroplets ?? 0,
      fistBoost: 0,
      blossomBoost: 0,
      weaponBoost: 0,
      cloudBoost: 0,
      bloodBoost: 0,
      celestialBoost: 0,
      noneBoost: 0,
      noneAffinity: 0,
      maxbarrier: maxbarrier,
      fistDisabled: 0,
      bloodDisabled: 0,
      blossomDisabled: 0,
      cloudDisabled: 0,
      celestialDisabled: 0,
      weaponDisabled: 0,
      noneDisabled: 0,
      pillsPerRound: enemy.pillsPerRound ?? 1,
      resistance: 0,
      itemEffectiveness: 0,
      fistResistance: 0,
      blossomResistance: 0,
      weaponResistance: 0,
      cloudResistance: 0,
      bloodResistance: 0,
      celestialResistance: 0,
      vulnerability: 0,
      weakness: 0,
      damageBoost: 0,
      healingBoost: 0,
      barrierBoost: 0,
      overheal: 0,
      vitalOverheal: 0,
      barrierBleed: 0,
      lifeToBarrier: 0,
      barrierBleedImmunity: 0,
      formationPartRecovery: 0,
      pillReplication: 0,
      overcrit: 0,
      overcritCapBonus: 0,
      pillsDisabled: 0,
      dropletsDisabled: 0,
      temphp: 0,
      temphpBoost: 0,
      temphpDecayReduction: 0,
      excessDropletsCost: 0,
      excessDropletsBarrierCost: 0,
      dropletBoost: 0,
      dropletCostReduction: 0,
      openerBoost: 0,
      finisherBoost: 0,
    },
    stance: safeStances[0],
    stances: safeStances,
    stanceRotationIndex: 0,
    stanceRotation: enemy.stanceRotation,
    rotationOverrides: enemy.rotationOverrides,
    usedOverrides: enemy.rotationOverrides.map(() => false),
    enemyStanceData: enemy.playerStyleStances
      ? {
          playerStanceIndex: 0,
          usedPlayerStanceOpeners: [],
          lastPlayerStance: '',
          lastCycleKey: undefined,
        }
      : undefined,
    usedPills: (enemy.pills ?? []).map(() => false),
    buffs: [],
    messages: [],
    animations: [],
    artefacts: [],
    spawnRoar: enemy.spawnRoar,
    effectTracking: {},
  };

  const clothing = enemy.clothing ? (getFullItem(enemy.clothing) as ClothingItem) : undefined;

  const artefacts = [
    ...(enemy.artefacts
      ?.filter((e) => e)
      .map((e) => ({ ...(getFullItem(e!) as ArtefactItem), animations: [] }))
      .filter((e) => e.kind === 'artefact') ?? []),
  ];
  entity.artefacts = artefacts;

  const talismans = [
    ...(enemy.talismans
      ?.filter((e) => e)
      .map((e) => getFullItem(e!) as TalismanItem)
      .filter((e) => e.kind === 'talisman') ?? []),
  ];

  const mount = enemy.mount ? (getFullItem(enemy.mount) as MountItem) : undefined;

  for (const stat of combatStatistics) {
    let bonus = 0;
    if (clothing && clothing.kind === 'clothing') {
      if (clothing.stats?.[stat]) {
        bonus += clothing.stats[stat]!;
      }

      if (clothing.enchantment) {
        const ench = clothing.enchantment as ClothingEnchantment;
        if (ench.combatStats?.[stat]) {
          bonus += ench.combatStats![stat]!;
        }
      }
    }

    for (const artefact of artefacts) {
      if (artefact.kind !== 'artefact') {
        continue;
      }

      if (artefact.combatStats?.[stat]) {
        bonus += artefact.combatStats[stat]!;
      }

      if (artefact.enchantment) {
        const ench = artefact.enchantment as ArtefactEnchantment;
        if (ench.combatStats?.[stat]) {
          bonus += ench.combatStats![stat]!;
        }
      }
    }

    for (const talisman of talismans) {
      if (talisman.kind !== 'talisman') {
        continue;
      }

      if (talisman.combatStats?.[stat]) {
        bonus += talisman.combatStats[stat]!;
      }

      if (talisman.enchantment) {
        const ench = talisman.enchantment as TalismanEnchantment;
        if (ench.combatStats[stat]) {
          bonus += ench.combatStats[stat]!;
        }
      }
    }

    if (mount && mount.kind === 'mount' && mount.combatStats?.[stat]) {
      bonus += mount.combatStats[stat]!;
    }

    entity.stats[stat] += bonus;
  }

  if (enemy.spawnCondition) {
    entity.stats.hp = Math.floor(entity.stats.hp * enemy.spawnCondition.hpMult);
    if (entity.stats.hp > entity.stats.maxhp) {
      entity.stats.maxhp = entity.stats.hp;
    }

    if (enemy.spawnCondition.buffs) {
      const startingHpFraction =
        entity.stats.maxhp > 0 ? entity.stats.hp / entity.stats.maxhp : 1;
      entity.buffs.push(
        ...enemy.spawnCondition.buffs.map((e) => ({ ...e, stacks: e.stacks > 1 ? e.stacks : 1 })),
      );
      // Bypasses mutateCombatEntity, so any buff index cached earlier in creation
      // would survive without these buffs in it and they would contribute nothing.
      invalidateEntityHash(entity);

      // Spawn buffs can increase max health before combat starts. Scale current
      // HP by the same amount so a full-health enemy stays full while hpMult
      // continues to control an intentionally reduced starting health fraction.
      const maxHp = getVariablesFromEntity(entity).get('maxhp') ?? entity.stats.maxhp;
      entity.stats.hp = Math.floor(maxHp * startingHpFraction);
    }
  }

  // Apply mod hooks if available
  const hooks = modHooksRegistry.getHooks();
  if (!inEnemyHookLoop) {
    inEnemyHookLoop = true;
    try {
      hooks.onCreateEnemyCombatEntity.forEach((interceptor) => {
        entity = interceptor(enemy, entity, gameFlags);
      });
    } finally {
      inEnemyHookLoop = false;
    }
  }

  const defensivePowerMultiplier = getEnemyDefensivePowerMultiplier(
    cultivation ? { ...cultivation, entityType: entity.entityType } : entity,
  );
  if (entity.defensivePowerMultiplier !== defensivePowerMultiplier) {
    entity.defensivePowerMultiplier = defensivePowerMultiplier;
    invalidateEntityHash(entity);
  }

  // Set maxqiDroplets to initial qiDroplets at creation time
  entity.maxqiDroplets = entity.stats.qiDroplets;

  return entity;
};
