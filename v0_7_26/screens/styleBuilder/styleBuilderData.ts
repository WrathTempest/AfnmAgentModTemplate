import { items } from '../../data/items/items';
import { validGuidanceItem } from '../../data/guidance/guidanceLibrary';
import type { StyleRequest } from '../../data/styleBuilder/styleRequests';
import type { SectDisciple } from '../../types/sect';
import type { PlayerEntity, StoredStyle } from '../../types/entity';
import type { GuidanceBuild } from '../../../firebase/functions/src/guidanceBuildModel';
import type { BreakthroughState } from '../../types/breakthrough';
import { inlineImagesToEntityImage } from '../../util/inlineEntityImage';
import { buildProgenitor } from './progenitorBalance';
import type { CombatState } from '../../types/reduxState';
import { makeGuidanceFighter, makeGuidanceBreakthrough } from '../discipleGuidance/guidanceData';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { mortalCondensationArt } from '../../data/items/condensationArt/mortalCondensation';
import { validGuidanceBuild } from '../../../firebase/functions/src/guidanceBuildModel';
import { realms, type Realm } from '../../types/realm';
import { maxRealmAffinity } from '../../util/maxRealmAffinity';
import type { PuppetType } from '../../types/trainingGround';
import { puppetTypes } from '../trainingGround/puppetData';
import { beastPuppetTypes } from '../trainingGround/beastPuppetData';
import trainingBackground from '../../assets/screens/trainingGround/bg.png';

export const getBuilderPuppets = (realm: Realm): PuppetType[] => [
  ...puppetTypes,
  ...beastPuppetTypes.filter((puppet) => puppet.baseRealm === realm),
];

export type BuilderProfile = NonNullable<SectDisciple['guidance']>;

export function restoreStyleDraft(
  drafts: Record<string, StoredStyle>,
  request: StyleRequest,
): StoredStyle | undefined {
  const draft =
    drafts[request.technique] ?? request.historicalNames?.map((name) => drafts[name]).find(Boolean);
  if (!draft) return undefined;

  const historicalNames = new Set(request.historicalNames ?? []);
  return {
    ...draft,
    id: historicalNames.has(draft.id) ? request.technique : draft.id,
    stances: draft.stances.map((stance) => ({
      ...stance,
      techniques: stance.techniques.map((name) =>
        historicalNames.has(name) ? request.technique : name,
      ),
    })),
  };
}

export function makeBuilderFighter(disciple: SectDisciple, profile: BuilderProfile) {
  const player = makeGuidanceFighter(disciple, profile);
  const previousRealm = realms[Math.max(0, realms.indexOf(disciple.realm) - 1)];
  const spiritRoot = maxRealmAffinity[previousRealm];
  player.affinities = {
    blood: spiritRoot,
    blossom: spiritRoot,
    fist: spiritRoot,
    cloud: spiritRoot,
    weapon: spiritRoot,
    celestial: spiritRoot,
    none: 0,
  };
  if (realms.indexOf(disciple.realm) >= realms.indexOf('coreFormation')) player.qiDroplets = 99;
  return player;
}

export function createBuilderDisciple(request: StyleRequest): SectDisciple {
  return {
    memberType: 'generated',
    id: `style-builder-${request.school}-${request.realm}`,
    forename: 'Style',
    surname: 'Builder',
    sex: 'female',
    visualId: 'femaleI',
    rank: 'outerDisciple',
    realm: request.realm,
    realmProgress: 'Late',
    ageMonths: 240,
    aptitude: 0.5,
    coreCompressions: 0,
    monthsAtProgress: 0,
    monthsRequiredForProgress: 12,
    school: request.school,
    inductedAt: { year: 1, month: 1, day: 1 },
    rankedAt: { year: 1, month: 1, day: 1 },
  };
}

function initialBuilderStances(request: StyleRequest): StoredStyle['stances'] {
  const echo = request.echo;
  if (echo?.playerStyleStances) return structuredClone(echo.playerStyleStances);
  if (echo) {
    return echo.stances.map((stance) => {
      const opener = echo.rotationOverrides.findIndex((rule) => rule.stance === stance.name);
      const rotation = echo.stanceRotation.findIndex(
        (rule) => rule.kind === 'single' && rule.stance === stance.name,
      );
      return {
        name: stance.name,
        techniques: stance.techniques.map((technique) => technique.name),
        stanceRule:
          opener >= 0
            ? { kind: 'opener', position: opener }
            : rotation >= 0
              ? { kind: 'rotation', position: rotation }
              : undefined,
      };
    });
  }
  const techniques = Array<string>(request.slots).fill('');
  const featured = request.techniques.find((entry) => entry.name === request.technique);
  techniques[featured?.stanceRestriction === 'finisher' ? request.slots - 1 : 0] =
    request.technique;
  return [{ name: 'Rotation', techniques, stanceRule: { kind: 'rotation', position: 0 } }];
}

export function createBuilderProfile(request: StyleRequest): BuilderProfile {
  return {
    realm: request.realm,
    requests: 1,
    knownTechniques: request.techniques.map(({ name }) => ({ name })),
    equipment: { talismans: [], artefacts: [] },
    ...(request.echo
      ? {
          equipmentSlots: {
            talismans: Math.max(2, request.echo.talismans?.length ?? 0),
            artefacts: 0,
          },
          equipmentPool: items
            .filter(
              (item) =>
                (item.kind === 'clothing' || item.kind === 'talisman') &&
                validGuidanceItem(request.realm, item),
            )
            .map(({ name }) => ({ name })),
        }
      : {}),
    condensationArt:
      realms.indexOf(request.realm) >= realms.indexOf('coreFormation')
        ? { name: mortalCondensationArt.name }
        : undefined,
    style: {
      id: request.technique,
      name: request.echo?.name ?? request.technique,
      stances: initialBuilderStances(request),
    },
  };
}

export function isBuilderStyleValid(request: StyleRequest, style: StoredStyle): boolean {
  const build = {
    realm: request.realm,
    school: request.school,
    style,
    knownTechniques: request.techniques.map(({ name }) => ({ name })),
  };
  if (
    !validGuidanceBuild(build, {
      techniques: request.techniques.map((entry) => entry.name),
      equipment: {},
    })
  )
    return false;
  if (
    !request.echo &&
    !build.style.stances.some((stance) => stance.techniques.includes(request.technique))
  )
    return false;

  return build.style.stances.every((stance) => {
    if (!stance.techniques.length || stance.techniques.length > request.slots) return false;
    const lastTechnique = stance.techniques.reduce(
      (last, name, index) => (name ? index : last),
      -1,
    );
    const counts = new Map<string, number>();
    return stance.techniques.every((name, index) => {
      if (!name) return true;
      const technique = request.techniques.find((entry) => entry.name === name);
      if (!technique) return false;
      const count = (counts.get(name) ?? 0) + 1;
      counts.set(name, count);
      return (
        (!technique.maxInstances || count <= technique.maxInstances) &&
        (technique.stanceRestriction !== 'opener' || index === 0) &&
        (technique.stanceRestriction !== 'finisher' || index === lastTechnique)
      );
    });
  });
}

export function createBuilderCombat(
  request: StyleRequest,
  profile: BuilderProfile,
  puppet: PuppetType,
  balance?: GuidanceBuild['balance'],
  challenger?: {
    player: PlayerEntity;
    breakthrough: BreakthroughState;
    flags: Record<string, number>;
  },
) {
  const flags = challenger?.flags ?? { realm: realms.indexOf(request.realm) };
  const echo =
    request.echo &&
    buildProgenitor(request.echo, {
      realm: request.realm,
      school: request.school,
      style: profile.style,
      knownTechniques: profile.knownTechniques,
      equipment: profile.equipment,
      balance,
    });
  const disciple = createBuilderDisciple(request);
  const player = challenger?.player ?? makeBuilderFighter(disciple, profile);
  const breakthrough = challenger?.breakthrough ?? makeGuidanceBreakthrough(disciple, profile);
  const enemy =
    echo && challenger ? echo : { ...puppet.createPuppet(1, request.realm, 'Late'), drops: [] };
  const playingEcho = echo && !challenger;
  if (playingEcho) {
    player.artefacts = [];
    player.mount = undefined;
    player.socialStats.artefactslots = 0;
    player.forename = echo.name;
    player.surname = '';
    player.customImages = inlineImagesToEntityImage(echo);
    player.qiDroplets = echo.qiDroplets;
  }
  const playerState = playingEcho
    ? createEnemyCombatEntity(echo, flags)
    : createPlayerCombatEntity(player, breakthrough, flags);
  playerState.entityType = 'Player';
  if (!echo && realms.indexOf(request.realm) >= realms.indexOf('coreFormation'))
    playerState.maxqiDroplets = 99;
  return {
    player,
    breakthrough,
    playerState,
    enemies: [enemy],
    enemyState: createEnemyCombatEntity(enemy, flags),
    trainingMode: true,
    background: trainingBackground,
    screenEffect: 'dust',
  } satisfies CombatState;
}
