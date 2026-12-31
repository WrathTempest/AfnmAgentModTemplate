import { LifeForm } from '../types/life';
import {
  CombatEntity,
  EnemyEntity,
  Stance,
  StoredStance,
  RotationStoredRule,
  OpenerStoredRule,
  ConditionalStoredRule,
  StanceRule,
  SingleStance,
  PlayerEntity,
} from '../types/entity';
import type { FigmentUpgrades } from '../types/breakthrough';
import { createLifeformCombatEntity } from './createLifeformCombatEntity';
import { conditionFromStoredRule } from './storedRuleUtils';
import { lifeformMap } from '../data/life/forms/forms';
import { essences } from '../data/life/essence/essences';
import { LifeEssenceItem } from '../types/item';
import { Technique } from '../types/technique';
import { createLifeformBaseStats } from './createLifeformBaseStats';
import { waitTechnique } from '../data/techniques/none/waitTechnique';

/**
 * Collects all techniques from an evolution path and slotted essences
 */
export const getAllLifeformTechniques = (
  evolutionPath: string[],
  assignedTiers: Record<string, number> = {},
): Technique[] => {
  const techniques: Technique[] = [];
  const seenNames = new Set<string>();

  // Get techniques from ALL forms in evolution path
  evolutionPath.forEach((formName) => {
    const form = lifeformMap[formName];
    if (form) {
      form.techniques.forEach((t) => {
        if (!seenNames.has(t.name)) {
          techniques.push(t);
          seenNames.add(t.name);
        }
      });
    }
  });

  // Apply thresholds up to each essence's assigned tier on this figment.
  Object.entries(assignedTiers).forEach(([essenceName, assignedTier]) => {
    if (assignedTier <= 0) return;
    const essence = essences.find((e) => e.name === essenceName) as LifeEssenceItem | undefined;
    if (!essence?.thresholds) return;
    essence.thresholds.forEach((threshold) => {
      if (threshold.level > assignedTier) return;
      threshold.techniques.forEach((tech) => {
        if (!seenNames.has(tech.name)) {
          techniques.push(tech);
          seenNames.add(tech.name);
        }
      });
    });
  });

  return techniques;
};

export interface LifeformStanceRotation {
  stances: Stance[];
  stanceRotation: StanceRule[];
  rotationOverrides: SingleStance[];
}

/**
 * Resolves a figment's stored stances against the available techniques, then
 * mutates the combat entity in place to install the stance set, the rotation
 * built from rotation-rule stances, and the opener/conditional overrides.
 * Returns the same pieces so callers (e.g. the party-member wrapper) can
 * propagate them to enclosing entities.
 *
 * Slots whose technique is no longer in the figment's known set (e.g. after a
 * figment swap removed that technique from the evolution chain) are filled
 * with `waitTechnique` so the stance keeps its full slot count and combat
 * progresses instead of silently dropping the technique.
 */
export const applyLifeformStanceRotation = (
  combatEntity: CombatEntity,
  lifeformStances: StoredStance[],
  allTechniques: Technique[],
): LifeformStanceRotation => {
  const stances = lifeformStances.map((s) => ({
    ...s,
    techniques: s.techniques.map((techName) => {
      const found = allTechniques.find((t) => t.name === techName);
      return found ?? { ...waitTechnique };
    }),
  }));

  const rotationStances = lifeformStances.filter((e) => e.stanceRule?.kind === 'rotation');
  rotationStances.sort(
    (a, b) =>
      ((a.stanceRule as RotationStoredRule).position ?? 0) -
      ((b.stanceRule as RotationStoredRule).position ?? 0),
  );

  const openerStances = lifeformStances.filter((e) => e.stanceRule?.kind === 'opener');
  openerStances.sort(
    (a, b) =>
      ((a.stanceRule as OpenerStoredRule).position ?? 0) -
      ((b.stanceRule as OpenerStoredRule).position ?? 0),
  );

  const conditionalStances = lifeformStances.filter((e) => e.stanceRule?.kind === 'conditional');

  const stanceRotation: StanceRule[] = rotationStances.map(
    (e): SingleStance => ({
      kind: 'single',
      stance: e.name,
    }),
  );

  const finalStanceRotation: StanceRule[] =
    stanceRotation.length > 0
      ? stanceRotation
      : stances.map((s): SingleStance => ({ kind: 'single', stance: s.name }));

  const rotationOverrides: SingleStance[] = [
    ...openerStances.map(
      (e): SingleStance => ({
        kind: 'single',
        stance: e.name,
        condition: '1',
      }),
    ),
    ...conditionalStances.map(
      (e): SingleStance => ({
        kind: 'single',
        stance: e.name,
        condition: conditionFromStoredRule(e.stanceRule as ConditionalStoredRule),
        repeatable: true,
      }),
    ),
  ];

  combatEntity.stance = stances[0] ?? { name: '', techniques: [] };
  combatEntity.stances = stances;
  combatEntity.stanceRotation = finalStanceRotation;
  combatEntity.rotationOverrides = rotationOverrides;
  combatEntity.usedOverrides = rotationOverrides.map(() => false);

  return { stances, stanceRotation: finalStanceRotation, rotationOverrides };
};

/**
 * Converts a LifeForm to an EnemyEntity for use as a party member
 * Uses preconfiguredCombatEntity with exact stats from the lifeform
 * Preserves stance rules (opener, rotation, conditional) from the lifeform configuration
 */
export const lifeformToPartyMember = (
  lifeform: LifeForm,
  lifeformStances: StoredStance[],
  player: PlayerEntity,
  evolutionPath?: string[],
  assignedTiers?: Record<string, number>,
  upgrades?: FigmentUpgrades,
): EnemyEntity => {
  const baseTechniques = evolutionPath
    ? getAllLifeformTechniques(evolutionPath, assignedTiers ?? {})
    : lifeform.techniques;

  // Apply the global figment enhancement upgrade flatly to every technique
  // so companion combat reflects the same bonuses as inner-world fights.
  const enhancementBoost = upgrades?.enhancement ?? 0;
  const allTechniques =
    enhancementBoost > 0
      ? baseTechniques.map((tec) => ({
          ...tec,
          enhancement: (tec.enhancement ?? 0) + enhancementBoost,
        }))
      : baseTechniques;

  const combatEntity = createLifeformCombatEntity(
    lifeform,
    createLifeformBaseStats(player.realm),
    player.realm,
    player.realmProgress,
    evolutionPath,
    assignedTiers,
    upgrades,
    player.socialStats?.battlesense,
  );

  const rotation = applyLifeformStanceRotation(combatEntity, lifeformStances, allTechniques);

  combatEntity.name = lifeform.role ?? 'Companion';
  combatEntity.companionSpecies = lifeform.species;
  combatEntity.isPartyMember = true;
  combatEntity.partyMemberIndex = 0;

  const enemyEntity: EnemyEntity = {
    name: lifeform.role ?? 'Companion',
    image: lifeform.image,
    supportImage: lifeform.supportImage,
    defensiveImage: lifeform.defensiveImage,
    utilityImage: lifeform.utilityImage,
    aggressiveImage: lifeform.aggressiveImage,
    offensiveImage: lifeform.offensiveImage,
    hitImage: lifeform.hitImage,
    imageScale: 1,
    realm: lifeform.realm,
    realmProgress: 'Late',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: rotation.stances,
    stanceRotation: rotation.stanceRotation,
    rotationOverrides: rotation.rotationOverrides,
    drops: [],
    hideFromCompendium: true,
    preconfiguredCombatEntity: combatEntity,
  };

  return enemyEntity;
};
