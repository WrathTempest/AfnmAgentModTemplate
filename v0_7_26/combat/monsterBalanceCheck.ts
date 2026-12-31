import { advancingFist } from '../data/techniques/fist/1/advancingFist';
import { beginRound, advanceRound, initCombat } from './combatActions';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import {
  battleLengthToTTK,
  difficultyToDamage,
  getExpectedBonusHp,
  getFlatHealth,
} from '../util/battleLengthToTTK';
import { getExpectedPlayerPower } from '../util/getExpectedPlayerPower';
import { getScaledStat, getExpectedPhysicalStat } from '../util/entityUtils';
import { getTechniqueSlots } from '../util/getTechniqueSlots';
import { realms, realmProgress } from '../types/realm';
import { expectedDefensePerSkin } from '../types/stat';
import type { EnemyEntity, PlayerEntity, Stance } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import type { CombatState, BreakthroughSliceState } from '../types/reduxState';
import type { Technique } from '../types/technique';
import { invalidateEntityHash } from '../util/combatEntityHash';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { getExpandedTemplate } from '../util/translation';

const FLAGS: Record<string, number> = {};
const EMPTY_BREAKTHROUGH: BreakthroughSliceState = { previous: {} };

export function setupCombatState(enemy: EnemyEntity): CombatState {
  const stance: string[] = [];
  for (let i = 0; i < getTechniqueSlots(enemy.realm); i++) {
    stance.push(advancingFist.name);
  }

  const playerEntity: PlayerEntity = {
    imageIndex: 0,
    realm: enemy.realm,
    realmProgress: enemy.realmProgress,
    qi: 0,
    hp: getFlatHealth(enemy.realm, enemy.realmProgress),
    sex: 'male',
    forename: '',
    surname: '',
    physicalStats: {
      eyes: 0,
      meridians: getExpectedPhysicalStat(enemy.realm),
      dantian: getExpectedPhysicalStat(enemy.realm),
      muscles: getExpectedPhysicalStat(enemy.realm),
      digestion: getExpectedPhysicalStat(enemy.realm),
      flesh: getExpectedPhysicalStat(enemy.realm),
    },
    socialStats: {
      battlesense: 0,
      craftskill: 0,
      age: 0,
      lifespan: 100,
      charisma: 0,
      artefactslots: 0,
      talismanslots: 0,
      condenseEfficiency: 0,
      pillsPerRound: 1,
      pillReplication: 0,
    },
    affinities: {
      weapon: 0,
      blood: 0,
      fist: (realms.indexOf(enemy.realm) - 1 + realmProgress.indexOf(enemy.realmProgress) / 3) * 20,
      celestial: 0,
      cloud: 0,
      blossom: 0,
      none: 0,
    },
    stances: [{ name: 'attack', techniques: stance }],
    reputation: {},
    knownTechniques: [{ name: advancingFist.name }],
    clothing: undefined,
    talismans: [],
    artefacts: [],
    cauldron: undefined,
    flame: undefined,
    mount: undefined,
    craftingLoadout: [],
    craftingTechniques: [],
    destiny: [],
    background: [],
  };

  const playerCombatEntity = createPlayerCombatEntity(playerEntity, EMPTY_BREAKTHROUGH);
  playerCombatEntity.stats.power = getExpectedPlayerPower(enemy.realm, enemy.realmProgress);
  playerCombatEntity.stats.maxhp =
    getFlatHealth(enemy.realm, enemy.realmProgress) *
    getExpectedBonusHp(enemy.realm, enemy.realmProgress);
  playerCombatEntity.stats.hp = playerCombatEntity.stats.maxhp;
  playerCombatEntity.stats.defense = getScaledStat(
    enemy.realm,
    enemy.realmProgress,
    expectedDefensePerSkin,
  );
  invalidateEntityHash(playerCombatEntity);

  const testTechnique: Technique = {
    name: 'Test Attack',
    icon: 'none',
    type: 'none',
    effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
  };
  const pureDamageSlot: Stance = {
    name: 'attack',
    techniques: Array.from({ length: getTechniqueSlots(enemy.realm) }, () => testTechnique),
  };
  playerCombatEntity.stance = pureDamageSlot;
  playerCombatEntity.stances = [pureDamageSlot];

  const enemyCombatState = createEnemyCombatEntity(enemy, FLAGS);

  return {
    player: playerEntity,
    playerState: playerCombatEntity,
    breakthrough: EMPTY_BREAKTHROUGH,
    enemies: [enemy],
    enemyState: enemyCombatState,
    background: '',
    screenEffect: 'rain',
  };
}

/**
 * Best-effort peek at the technique about to execute. Returns undefined for steps
 * that don't represent a technique invocation (e.g. round-end markers).
 */
function peekUpcomingTechnique(state: CurrentCombatState): string | undefined {
  const queue = state.roundState?.roundQueue;
  if (!queue || queue.length === 0) return undefined;
  const next = queue[0];
  if (next.kind === 'player') {
    return state.roundState?.player.techniques[0]?.name;
  }
  if (next.kind === 'enemy') {
    return state.roundState?.enemy.techniques[0]?.name;
  }
  return undefined;
}

/**
 * Stress-test ramp. Rounds 1-10 run at baseline so the early-fight balance number
 * stays comparable to the original test. After that, the multiplier compounds per
 * round on the prior round's value at an escalating rate:
 *   rounds 11-20: x 1.1 each round
 *   rounds 21-30: x 1.2 each round
 *   rounds 31-40: x 1.3 each round
 *   rounds 41-50: x 1.4 each round
 * Reference points: r20 ~ 2.6x, r30 ~ 16x, r40 ~ 222x, r50 ~ 6400x baseline. Nothing
 * short of true invulnerability survives the back half of the ramp.
 */
const BAND_20_CAP = Math.pow(1.1, 10);
const BAND_30_CAP = BAND_20_CAP * Math.pow(1.2, 10);
const BAND_40_CAP = BAND_30_CAP * Math.pow(1.3, 10);

function stressMultiplier(round: number): number {
  if (round <= 10) return 1.0;
  if (round <= 20) return Math.pow(1.1, round - 10);
  if (round <= 30) return BAND_20_CAP * Math.pow(1.2, round - 20);
  if (round <= 40) return BAND_30_CAP * Math.pow(1.3, round - 30);
  return BAND_40_CAP * Math.pow(1.4, round - 40);
}

const MAX_ROUNDS = 50;

function* executeRound(
  combatState: CurrentCombatState,
  roundNumber: number,
  errors: TechniqueError[],
  seenFailureKeys: Set<string>,
  basePlayerPower: number,
): Generator<void, { playerDam: number; combatState: CurrentCombatState; aborted: boolean }> {
  try {
    combatState = beginRound(combatState);
  } catch (err) {
    errors.push({
      round: roundNumber,
      technique: '<beginRound>',
      message: err instanceof Error ? err.message : String(err),
    });
    return { playerDam: 0, combatState, aborted: true };
  }

  // Apply the stress ramp by scaling the test attacker's `power` stat for this round.
  // We modify the post-beginRound state directly (combat code reads stats.power live
  // during damage calculation), so the scaling actually flows through every damage,
  // heal, and barrier formula rather than just inflating a tally after the fact.
  const mult = stressMultiplier(roundNumber);
  if (mult !== 1.0 && combatState.playerState) {
    mutateCombatEntity(combatState.playerState, (entity) => {
      entity.stats.power = basePlayerPower * mult;
    });
  }

  const initialPlayerHp = combatState.playerState!.stats.hp;
  let steps = 0;
  while (combatState.roundState?.roundQueue?.length) {
    if (++steps % 16 === 0) yield;
    const upcoming = peekUpcomingTechnique(combatState);
    const logLenBefore = combatState.combatLog?.length ?? 0;
    try {
      combatState = advanceRound(combatState);
    } catch (err) {
      errors.push({
        round: roundNumber,
        technique: upcoming ?? '<unknown step>',
        message: err instanceof Error ? err.message : String(err),
      });
      return { playerDam: 0, combatState, aborted: true };
    }

    // Surface any technique that the combat engine flagged as failed during the step
    // we just executed. Failure markers are normal control flow (insufficient resource,
    // wrong stance position, type-disabled, etc.), not exceptions, so they wouldn't be
    // caught by the try/catch above. De-dupe across rounds so a stance that always lacks
    // the same resource only reports once.
    const newLog = (combatState.combatLog ?? []).slice(logLenBefore);
    for (const entry of newLog) {
      if (!entry.meta?.failed) continue;
      const techniqueName = entry.meta.techniqueName ?? upcoming ?? '<unknown>';
      // entry.message is a Translatable (string-or-object). Expand to its English
      // template here so the rest of the pipeline only ever handles plain strings;
      // the regex strip and the `seenFailureKeys` dedup both assume `string`.
      const expandedMessage = getExpandedTemplate(entry.message);
      const reason = entry.meta.failedResource ?? (expandedMessage || 'unknown reason');
      const key = `${techniqueName}::${reason}`;
      if (seenFailureKeys.has(key)) continue;
      seenFailureKeys.add(key);
      errors.push({
        round: roundNumber,
        technique: techniqueName,
        message: stripFailedPrefix(expandedMessage) || reason,
      });
    }
  }
  const finalPlayerHp = combatState.playerState!.stats.hp;
  const resetState = { ...combatState };
  resetState.playerState = { ...combatState.playerState! };
  resetState.playerState.stats = { ...combatState.playerState!.stats };
  resetState.playerState.stats.hp = combatState.playerState!.stats.maxhp;
  invalidateEntityHash(resetState.playerState);
  return {
    playerDam: initialPlayerHp - finalPlayerHp,
    combatState: resetState,
    aborted: false,
  };
}

function stripFailedPrefix(message: string | undefined): string {
  if (!message) return '';
  return message.startsWith('Failed:') ? message.slice('Failed:'.length).trim() : message;
}

export interface TechniqueError {
  round: number;
  technique: string;
  message: string;
}

export interface BalanceResult {
  /** Identifier of the source-level export this result came from (monster const or character const). */
  sourceExport: string;
  name: string;
  realm: string;
  realmProgress: string;
  expectedTtk: number;
  ttk: number;
  survivedRoundLimit?: boolean;
  expectedDamage: number;
  damage: number;
  expectedDpr: number;
  dpr: number;
  validationErrors: string[];
  techniqueErrors: TechniqueError[];
}

/**
 * `maxRounds` caps how long a fight is allowed to run. Callers that only need to
 * know a fighter outlasted some bound (the tournament normalizer, which rejects
 * anything past twice its survival target) can stop there instead of paying for
 * rounds whose only effect is to make an already-failing number larger.
 */
export function* monsterBalanceSteps(
  enemy: EnemyEntity,
  sourceExport: string,
  maxRounds: number = MAX_ROUNDS,
): Generator<void, BalanceResult> {
  const validationErrors: string[] = [];

  for (const stance of enemy.stanceRotation || []) {
    switch (stance.kind) {
      case 'single':
        if (!enemy.stances.find((e) => e.name === stance.stance)) {
          validationErrors.push(`${enemy.name} does not have a stance named ${stance.stance}`);
        }
        break;
      case 'random':
        for (const s of stance.stances) {
          if (!enemy.stances.find((e) => e.name === s)) {
            validationErrors.push(`${enemy.name} does not have a stance named ${s}`);
          }
        }
        break;
    }
  }
  for (const stance of enemy.rotationOverrides || []) {
    if (stance.kind === 'single' && !enemy.stances.find((e) => e.name === stance.stance)) {
      validationErrors.push(`${enemy.name} does not have a stance named ${stance.stance}`);
    }
  }

  const techniqueErrors: TechniqueError[] = [];
  const seenFailureKeys = new Set<string>();
  let combatState = initCombat(setupCombatState(enemy), {}, []);
  // Snapshot the baseline player power before round 1 so the stress ramp scales
  // from a stable reference rather than compounding off whatever the last round set.
  const basePlayerPower = combatState.playerState?.stats.power ?? 0;
  let totalPlayerDam = 0;
  let i = 0;
  for (; i < maxRounds; i++) {
    yield;
    const result = yield* executeRound(
      combatState,
      i + 1,
      techniqueErrors,
      seenFailureKeys,
      basePlayerPower,
    );
    combatState = result.combatState;
    totalPlayerDam += result.playerDam;
    if (result.aborted) break;
    if ((combatState.enemyState?.stats.hp ?? 0) <= 0) break;
  }

  const expectedTTK = battleLengthToTTK(enemy.battleLength || 'medium');
  const expectedDamage = difficultyToDamage(enemy.difficulty || 'medium');
  const actualDamage = totalPlayerDam / combatState.playerState!.stats.maxhp;
  const actualRounds = Math.min(i + 1, maxRounds);

  return {
    sourceExport,
    name: enemy.name,
    realm: enemy.realm,
    realmProgress: enemy.realmProgress,
    expectedTtk: expectedTTK,
    ttk: actualRounds,
    ...(i === maxRounds && { survivedRoundLimit: true }),
    expectedDamage: Math.floor(expectedDamage * 100),
    damage: Math.floor(actualDamage * 100),
    expectedDpr: Math.floor((expectedDamage / expectedTTK) * 100),
    dpr: Math.floor((actualDamage / actualRounds) * 100),
    validationErrors,
    techniqueErrors,
  };
}
