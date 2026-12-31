import { CombatEntity, EnemyEntity } from '../types/entity';
import { baseStatNumber, expectedToxicityPerDigestion } from '../types/stat';
import { realmScaling } from '../types/realm';
import { getAffinityMultiplier } from './getAffinityMultiplier';
import { artefactPowerMult } from './getExpectedPlayerPower';
import {
  calculateEnemyPower,
  calculateEnemyHp,
  getEnemyDefensivePowerMultiplier,
} from './battleLengthToTTK';
import { techniquePriorities } from '../types/technique';
import { invalidateEntityHash } from './combatEntityHash';

// Party members render at 80% size. The shrink has to apply to the idle renderScale and
// every pose image equally, otherwise switching to a pose mid-animation pops the avatar
// back to full size.
const partyMemberScale = 0.8;

const shrinkPoseImage = (
  img: { image: string; scale?: number; imageOffset?: { x: number; y: number } } | undefined,
  factor: number,
): { image: string; scale: number; imageOffset?: { x: number; y: number } } | undefined =>
  img ? { ...img, scale: (img.scale ?? 1) * factor } : undefined;

/**
 * Creates a CombatEntity from an EnemyEntity for use as a party member
 * Party members are simplified combat entities that fight alongside a root entity
 */
export const createPartyMemberEntity = (
  config: EnemyEntity,
  index: number,
  _flags: Record<string, number>,
  side: 'player' | 'enemy',
): CombatEntity => {
  const entityType = side === 'player' ? 'PlayerParty' : 'EnemyParty';
  const partyId = crypto.randomUUID();

  // If a preconfigured combat entity is provided, use it directly
  if (config.preconfiguredCombatEntity) {
    const entity = { ...config.preconfiguredCombatEntity };
    entity.name = entity.name ?? config.name; // Ensure name is set
    entity.entityType = entityType;
    entity.defensivePowerMultiplier = getEnemyDefensivePowerMultiplier(entity);
    entity.partyId = partyId;
    entity.isPartyMember = true;
    entity.partyMemberIndex = index;
    entity.renderScale = (entity.renderScale ?? 1) * partyMemberScale;
    entity.supportImage = shrinkPoseImage(entity.supportImage, partyMemberScale);
    entity.defensiveImage = shrinkPoseImage(entity.defensiveImage, partyMemberScale);
    entity.utilityImage = shrinkPoseImage(entity.utilityImage, partyMemberScale);
    entity.aggressiveImage = shrinkPoseImage(entity.aggressiveImage, partyMemberScale);
    entity.offensiveImage = shrinkPoseImage(entity.offensiveImage, partyMemberScale);
    entity.hitImage = shrinkPoseImage(entity.hitImage, partyMemberScale);
    invalidateEntityHash(entity);
    return entity;
  }

  const resolvePoseScale = (scale: number | undefined): number =>
    config.isCharacter ? (scale ?? config.imageScale) : (scale ?? 1) * config.imageScale;

  // Helper to find closest defined technique priority image
  const findClosestImage = (
    targetPriorityIndex: number,
  ): { image: string; scale: number; imageOffset?: { x: number; y: number } } => {
    const targetPriority = techniquePriorities[targetPriorityIndex].toLowerCase();

    const imageMap: Record<
      string,
      { image: string; scale?: number; imageOffset?: { x: number; y: number } } | undefined
    > = {
      support: config.supportImage,
      defensive: config.defensiveImage,
      utility: config.utilityImage,
      aggressive: config.aggressiveImage,
      offensive: config.offensiveImage,
    };

    const targetImage = imageMap[targetPriority];
    if (targetImage) {
      return {
        image: targetImage.image,
        scale: resolvePoseScale(targetImage.scale),
        imageOffset: targetImage.imageOffset ?? config.imageOffset,
      };
    }

    let minDistance = Infinity;
    let closestImage: {
      image: string;
      scale?: number;
      imageOffset?: { x: number; y: number };
    } | null = null;

    for (let i = 1; i < techniquePriorities.length; i++) {
      const key = techniquePriorities[i].toLowerCase();
      const currentImage = imageMap[key];
      if (currentImage) {
        const distance = Math.abs(i - targetPriorityIndex);
        if (distance < minDistance) {
          minDistance = distance;
          closestImage = currentImage;
        }
      }
    }

    if (closestImage) {
      return {
        image: closestImage.image,
        scale: resolvePoseScale(closestImage.scale),
        imageOffset: closestImage.imageOffset ?? config.imageOffset,
      };
    }

    return {
      image: config.image,
      scale: config.imageScale,
      imageOffset: config.imageOffset,
    };
  };

  const supportImg = findClosestImage(1);
  const defensiveImg = findClosestImage(2);
  const utilityImg = findClosestImage(3);
  const aggressiveImg = findClosestImage(4);
  const offensiveImg = findClosestImage(5);

  const hitImg = config.hitImage
    ? {
        image: config.hitImage.image,
        scale: resolvePoseScale(config.hitImage.scale),
        imageOffset: config.hitImage.imageOffset ?? config.imageOffset,
      }
    : {
        image: config.image,
        scale: config.imageScale,
        imageOffset: config.imageOffset,
      };

  // Calculate stats using the same logic as enemy entities
  let power = calculateEnemyPower(config);
  let hp = Math.floor(calculateEnemyHp(config));

  if (config.statMultipliers) {
    if (config.statMultipliers.hp) {
      hp *= config.statMultipliers.hp;
    }
    if (config.statMultipliers.power) {
      power *= config.statMultipliers.power;
    }
  }

  hp = Math.floor(hp);

  const entity: CombatEntity = {
    entityType,
    vitalityMultiplier: 1,
    defensivePowerMultiplier: getEnemyDefensivePowerMultiplier({
      entityType,
      realm: config.realm,
      realmProgress: config.realmProgress,
    }),
    name: config.name,
    image: config.image,
    supportImage: shrinkPoseImage(supportImg, partyMemberScale),
    defensiveImage: shrinkPoseImage(defensiveImg, partyMemberScale),
    utilityImage: shrinkPoseImage(utilityImg, partyMemberScale),
    aggressiveImage: shrinkPoseImage(aggressiveImg, partyMemberScale),
    offensiveImage: shrinkPoseImage(offensiveImg, partyMemberScale),
    hitImage: shrinkPoseImage(hitImg, partyMemberScale),
    renderScale: config.imageScale * partyMemberScale, // Party members are 80% size
    imageOffset: config.imageOffset,
    disableBreathing: config.disableBreathing,
    stationary: config.stationary,
    realm: config.realm,
    realmProgress: config.realmProgress,
    stats: {
      maxhp: hp,
      hp: hp,
      barrier: 0,
      maxtoxicity: baseStatNumber * expectedToxicityPerDigestion * realmScaling[config.realm],
      toxicity: 0,
      power: power,
      defense: 0,
      protection: 0,
      dr: 0,
      barrierDR: 0,
      barrierDegenReduction: 0,
      lifesteal: 0,
      critchance: 0,
      critmultiplier: 150,
      artefactCritChance: 0,
      artefactpower: power / artefactPowerMult[config.realm],
      fistAffinity: config.affinities ? getAffinityMultiplier(config.affinities['fist'] ?? 0) : 0,
      blossomAffinity: config.affinities
        ? getAffinityMultiplier(config.affinities['blossom'] ?? 0)
        : 0,
      weaponAffinity: config.affinities
        ? getAffinityMultiplier(config.affinities['weapon'] ?? 0)
        : 0,
      cloudAffinity: config.affinities ? getAffinityMultiplier(config.affinities['cloud'] ?? 0) : 0,
      bloodAffinity: config.affinities ? getAffinityMultiplier(config.affinities['blood'] ?? 0) : 0,
      celestialAffinity: config.affinities
        ? getAffinityMultiplier(config.affinities['celestial'] ?? 0)
        : 0,
      barrierMitigation: 0,
      qiDroplets: config.qiDroplets ?? 0,
      fistBoost: 0,
      blossomBoost: 0,
      weaponBoost: 0,
      cloudBoost: 0,
      bloodBoost: 0,
      celestialBoost: 0,
      noneBoost: 0,
      noneAffinity: 0,
      maxbarrier: Math.floor(hp * 0.5),
      fistDisabled: 0,
      bloodDisabled: 0,
      blossomDisabled: 0,
      cloudDisabled: 0,
      celestialDisabled: 0,
      weaponDisabled: 0,
      noneDisabled: 0,
      pillsPerRound: config.pillsPerRound ?? 0,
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
    stance: config.stances[0], // Use first stance as initial
    stances: config.stances,
    stanceRotationIndex: 0,
    stanceRotation: config.stanceRotation,
    rotationOverrides: config.rotationOverrides,
    usedOverrides: (config.rotationOverrides ?? []).map(() => false),
    usedPills: [],
    buffs: [],
    messages: [],
    animations: [],
    artefacts: [],

    effectTracking: {},
    isPartyMember: true,
    isCharacter: config.isCharacter,
    partyMemberIndex: index,
    partyId,
  };

  // Set maxqiDroplets to initial qiDroplets at creation time
  entity.maxqiDroplets = entity.stats.qiDroplets;

  return entity;
};
