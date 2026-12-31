import Prando from 'prando';
import { cloneDeep } from 'lodash';
import {
  getGuidanceBuilds,
  fighterSchool,
  hasValidGuidanceEquipment,
} from '../../data/guidance/guidanceLibrary';
import { tournamentMonsters } from '../../data/monsters/tournament/tournament';
import { techniqueMap } from '../../data/techniques/techniques';
import { itemMap } from '../../data/items/items';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { playerStanceConstraints } from '../../mcp/configurationContext';
import { validateCombatConfiguration } from '../../mcp/configurationValidation';
import type { StoredStyle } from '../../types/entity';
import type { KnownTechnique } from '../../types/technique';
import type { SectDisciple } from '../../types/sect';
import type { ItemDesc } from '../../types/item';
import { realms } from '../../types/realm';
import type { GuidanceEquipment } from './guidanceBuild';
import { createGuidanceBuild, getGuidanceTalismanSlots } from './guidanceBuild';
import {
  createGuidanceTarget,
  makeGuidanceBreakthrough,
  makeGuidanceFighter,
  prepareDiscipleGuidance,
} from './guidanceData';

type GuidanceProfile = NonNullable<SectDisciple['guidance']>;
export interface GuidanceReference {
  source: 'gathered' | 'authored';
  style: StoredStyle;
  knownTechniques: KnownTechnique[];
  equipment: GuidanceEquipment;
}

/** Gathered builds are used as submitted, including technique upgrades and item variants.
 * Enemy-only balance multipliers are deliberately excluded. */
export const getGuidanceReferences = (
  disciple: SectDisciple,
  includeMixed = false,
): GuidanceReference[] => {
  const builds = getGuidanceBuilds(disciple.realm, disciple.school);
  if (includeMixed) {
    const mixed = getGuidanceBuilds(disciple.realm, 'multiSchool');
    builds.push(
      ...mixed.filter((build) =>
        build.style.stances.some((stance) =>
          stance.techniques.some(
            (name) => name && getTechniqueTypes(techniqueMap[name]).includes(disciple.school),
          ),
        ),
      ),
    );
  }
  const gathered: GuidanceReference[] = builds
    .filter((build) => build.equipment !== undefined)
    .map((build) => ({
      source: 'gathered',
      style: cloneDeep(build.style),
      knownTechniques: cloneDeep(build.knownTechniques),
      equipment: cloneDeep(build.equipment ?? { talismans: [], artefacts: [] }),
    }));
  const authoredCandidates = tournamentMonsters.filter(
    (fighter) =>
      fighterSchool(fighter) === disciple.school &&
      realms.indexOf(fighter.realm) <= realms.indexOf(disciple.realm),
  );
  const nearestRealm = Math.max(
    ...authoredCandidates.map((fighter) => realms.indexOf(fighter.realm)),
  );
  const authored: GuidanceReference[] = authoredCandidates
    .filter((fighter) => realms.indexOf(fighter.realm) === nearestRealm)
    .map((fighter) => ({
      source: 'authored',
      style: {
        id: 'guidance-reference',
        name: 'Disciple Style',
        stances: [...fighter.stances]
          .sort((a, b) => {
            const position = (name: string) =>
              fighter.stanceRotation.findIndex((rule) =>
                rule.kind === 'single' ? rule.stance === name : rule.stances.includes(name),
              );
            return position(a.name) - position(b.name);
          })
          .map((stance, position) => ({
            name: stance.name,
            techniques: stance.techniques.map((technique) => technique.name),
            stanceRule: { kind: 'rotation', position },
          })),
      },
      knownTechniques: [
        ...new Set(
          fighter.stances.flatMap((stance) => stance.techniques.map((technique) => technique.name)),
        ),
      ].map((name) => ({ name })),
      equipment: cloneDeep({
        clothing: fighter.clothing,
        talismans: fighter.talismans ?? [],
        artefacts: fighter.artefacts ?? [],
        mount: fighter.mount,
      }),
    }));
  return [...gathered, ...authored];
};

const equipmentItems = (equipment: GuidanceEquipment): ItemDesc[] => [
  ...(equipment.clothing ? [equipment.clothing] : []),
  ...equipment.talismans,
  ...equipment.artefacts,
  ...(equipment.mount ? [equipment.mount] : []),
];

const belongsToSchool = (name: string, disciple: SectDisciple): boolean => {
  const type = techniqueMap[name]?.type;
  return (
    type === 'none' ||
    type === disciple.school ||
    (Array.isArray(type) &&
      type.every((element) => element === 'none' || element === disciple.school))
  );
};

/** Reserve the reference's exact gear before sampling alternatives for each slot. */
export const prepareGuidanceReference = (
  disciple: SectDisciple,
  sampled: GuidanceProfile,
  reference: GuidanceReference,
  monoSchool: boolean,
  flags: Record<string, number>,
): GuidanceProfile | undefined => {
  const used = new Set(
    reference.style.stances.flatMap((stance) => stance.techniques).filter(Boolean),
  );
  if (
    !used.size ||
    [...used].some((name) => {
      const technique = techniqueMap[name];
      return (
        !technique?.realm ||
        realms.indexOf(technique.realm) > realms.indexOf(disciple.realm) ||
        (monoSchool && !belongsToSchool(name, disciple))
      );
    })
  )
    return undefined;
  const equipment = reference.equipment;
  const talismanSlots = getGuidanceTalismanSlots(disciple.realm, equipment.talismans.length);
  if (equipment.talismans.length > talismanSlots) return undefined;
  if (!hasValidGuidanceEquipment(disciple.realm, equipment)) return undefined;
  for (const slots of [equipment.talismans, equipment.artefacts]) {
    if (
      slots.some((item, index) => {
        const root = item.name.split('(')[0];
        const baseType = root.substring(0, root.length - 3);
        return slots.some(
          (other, otherIndex) => index !== otherIndex && other.name.startsWith(baseType),
        );
      })
    )
      return undefined;
  }
  const known = new Map(
    sampled.knownTechniques
      .filter(({ name }) => !monoSchool || belongsToSchool(name, disciple))
      .map((technique) => [technique.name, technique]),
  );
  for (const name of used) {
    known.set(
      name,
      cloneDeep(reference.knownTechniques.find((technique) => technique.name === name) ?? { name }),
    );
  }
  const rng = new Prando(`guidance-gear:${disciple.id}:${disciple.realm}:${sampled.requests}`);
  const candidates = createGuidanceBuild(disciple, equipment).equipmentPool;
  const equipmentPool = cloneDeep(equipmentItems(equipment));
  for (const kind of ['clothing', 'artefact', 'talisman', 'mount']) {
    if (kind === 'mount' && !equipment.mount) continue;
    const required = equipmentPool.filter((item) => itemMap[item.name].kind === kind);
    const options = candidates.filter(
      (item) =>
        itemMap[item.name].kind === kind && !required.some((entry) => entry.name === item.name),
    );
    const total = Math.max(required.length + 1, rng.nextInt(2, 3));
    const distinct = [...new Map(options.map((item) => [item.name, item])).values()];
    for (let count = required.length; count < total && distinct.length; count++) {
      equipmentPool.push(distinct.splice(rng.nextInt(0, distinct.length - 1), 1)[0]);
    }
  }
  const profile: GuidanceProfile = {
    ...sampled,
    style: cloneDeep(reference.style),
    knownTechniques: [...known.values()],
    equipment: cloneDeep(equipment),
    equipmentPool,
    equipmentSlots: {
      talismans: talismanSlots,
      artefacts: Math.max(1, equipment.artefacts.length),
    },
  };
  const fighter = makeGuidanceFighter(disciple, profile);
  const constraints = playerStanceConstraints(
    fighter,
    makeGuidanceBreakthrough(disciple, profile),
    flags,
    profile.style.stances,
  );
  if (
    validateCombatConfiguration(
      profile.style.stances,
      profile.style.conditionalCycles ?? [],
      constraints,
    ).length
  )
    return undefined;
  return profile;
};

export const clearGuidanceLoadout = (
  profile: GuidanceProfile,
  disciple: SectDisciple,
): GuidanceProfile => ({
  ...profile,
  equipment: { talismans: [], artefacts: [] },
  style: {
    id: `guidance:${disciple.id}:${profile.requests}`,
    name: 'Disciple Style',
    stances: [
      {
        name: '',
        autoName: true,
        techniques: Array.from({ length: getTechniqueSlots(disciple.realm) }, () => ''),
        stanceRule: { kind: 'rotation', position: 0 },
      },
    ],
    conditionalCycles: [],
  },
});

/** Try existing builds, never synthetic mutations. */
export const createGuidanceRequest = (
  disciple: SectDisciple,
  flags: Record<string, number>,
  seed: string,
  references?: GuidanceReference[],
) => {
  const sampled = prepareDiscipleGuidance(disciple);
  const rng = new Prando(seed);
  const monoSchool = rng.next() < 0.5;
  const candidates = references ?? getGuidanceReferences(disciple, !monoSchool);
  const gathered = candidates.filter((reference) => reference.source === 'gathered');
  const authored = candidates.filter((reference) => reference.source === 'authored');
  const firstSource = rng.next() < 0.5 ? 0 : 1;
  const sources = [gathered, authored];
  for (let attempt = 0; attempt < 24 && sources.some((source) => source.length); attempt++) {
    const preferred = sources[(firstSource + attempt) % 2];
    const remaining = preferred.length ? preferred : sources.find((source) => source.length);
    if (!remaining) break;
    const reference = remaining.splice(rng.nextInt(0, remaining.length - 1), 1)[0];
    const monoReference = reference.style.stances.every((stance) =>
      stance.techniques.every((name) => !name || belongsToSchool(name, disciple)),
    );
    const profile = prepareGuidanceReference(
      disciple,
      sampled,
      reference,
      monoSchool && monoReference,
      flags,
    );
    if (!profile) continue;
    const target = createGuidanceTarget(disciple, profile, flags, `${seed}:${attempt}`);
    if (target) return { profile: clearGuidanceLoadout(profile, disciple), target };
  }
  return undefined;
};
