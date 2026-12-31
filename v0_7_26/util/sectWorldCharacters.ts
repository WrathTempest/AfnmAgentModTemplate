import { cloneDeep } from 'lodash';
import {
  makeGuidanceFighter,
  prepareDiscipleGuidance,
} from '../screens/discipleGuidance/guidanceData';
import {
  getGuidanceBuilds,
  guidanceCondensation,
  resolveGuidanceEquipment,
} from '../data/guidance/guidanceLibrary';
import { resolveStyleToStances } from './resolveStoredStyle';
import { nineMountainSectCultivatorsFI } from '../data/characters/nineMountain/femaleCultivatorI';
import { nineMountainSectCultivatorsFII } from '../data/characters/nineMountain/femaleCultivatorII';
import { nineMountainSectCultivatorsFIII } from '../data/characters/nineMountain/femaleCultivatorIII';
import { nineMountainSectCultivatorsMI } from '../data/characters/nineMountain/maleCultivatorI';
import { nineMountainSectCultivatorsMII } from '../data/characters/nineMountain/maleCultivatorII';
import { nineMountainSectCultivatorsMIII } from '../data/characters/nineMountain/maleCultivatorIII';
import { sectDiscipleVisuals } from '../data/sect/sectDiscipleVisuals';
import type {
  CharacterEncounter,
  Character,
  CharacterState,
  GeneratedSectCharacter,
} from '../types/character';
import { realms } from '../types/realm';
import type { Realm } from '../types/realm';
import type { SectDisciple, SectState, SectWorldDiscipleState } from '../types/sect';
import Prando from 'prando';
import type { GameEvent } from '../types/event';
import {
  sectEventDiscipleActors,
  type SectEventDiscipleActor,
} from '../data/sect/sectEventDiscipleActors';

export const GENERATED_SECT_CHARACTER_PREFIX = 'generatedSectDisciple:';

const getTemplate = (disciple: SectDisciple): Character => {
  if (disciple.rank === 'innerDisciple' || disciple.rank === 'coreDisciple') {
    return disciple.sex === 'male'
      ? nineMountainSectCultivatorsMIII[0]
      : nineMountainSectCultivatorsFIII[0];
  }

  const tier = realms.indexOf(disciple.realm) <= realms.indexOf('bodyForging') ? 'I' : 'II';
  if (disciple.sex === 'male') {
    return tier === 'I' ? nineMountainSectCultivatorsMI[0] : nineMountainSectCultivatorsMII[0];
  }
  return tier === 'I' ? nineMountainSectCultivatorsFI[0] : nineMountainSectCultivatorsFII[0];
};

const replaceTemplateCharacterReferences = (
  value: unknown,
  templateName: string,
  generatedName: string,
): void => {
  if (Array.isArray(value)) {
    value.forEach((entry) =>
      replaceTemplateCharacterReferences(entry, templateName, generatedName),
    );
    return;
  }
  if (typeof value !== 'object' || value === null) {
    return;
  }

  if (Reflect.get(value, 'character') === templateName) {
    Reflect.set(value, 'character', generatedName);
  }
  Object.values(value).forEach((entry) =>
    replaceTemplateCharacterReferences(entry, templateName, generatedName),
  );
};

export const getGeneratedSectCharacterName = (discipleId: string): string =>
  `${GENERATED_SECT_CHARACTER_PREFIX}${discipleId}`;

export const getSectWorldLocationPool = (disciple: SectDisciple): string[] => {
  const definition = getTemplate(disciple).definitions[0];
  const randomLocations = definition.locations?.find((location) => location.kind === 'random');
  const locations =
    randomLocations?.kind === 'random'
      ? randomLocations.locations.map((entry) => entry.location).filter(Boolean)
      : [];
  return locations.length > 0 ? locations : [''];
};

export const buildGeneratedSectCharacter = (
  disciple: SectDisciple,
  worldState: SectWorldDiscipleState,
): GeneratedSectCharacter => {
  const template = getTemplate(disciple);
  const character = cloneDeep(template);
  const name = getGeneratedSectCharacterName(disciple.id);
  const visuals = sectDiscipleVisuals[disciple.visualId];
  const definition = character.definitions[0];
  const builds = getGuidanceBuilds(disciple.realm, disciple.school);
  const build = builds[new Prando(`${disciple.id}:guidance-build`).nextInt(0, builds.length)];
  const guidanceFighter =
    build && !build.equipment?.condensationArt
      ? makeGuidanceFighter(disciple, {
          ...prepareDiscipleGuidance(disciple),
          ...(build.equipment && { equipment: build.equipment }),
        })
      : undefined;

  definition.realm = disciple.realm;
  definition.realmProgress = disciple.realmProgress;
  character.sectMembership = {
    rank: disciple.rank,
    rankProgression: 'simulated',
  };
  definition.locations = [{ kind: 'static', condition: '1', location: worldState.location }];
  for (const stats of definition.stats) {
    if (build) {
      const resolved = resolveStyleToStances(
        build.style,
        build.knownTechniques,
        disciple.realm,
        stats.stats.stances,
      );
      stats.stats.stances = resolved.stances;
      if (build.equipment) Object.assign(stats.stats, resolveGuidanceEquipment(build.equipment));
      Object.assign(stats.stats, guidanceCondensation(stats.stats, build));
      stats.stats.playerStyleStances = resolved.playerStyleStances;
      stats.stats.playerStyleCycles = resolved.playerStyleCycles;
      stats.stats.stanceRotation = [];
      stats.stats.rotationOverrides = [];
      if (guidanceFighter) stats.stats.qiDroplets = guidanceFighter.qiDroplets ?? 0;
    }
    stats.stats.drops = [];
  }

  replaceTemplateCharacterReferences(character, template.name, name);
  return {
    ...character,
    generatedCharacterKind: 'sectDisciple',
    discipleId: disciple.id,
    name,
    displayName: `${disciple.surname} ${disciple.forename}`,
    condition: '1',
    image: visuals.image,
    poses: visuals.poses,
    portrait: visuals.portrait,
    aggressiveImage: { image: visuals.aggressiveImage, scale: 1 },
    hitImage: { image: visuals.hitImage, scale: 1 },
  };
};

export const resolveGeneratedSectCharacter = (
  state: SectState,
  characterName: string,
): GeneratedSectCharacter | undefined => {
  if (!characterName.startsWith(GENERATED_SECT_CHARACTER_PREFIX)) {
    return undefined;
  }
  const discipleId = characterName.slice(GENERATED_SECT_CHARACTER_PREFIX.length);
  const storedWorldState = state.worldDisciples?.find(
    (entry) => getGeneratedSectCharacterName(entry.discipleId) === characterName,
  );
  const disciple = (state.disciples ?? []).find((entry) => entry.id === discipleId);
  const worldState: SectWorldDiscipleState = storedWorldState ?? {
    discipleId,
    location: '',
    encounterCooldowns: {},
    sparCooldown: 0,
  };
  return disciple ? buildGeneratedSectCharacter(disciple, worldState) : undefined;
};

export const getGeneratedSectCharacterState = (
  worldState: SectWorldDiscipleState,
): CharacterState => ({
  defIndex: 0,
  locationCycleIndex: 0,
  locationCountdown: 1,
  didEncounter: false,
  beaten: false,
  doneBreakthroughEncounter: false,
  doneBreakthroughInteraction: false,
  encounterCooldowns: worldState.encounterCooldowns,
  sparCooldown: worldState.sparCooldown,
  approval: 0,
  relationshipIndex: 0,
  seenRelationshipProgressEvent: false,
  giftedKeys: [],
  challengeCooldown: 0,
  patrolCooldown: 0,
  tradeCooldown: 0,
  followCooldown: 0,
  aidBreakthroughCooldown: 0,
  dualCultivationCooldown: 0,
  customCooldowns: {},
});

export const getGeneratedSectCharacterStateByName = (
  state: SectState,
  characterName: string,
): CharacterState | undefined => {
  const worldState = state.worldDisciples?.find(
    (entry) => getGeneratedSectCharacterName(entry.discipleId) === characterName,
  );
  return worldState ? getGeneratedSectCharacterState(worldState) : undefined;
};

/** Avoid assigning generated disciples rescue encounters against much weaker enemies. */
export const isGeneratedSectEncounterRealmAppropriate = (
  encounter: CharacterEncounter,
  discipleRealm: Realm,
): boolean => {
  const minimumEnemyRealmIndex = Math.max(realms.indexOf(discipleRealm) - 1, 0);
  const combatSteps = encounter.event.filter((step) => step.kind === 'combat');

  return combatSteps.every((combat) =>
    combat.enemies.some((enemy) => realms.indexOf(enemy.realm) >= minimumEnemyRealmIndex),
  );
};

const sectActorSet: ReadonlySet<string> = new Set(sectEventDiscipleActors);

const isSectEventDiscipleActor = (value: unknown): value is SectEventDiscipleActor =>
  typeof value === 'string' && sectActorSet.has(value);

const getActorMatch = (
  state: SectState,
  actor: SectEventDiscipleActor,
  seed: string,
): SectDisciple | undefined => {
  const [, rank, sex] = actor.split(':');
  const candidates = (state.disciples ?? []).filter(
    (disciple) => disciple.rank === rank && disciple.sex === sex,
  );
  if (candidates.length === 0) {
    return undefined;
  }
  const rng = new Prando(`${seed}:${actor}`);
  return candidates[rng.nextInt(0, candidates.length - 1)];
};

/** Replaces authored sect-role placeholders with stable, real roster identities. */
export const resolveSectEventDiscipleActors = (
  gameEvent: GameEvent,
  state: SectState | undefined,
): GameEvent => {
  const resolved = cloneDeep(gameEvent);
  if (!state) {
    return resolved;
  }
  const actorCharacters = new Map<SectEventDiscipleActor, string>();
  const stamp = state.lastSimulatedMonth;
  const seed = `${gameEvent.location}:${stamp?.year ?? 0}:${stamp?.month ?? 0}`;

  const visit = (value: unknown): void => {
    if (typeof value !== 'object' || value === null) {
      return;
    }
    for (const [key, child] of Object.entries(value)) {
      if (isSectEventDiscipleActor(child)) {
        let characterName = actorCharacters.get(child);
        if (!characterName) {
          const disciple = getActorMatch(state, child, seed);
          if (!disciple) {
            continue;
          }
          characterName = getGeneratedSectCharacterName(disciple.id);
          actorCharacters.set(child, characterName);
        }
        Reflect.set(value, key, characterName);
      } else {
        visit(child);
      }
    }
  };

  visit(resolved);
  return resolved;
};
