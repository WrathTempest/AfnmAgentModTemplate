import type { Translatable } from '../types/translatable';
import { tr } from '../util/translation';
import Prando from 'prando';
import { battleTreasureMap } from '../data/items/battleTreasures/battleTreasures';
import { shuffleArray } from '../util/shuffleArray';
import type {
  BattleArtLoadout,
  BattleEncounter,
  BattleEnemyPlacement,
  BattleEnemyReference,
  BattleFormation,
  BattlePosition,
  BattleRosterUnit,
  BattleUnitDefinition,
} from '../types/battle';
import type {
  BattleArt,
  BattleArtType,
  BattleSchool,
} from '../types/battleArt';
import { elementToName } from '../types/element';
import type { Realm } from '../types/realm';
import { battleArts, battleArtMap } from '../data/battleArts/battleArts';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import {
  getBattleTargetting,
  getBattleArtResource,
  getBattleTargetRange,
} from './targetting';
import { monsterLoadouts } from '../data/battleArts/monster/monsterLoadouts';
import { noneArts } from '../data/battleArts/none/noneArts';
import { creationArts } from '../data/battleArts/creations/creationArts';
import { monsterArts } from '../data/battleArts/monster/monsterArts';
import { sectMonsterArts } from '../data/battleArts/monster/sectMonsterArts';
import arena from '../assets/expedition/backgrounds/arrivalZoneBG.png';
import stalkerIdle from '../assets/monster/LatticefangStalker.png';
import stalkerHit from '../assets/monster/LatticefangStalker-hit.png';
import stalkerOffensive from '../assets/monster/LatticefangStalker-offensive.png';
import stalkerAggressive from '../assets/monster/LatticefangStalker.png';
import stalkerSupport from '../assets/monster/LatticefangStalker.png';
import stalkerDefensive from '../assets/monster/LatticefangStalker.png';
import stalkerUtility from '../assets/monster/LatticefangStalker.png';
import beetleIdle from '../assets/monster/HollowbackBeetle.png';
import beetleHit from '../assets/monster/HollowbackBeetle-hit.png';
import beetleOffensive from '../assets/monster/HollowbackBeetle-offensive.png';
import beetleAggressive from '../assets/monster/HollowbackBeetle.png';
import beetleSupport from '../assets/monster/HollowbackBeetle.png';
import beetleDefensive from '../assets/monster/HollowbackBeetle.png';
import beetleUtility from '../assets/monster/HollowbackBeetle.png';
import wraithIdle from '../assets/monster/cinderWraith.png';
import wraithHit from '../assets/monster/cinderWraith-hit.png';
import wraithOffensive from '../assets/monster/cinderWraith-offensive.png';
import wraithAggressive from '../assets/monster/cinderWraith.png';
import wraithSupport from '../assets/monster/cinderWraith.png';
import wraithDefensive from '../assets/monster/cinderWraith.png';
import wraithUtility from '../assets/monster/cinderWraith.png';
import anomalyIdle from '../assets/monster/gravitationalAnomaly.png';
import anomalyHit from '../assets/monster/gravitationalAnomaly-hit.png';
import anomalyOffensive from '../assets/monster/gravitationalAnomaly-offensive.png';
import anomalyAggressive from '../assets/monster/gravitationalAnomaly.png';
import anomalySupport from '../assets/monster/gravitationalAnomaly.png';
import anomalyDefensive from '../assets/monster/gravitationalAnomaly-defensive.png';
import anomalyUtility from '../assets/monster/gravitationalAnomaly.png';
import {
  BATTLE_RANGE,
  UNIT_RADIUS,
  clamp,
  distance,
  realmAttributes,
} from './rules';
import type { BattleCatalogue } from '../types/battleSimulation';
import { BATTLE_ENEMY_STRENGTH } from './enemyBalance';

export const battleSlots: BattleArtType[] = [
  'martial',
  'special',
  'utility',
  'finisher',
  'lifesaving',
];
export const battleSchools: BattleSchool[] = [
  'fist',
  'blood',
  'blossom',
  'cloud',
  'weapon',
  'celestial',
  'enlightenment',
  'illusion',
  'fate',
];
export const battleSchoolLabels: Record<BattleSchool | 'none', Translatable> = {
  weapon: tr(elementToName.weapon, undefined, 'element'),
  blood: tr(elementToName.blood, undefined, 'element'),
  fist: tr(elementToName.fist, undefined, 'element'),
  celestial: tr(elementToName.celestial, undefined, 'element'),
  cloud: tr(elementToName.cloud, undefined, 'element'),
  blossom: tr(elementToName.blossom, undefined, 'element'),
  none: tr(elementToName.none, undefined, 'element'),
  enlightenment: tr('Inscription', undefined, 'battleSchool'),
  illusion: tr('Illusion', undefined, 'battleSchool'),
  fate: 'Fate',
};

// Creation and monster attacks share the simulation catalogue but are not cultivator loadout choices.
const learnableBattleArts = battleArts.filter(
  (art) =>
    !creationArts.includes(art) &&
    !monsterArts.includes(art) &&
    !sectMonsterArts.includes(art),
);

export const defaultBattleLoadout = (
  school: BattleSchool,
  branch = 0,
): BattleArtLoadout => {
  const arts = learnableBattleArts.filter((art) => art.school === school);
  const martial = arts.filter((art) => art.type === 'martial')[branch];
  if (!martial) throw new Error(`No Martial for ${school}`);
  return {
    martial,
    special: arts
      .filter(
        (art) =>
          art.type === 'special' &&
          art.costs?.some(
            (cost) => cost.resource === getBattleArtResource(martial),
          ),
      )
      .sort(
        (a, b) =>
          (a.costs?.[0]?.amount.value ?? 0) - (b.costs?.[0]?.amount.value ?? 0),
      )[0],
    utility: noneArts.find((art) => art.type === 'utility'),
    finisher:
      arts.find(
        (art) => art.type === 'finisher' && art.role === martial.role,
      ) ??
      arts.filter((art) => art.type === 'finisher')[branch] ??
      arts.find((art) => art.type === 'finisher'),
    lifesaving: noneArts.find((art) => art.type === 'lifesaving'),
  };
};

/** Each martial art defines a distinct starting loadout for its school. */
export const schoolBattleLoadouts = (school: BattleSchool) =>
  learnableBattleArts
    .filter((art) => art.school === school && art.type === 'martial')
    .map((_, branch) => defaultBattleLoadout(school, branch));

export const battleKnowledge = (school: BattleSchool): string[] =>
  [
    ...learnableBattleArts.filter((art) => art.school === school),
    ...noneArts,
  ].map((art) => art.name);

export const battleEncounters = (
  realm: Realm,
): { encounters: BattleEncounter[]; catalogue: BattleCatalogue } => {
  const enemies: Record<string, BattleUnitDefinition> = {};
  const stats = realmAttributes(realm);
  const profiles = [
    {
      name: 'clawHunter',
      displayName: 'Claw Hunter',
      image: {
        idle: stalkerIdle,
        hit: stalkerHit,
        offensive: stalkerOffensive,
        aggressive: stalkerAggressive,
        support: stalkerSupport,
        defensive: stalkerDefensive,
        utility: stalkerUtility,
      },
      hp: 0.8,
    },
    {
      name: 'hideGuardian',
      displayName: 'Hide Guardian',
      image: {
        idle: beetleIdle,
        hit: beetleHit,
        offensive: beetleOffensive,
        aggressive: beetleAggressive,
        support: beetleSupport,
        defensive: beetleDefensive,
        utility: beetleUtility,
      },
      hp: 1.15,
    },
    {
      name: 'barbHunter',
      displayName: 'Barb Hunter',
      image: {
        idle: wraithIdle,
        hit: wraithHit,
        offensive: wraithOffensive,
        aggressive: wraithAggressive,
        support: wraithSupport,
        defensive: wraithDefensive,
        utility: wraithUtility,
      },
      hp: 0.75,
    },
    {
      name: 'venomBrood',
      displayName: 'Venom Brood',
      image: {
        idle: anomalyIdle,
        hit: anomalyHit,
        offensive: anomalyOffensive,
        aggressive: anomalyAggressive,
        support: anomalySupport,
        defensive: anomalyDefensive,
        utility: anomalyUtility,
      },
      hp: 0.85,
    },
  ];
  for (const profile of profiles)
    enemies[profile.name] = {
      name: profile.name,
      displayName: profile.displayName,
      realm,
      primarySchool: 'none',
      image: profile.image,
      arts: monsterLoadouts[profile.name],
      stats: {
        ...stats,
        maxhp: Math.round(
          stats.maxhp * profile.hp * Math.sqrt(BATTLE_ENEMY_STRENGTH),
        ),
        power: Math.round(stats.power * 0.8 * Math.sqrt(BATTLE_ENEMY_STRENGTH)),
        maxbarrier: Math.round(
          stats.maxbarrier * Math.sqrt(BATTLE_ENEMY_STRENGTH),
        ),
      },
    };
  const capacity = ['mundane', 'bodyForging', 'meridianOpening'].includes(realm)
    ? 6
    : ['qiCondensation', 'coreFormation'].includes(realm)
      ? 8
      : 10;
  const base = {
    background: arena,
    width: 22,
    depth: 8,
    deploymentArea: { x: 1, y: 0.5, width: 8, depth: 7 },
    capacity,
  };
  const placements = (
    units: (string | BattleEnemyReference)[],
    count = capacity,
  ) =>
    autoPlaceBattleEnemies(
      base,
      enemies,
      Array.from(
        { length: Math.max(count, units.length) },
        (_, index) => units[index % units.length],
      ),
    );
  const encounters: BattleEncounter[] = [
    {
      ...base,
      name: 'huntingPack',
      displayName: 'Hunting Pack',
      description:
        'Melee hunters jump toward your formation. Place protectors ahead of vulnerable units.',
      enemies: placements(
        ['clawHunter', 'clawHunter', 'clawHunter', 'hideGuardian'],
        capacity + 2,
      ),
      rewards: {
        victory: {
          items: [],
          money: 40,
        },
      },
    },
    {
      ...base,
      name: 'barbedLine',
      displayName: 'Barbed Line',
      description:
        'Guardians screen ranged attackers. Delay their attacks with stuns or reach the back line.',
      enemies: placements([
        'hideGuardian',
        'hideGuardian',
        'barbHunter',
        'barbHunter',
        'barbHunter',
        'barbHunter',
      ]),
      rewards: { victory: { items: [], money: 60 } },
    },
    {
      ...base,
      name: 'venomHost',
      displayName: 'Venom Host',
      description:
        'A mixed host uses area damage and death detonations. Spread your formation to limit shared hits.',
      enemies: placements(
        [
          'hideGuardian',
          'venomBrood',
          'venomBrood',
          'clawHunter',
          'barbHunter',
          'venomBrood',
          'clawHunter',
          'barbHunter',
        ],
        capacity + 4,
      ),
      rewards: { victory: { items: [], money: 80 } },
    },
    {
      ...base,
      name: 'reinforcements',
      displayName: tr('Reinforcements', undefined, 'battleEncounter'),
      description:
        'Two groups arrive during the battle. Resources, Finisher Qi and Lifesaving usage carry between waves.',
      enemies: placements(
        ['hideGuardian', 'clawHunter', 'barbHunter', 'venomBrood'],
        capacity + 2,
      ),
      waves: [
        {
          delay: 18,
          units: placements([
            'clawHunter',
            'clawHunter',
            'barbHunter',
            'barbHunter',
          ]),
        },
        {
          delay: 36,
          units: placements([
            'hideGuardian',
            'venomBrood',
            'venomBrood',
            'clawHunter',
          ]),
        },
      ],
      rewards: {
        victory: {
          items: [],
          money: 120,
        },
      },
    },
  ];
  return {
    encounters,
    catalogue: {
      treasures: battleTreasureMap,
      arts: battleArtMap,
      buffs: battleBuffMap,

      enemies,
    },
  };
};

export const canPlaceBattleUnit = (
  encounter: BattleEncounter,
  formation: BattleFormation,
  position: BattlePosition,
  id: string,
): boolean => {
  const area = encounter.deploymentArea;
  return (
    position.x >= area.x + UNIT_RADIUS &&
    position.x <= area.x + area.width - UNIT_RADIUS &&
    position.y >= area.y + UNIT_RADIUS &&
    position.y <= area.y + area.depth - UNIT_RADIUS &&
    formation.units.every(
      (unit) =>
        unit.rosterUnitId === id ||
        distance(unit.position, position) >= UNIT_RADIUS * 2,
    )
  );
};

const findBattleDeploymentPosition = (
  area: BattleEncounter['deploymentArea'],
  martial: BattleArt,
  allies: BattlePosition[],
  opponents: BattlePosition[],
  facing: 'right' | 'left',
): BattlePosition | undefined => {
  const minX = area.x + UNIT_RADIUS;
  const maxX = area.x + area.width - UNIT_RADIUS;
  const minY = area.y + UNIT_RADIUS;
  const maxY = area.y + area.depth - UNIT_RADIUS;
  if (maxX < minX || maxY < minY) return;
  const enemyY = clamp(
    opponents.length
      ? opponents.reduce((sum, position) => sum + position.y, 0) /
          opponents.length
      : area.y + area.depth / 2,
    minY,
    maxY,
  );
  const support = martial.role === 'protector' || martial.role === 'enhancer';
  const range = getBattleTargetRange(getBattleTargetting(martial));
  // Range sets the battle line. A protector can be a ranged healer, rather than a tank.
  const setback =
    (BATTLE_RANGE[range] - BATTLE_RANGE.touch) * 0.5 +
    (support && range !== 'touch' ? 0.8 : 0);
  // Seed by deployment order so previews stay stable and both sides use the same spread.
  const rng = new Prando(`battle-deployment:${allies.length}`);
  const frontDepth = Math.min((maxX - minX) * 0.8, setback);
  const backDepth = Math.min(
    maxX - minX,
    frontDepth + Math.min(3, (maxX - minX) * 0.45),
  );
  const toPosition = (depth: number, y: number): BattlePosition => ({
    x: facing === 'right' ? maxX - depth : minX + depth,
    y,
  });
  // A low-discrepancy sequence covers the full height even when different roles do not overlap.
  // Nearby random seeds can otherwise put several successive destinations on the same side.
  const heightFraction = (0.5 + allies.length * 0.61803398875) % 1;
  const preferredY = allies.length
    ? minY + (maxY - minY) * clamp(heightFraction + rng.next(-0.04, 0.04), 0, 1)
    : enemyY;
  // Give each unit its own destination across a broad band, rather than a shared battle line.
  const preferred = toPosition(
    allies.length ? rng.next(frontDepth, backDepth) : frontDepth,
    preferredY,
  );
  const candidates = [
    preferred,
    ...Array.from({ length: 256 }, () =>
      toPosition(rng.next(frontDepth, backDepth), rng.next(minY, maxY)),
    ),
  ];
  let bestPosition: BattlePosition | undefined;
  let bestScore = Infinity;
  for (const position of candidates) {
    if (allies.some((ally) => distance(ally, position) < UNIT_RADIUS * 2))
      continue;
    const crowding = allies.reduce(
      (sum, ally) => sum + Math.max(0, 1.7 - distance(ally, position)) ** 2,
      0,
    );
    const enemyDistance = opponents.length
      ? Math.min(...opponents.map((opponent) => distance(opponent, position)))
      : 0;
    // Keep useful range, face the enemy formation, and leave room between allies.
    const score =
      distance(position, preferred) + enemyDistance * 0.05 + crowding * 4;
    if (score < bestScore) {
      bestPosition = position;
      bestScore = score;
    }
  }
  return bestPosition;
};

export const autoPlaceBattleUnits = (
  encounter: BattleEncounter,
  formation: BattleFormation,
  roster: BattleRosterUnit[],
): BattleFormation => {
  const result = structuredClone(formation);
  for (const entry of roster) {
    if (
      entry.availability !== 'available' ||
      result.units.length >= encounter.capacity ||
      result.units.some((unit) => unit.rosterUnitId === entry.id)
    )
      continue;
    const position = findBattleDeploymentPosition(
      encounter.deploymentArea,
      entry.unit.arts.martial,
      result.units.map((placement) => placement.position),
      encounter.enemies.map((placement) => placement.position),
      'right',
    );
    if (position) result.units.push({ rosterUnitId: entry.id, position });
  }
  return result;
};

/** Fill empty deployment slots, balancing strong reserves around units already placed. */
export const autoBuildBattleFormation = (
  encounter: BattleEncounter,
  formation: BattleFormation,
  roster: BattleRosterUnit[],
): BattleFormation => {
  if (formation.units.length >= encounter.capacity)
    return structuredClone(formation);
  const deployed = new Set(
    formation.units.map((placement) => placement.rosterUnitId),
  );
  const deploymentRole = (
    entry: BattleRosterUnit,
  ): 'frontline' | 'ranged' | 'support' => {
    const martial = entry.unit.arts.martial;
    return getBattleTargetRange(getBattleTargetting(martial)) !== 'far'
      ? 'frontline'
      : ['protector', 'enhancer', 'summoner'].includes(martial.role)
        ? 'support'
        : 'ranged';
  };
  // Randomize equal-score choices instead of always favoring roster order.
  const candidates = shuffleArray(
    roster.filter(
      (entry) => entry.availability === 'available' && !deployed.has(entry.id),
    ),
  ).map((entry) => {
    const stats = entry.unit.stats ?? realmAttributes(entry.unit.realm);
    const extraArts = entry.unlockedSlots.filter(
      (slot) => slot !== 'martial' && entry.unit.arts[slot],
    ).length;
    return {
      entry,
      role: deploymentRole(entry),
      strength: Math.sqrt(stats.maxhp * stats.power) * (1 + extraArts * 0.05),
    };
  });
  const remaining = Math.min(
    encounter.capacity - formation.units.length,
    candidates.length,
  );
  const size = formation.units.length + remaining;
  const targets = {
    frontline: Math.floor(size / 3),
    support: Math.floor(size / 4),
    ranged: size - Math.floor(size / 3) - Math.floor(size / 4),
  };
  const counts = { frontline: 0, ranged: 0, support: 0 };
  for (const entry of roster) {
    if (deployed.has(entry.id)) counts[deploymentRole(entry)]++;
  }
  const selected: typeof candidates = [];
  while (selected.length < remaining) {
    let bestIndex = 0;
    let bestScore = -Infinity;
    for (let index = 0; index < candidates.length; index++) {
      const candidate = candidates[index];
      const target = targets[candidate.role];
      // A modest composition bonus avoids trading much stronger units for missing roles.
      const balance =
        size >= 3 && target > 0
          ? 0.35 * Math.max(0, 1 - counts[candidate.role] / target)
          : 0;
      const score = candidate.strength * (1 + balance);
      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    }
    const [chosen] = candidates.splice(bestIndex, 1);
    selected.push(chosen);
    counts[chosen.role]++;
  }
  const placementOrder = { frontline: 0, ranged: 1, support: 2 };
  selected.sort(
    (a, b) =>
      placementOrder[a.role] - placementOrder[b.role] ||
      b.strength - a.strength,
  );
  return autoPlaceBattleUnits(
    encounter,
    formation,
    selected.map((candidate) => candidate.entry),
  );
};

/** Omitted positions use automatic placement. Explicit positions override it, including for waves. */
export function autoPlaceBattleEnemies(
  encounter: Pick<BattleEncounter, 'width' | 'deploymentArea' | 'enemyEntry'>,
  definitions: Record<string, BattleUnitDefinition>,
  placements: (string | BattleEnemyReference)[],
  entryOffset = 0,
): BattleEnemyPlacement[] {
  const area = encounter.deploymentArea;
  const enemyArea = { ...area, x: encounter.width - area.x - area.width };
  const opponents = [
    { x: area.x + area.width / 2, y: area.y + area.depth / 2 },
  ];
  // Reserve every manual position first, even when it follows automatically placed units.
  const occupied = placements.flatMap((placement) =>
    typeof placement === 'string' || !placement.position
      ? []
      : [placement.position],
  );
  return placements.map((placement, index) => {
    if (typeof placement !== 'string' && placement.position)
      return { ...placement, position: { ...placement.position } };
    const unit = typeof placement === 'string' ? placement : placement.unit;
    const definition = definitions[unit];
    if (!definition) throw new Error(`Unknown enemy: ${unit}`);
    if (encounter.enemyEntry === 'farEdge') {
      const radius =
        UNIT_RADIUS * (definition.collisionScale ?? definition.scale ?? 1);
      return {
        unit,
        position: {
          x: encounter.width - radius,
          y:
            area.y +
            radius +
            (area.depth - radius * 2) *
              ((0.5 + (entryOffset + index) * 0.61803398875) % 1),
        },
      };
    }
    const position = findBattleDeploymentPosition(
      enemyArea,
      definition.arts.martial,
      occupied,
      opponents,
      'left',
    );
    if (!position) throw new Error(`No deployment position for enemy: ${unit}`);
    occupied.push(position);
    return { unit, position };
  });
}
