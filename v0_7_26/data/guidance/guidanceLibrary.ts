import { gunzipSync, strFromU8 } from 'fflate';
import Prando from 'prando';
import packed from './guidanceBuilds.gz?url&inline';
import { decodeGuidanceLibrary } from '../../../firebase/functions/src/guidanceBuildCodec';
import {
  guidanceSchools,
  guidanceStyleSchool,
  hasMultipleGuidanceStances,
  type GuidanceBuild,
} from '../../../firebase/functions/src/guidanceBuildModel';
import type { EnemyEntity } from '../../types/entity';
import { realms, type Realm } from '../../types/realm';
import { itemMap } from '../items/items';
import { cycleOfNineArt } from '../items/condensationArt/cycleOfNineArt';
import { qiVessel } from '../items/breakthrough/qiCondensation';
import { getMaxQiDroplets } from '../../util/getMaxQiDroplets';
import { calculateEnemyPower } from '../../util/battleLengthToTTK';
import { getExpectedPower } from '../../util/entityUtils';
import type { SectTechniqueSchool } from '../../types/sect';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { techniqueMap } from '../techniques/techniques';
import { resolveStyleToStances, resolveSubmittedEquipment } from '../../util/resolveStoredStyle';

// Vite embeds the binary gzip at build time. No runtime download or base64 file on disk.
const library = decodeGuidanceLibrary(
  JSON.parse(
    strFromU8(
      gunzipSync(
        Uint8Array.from(atob(packed.slice(packed.indexOf(',') + 1)), (character) =>
          character.charCodeAt(0),
        ),
      ),
    ),
  ),
);

export function validGuidanceItem(realm: Realm, item: { name: string }, kind?: string): boolean {
  const definition = itemMap[item.name];
  return (
    !!definition &&
    (!kind || definition.kind === kind) &&
    (definition.realm === 'any' || realms.indexOf(definition.realm) <= realms.indexOf(realm))
  );
}

export function hasValidGuidanceEquipment(
  realm: Realm,
  equipment: GuidanceBuild['equipment'],
): boolean {
  if (!equipment) return true;
  return (
    (!equipment.condensationArt ||
      (realms.indexOf(realm) >= realms.indexOf('coreFormation') &&
        validGuidanceItem(realm, equipment.condensationArt, 'condensation_art'))) &&
    (!equipment.clothing || validGuidanceItem(realm, equipment.clothing, 'clothing')) &&
    (!equipment.mount || validGuidanceItem(realm, equipment.mount, 'mount')) &&
    equipment.talismans.every((item) => validGuidanceItem(realm, item, 'talisman')) &&
    equipment.artefacts.every((item) => validGuidanceItem(realm, item, 'artefact'))
  );
}

function classifyBuilds(source: GuidanceBuild[]): GuidanceBuild[] {
  return source.flatMap((build) => {
    if (!hasMultipleGuidanceStances(build.style)) return [];
    const school = guidanceStyleSchool(build.style, (name) => {
      const technique = techniqueMap[name];
      return technique && getTechniqueTypes(technique);
    });
    if (!school) return [];
    return school === build.school ? build : { ...build, school };
  });
}

// Delay resolving legacy labels until the game's technique registry is loaded.
let classifiedLibrary: GuidanceBuild[] | undefined;

export function getGuidanceBuilds(
  realm: Realm,
  school: GuidanceBuild['school'] | undefined,
  disabledSchools: string[] = [],
  source?: GuidanceBuild[],
): GuidanceBuild[] {
  const builds = source ? classifyBuilds(source) : (classifiedLibrary ??= classifyBuilds(library));
  return builds.filter(
    (build) =>
      build.realm === realm &&
      (!school || build.school === school) &&
      hasValidGuidanceEquipment(realm, build.equipment) &&
      build.style.stances.every(
        (stance) => stance.techniques.length === getTechniqueSlots(build.realm),
      ) &&
      (!disabledSchools.length ||
        build.style.stances.every((stance) =>
          stance.techniques.every(
            (name) =>
              !name ||
              getTechniqueTypes(techniqueMap[name]).some(
                (element) => !disabledSchools.includes(element),
              ),
          ),
        )),
  );
}

/** Draw one mixed and one pure style per pair, in seeded order. Each pool
 * exhausts its eligible styles before repeating, independently of its size. */
export function createOpenGuidanceDraw(realm: Realm, seed: string, source?: GuidanceBuild[]) {
  const builds = getGuidanceBuilds(realm, undefined, [], source);
  const rng = new Prando(`${seed}:open:${realm}`);
  const drawFrom = (pool: GuidanceBuild[]) => {
    const remaining: GuidanceBuild[] = [];
    return () => {
      if (!pool.length) return undefined;
      if (!remaining.length) remaining.push(...pool);
      return remaining.splice(rng.nextInt(0, remaining.length - 1), 1)[0];
    };
  };
  const mixed = drawFrom(builds.filter((build) => build.school === 'multiSchool'));
  const pure = drawFrom(builds.filter((build) => build.school !== 'multiSchool'));
  let nextMixed: boolean | undefined;
  return () => {
    const useMixed = nextMixed ?? rng.next() < 0.5;
    nextMixed = nextMixed === undefined ? !useMixed : undefined;
    return useMixed ? (mixed() ?? pure()) : (pure() ?? mixed());
  };
}

export function guidanceCondensation(
  fighter: Pick<EnemyEntity, 'clothing' | 'talismans' | 'artefacts' | 'mount' | 'spawnCondition'>,
  build: GuidanceBuild,
): Pick<EnemyEntity, 'qiDroplets' | 'spawnCondition'> {
  const realm = build.realm;
  if (realms.indexOf(realm) < realms.indexOf('coreFormation')) return {};
  // Older uploads omitted the trial art. Use the largest base pool for those builds.
  const art = build.equipment?.condensationArt ?? { name: cycleOfNineArt.name };
  const definition = itemMap[art.name];
  if (definition?.kind !== 'condensation_art') return {};
  return {
    qiDroplets: getMaxQiDroplets(
      { ...fighter, realm },
      {
        previous: {},
        qiCondensation: { vessel: qiVessel.name, art },
      },
    ),
    spawnCondition: {
      hpMult: fighter.spawnCondition?.hpMult ?? 1,
      buffs: [
        ...(fighter.spawnCondition?.buffs ?? []),
        ...(definition.combatBuffs ?? []).map(({ buff }) => buff),
      ],
    },
  };
}

export function resolveGuidanceEquipment(equipment: NonNullable<GuidanceBuild['equipment']>) {
  return resolveSubmittedEquipment({
    ...equipment,
    clothing: equipment.clothing,
    mount: equipment.mount,
  });
}

export function applyGuidanceBuild(fighter: EnemyEntity, build: GuidanceBuild): EnemyEntity {
  const resolved = resolveStyleToStances(
    build.style,
    build.knownTechniques,
    fighter.realm,
    fighter.stances,
  );
  if (!resolved.hasPlayerStyle) return fighter;
  const equipped = build.equipment
    ? { ...fighter, ...resolveGuidanceEquipment(build.equipment) }
    : fighter;
  return {
    ...equipped,
    ...guidanceCondensation(equipped, build),
    ...(build.balance
      ? {
          statMultipliers: {
            ...fighter.statMultipliers,
            hp: (fighter.statMultipliers?.hp ?? 1) * build.balance.hp,
            power: (fighter.statMultipliers?.power ?? 1) * build.balance.power,
          },
        }
      : {}),
    stances: resolved.stances,
    playerStyleStances: resolved.playerStyleStances,
    playerStyleCycles: resolved.playerStyleCycles,
    stanceRotation: [],
    rotationOverrides: [],
  };
}

/** Generated entrants start at 150% of expected player Power before build calibration. */
export function applyTournamentGuidanceBuild(
  fighter: EnemyEntity,
  build: GuidanceBuild | undefined,
): EnemyEntity | undefined {
  // Guidance missions start at Meridian Opening. Only Body Forging can use
  // the roster's own stances while it has no eligible submissions.
  if (!build && fighter.realm !== 'bodyForging') return undefined;
  const guided = build ? applyGuidanceBuild(fighter, build) : fighter;
  if (build && guided === fighter) return undefined;
  const basePower = getExpectedPower(guided.realm, guided.realmProgress) * 1.5;
  const powerScale = basePower / calculateEnemyPower(guided);
  return {
    ...guided,
    statMultipliers: {
      ...guided.statMultipliers,
      power: (guided.statMultipliers?.power ?? 1) * powerScale,
    },
  };
}

export function fighterSchool(fighter: EnemyEntity): SectTechniqueSchool | undefined {
  const affinityMaximum = Math.max(
    ...guidanceSchools.map((school) => fighter.affinities?.[school] ?? 0),
  );
  const scores = guidanceSchools.map((school) =>
    affinityMaximum > 0
      ? (fighter.affinities?.[school] ?? 0)
      : fighter.stances
          .flatMap((stance) => stance.techniques)
          .filter((technique) =>
            Array.isArray(technique.type)
              ? technique.type.includes(school)
              : technique.type === school,
          ).length,
  );
  const maximum = Math.max(...scores);
  if (maximum <= 0) return undefined;
  return guidanceSchools.find((_, index) => scores[index] === maximum);
}

/** Seeded cycles exhaust the eligible community styles before repeating. */
export class GuidanceStyleDraw {
  private readonly counts = new Map<string, number>();
  constructor(private readonly seed: string) {}
  pick(
    realm: Realm,
    school: SectTechniqueSchool,
    disabledSchools: string[] = [],
    source?: GuidanceBuild[],
  ): GuidanceBuild | undefined {
    const builds = getGuidanceBuilds(realm, school, disabledSchools, source);
    if (!builds.length) return undefined;
    const key = `${realm}:${school}`;
    const count = this.counts.get(key) ?? 0;
    this.counts.set(key, count + 1);
    const offset = new Prando(`${this.seed}:${key}`).nextInt(0, builds.length - 1);
    return builds[(offset + count) % builds.length];
  }
}
