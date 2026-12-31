// Headless enemy-vs-enemy combat simulation. Fighter A is dropped into the player slot
// (with a throwaway PlayerEntity) and fighter B into the enemy slot; both are driven by
// the normal enemy AI (updateEnemyStance) and the real combat engine, so a tournament
// side match resolves exactly as it would if fought. Extracted from the proven
// enemy-vs-enemy pattern in DebugComponent so the tournament and debug tools share it.
import type { CombatEntity, EnemyEntity, PlayerEntity } from '../types/entity';
import type { CombatState } from '../types/reduxState';
import type { Buff } from '../types/buff';
import { beginRound, advanceRoundBurst, initCombat } from './combatActions';
import { updateEnemyStance } from './enemyBehaviour';
import { dropRenderOutput } from './dropRenderOutput';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';

/** Safety cap so a stalemate can never loop forever. */
const MAX_ROUNDS = 25;

export interface EnemyMatchResult {
  /** Which fighter won: 'a' (first argument) or 'b' (second). */
  winner: 'a' | 'b';
  /** Fighter A's remaining and maximum HP at the end of the fight. */
  hpA: number;
  maxHpA: number;
  /** Fighter B's remaining and maximum HP at the end of the fight. */
  hpB: number;
  maxHpB: number;
}

/** A minimal PlayerEntity so the combat state is well-formed; only the realm matters. */
const makeDummyPlayer = (fighter: EnemyEntity): PlayerEntity => ({
  imageIndex: 0,
  realm: fighter.realm,
  realmProgress: fighter.realmProgress,
  qi: 0,
  hp: 10000,
  sex: 'male',
  forename: fighter.name,
  surname: '',
  physicalStats: { eyes: 0, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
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
  affinities: { weapon: 0, blood: 0, fist: 0, celestial: 0, cloud: 0, blossom: 0, none: 0 },
  stances: [],
  reputation: {},
  knownTechniques: [],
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
});

/**
 * Simulates a full fight between two fighters and returns the winner and both fighters'
 * final HP. Optional `startHpA`/`startHpB` seed each fighter's starting HP (clamped to
 * their max) so a tournament combatant can carry damage forward between rounds; omit to
 * start at full health. Optional `buffsA`/`buffsB` add persistent buffs to each fighter
 * (e.g. accumulated tournament boosts).
 */
export function simulateEnemyMatch(
  fighterA: EnemyEntity,
  fighterB: EnemyEntity,
  gameFlags: Record<string, number>,
  startHpA?: number,
  startHpB?: number,
  buffsA?: Buff[],
  buffsB?: Buff[],
): EnemyMatchResult {
  // The combat engine gives the "player" slot an initiative edge (it wins priority
  // ties), so whichever fighter occupies that slot wins ~75% of even matchups. Randomly
  // pick which fighter takes it so neither side of the bracket is systematically favoured.
  const swap = Math.random() < 0.5;
  const playerFighter = swap ? fighterB : fighterA;
  const enemyFighter = swap ? fighterA : fighterB;
  const playerStart = swap ? startHpB : startHpA;
  const enemyStart = swap ? startHpA : startHpB;
  const playerBuffs = swap ? buffsB : buffsA;
  const enemyBuffs = swap ? buffsA : buffsB;

  const playerCombatEntity: CombatEntity = createEnemyCombatEntity(playerFighter, gameFlags);
  const enemyCombatEntity: CombatEntity = createEnemyCombatEntity(enemyFighter, gameFlags);

  // Carried tournament boosts ride along as persistent buffs, added before init so the
  // engine processes them like any other pre-combat buff.
  if (playerBuffs?.length) playerCombatEntity.buffs.push(...playerBuffs);
  if (enemyBuffs?.length) enemyCombatEntity.buffs.push(...enemyBuffs);

  const base: CombatState = {
    player: makeDummyPlayer(playerFighter),
    playerState: playerCombatEntity,
    // Combat setup calculates qi rewards even for this throwaway player.
    breakthrough: { previous: {} },
    enemies: [enemyFighter],
    enemyState: enemyCombatEntity,
    background: '',
    screenEffect: 'rain',
  };

  // Entity creation uses the real flags (image/stat resolution), but combat init runs
  // with empty flags so player-only flag hooks never fire for an enemy in the player
  // slot -- matching the proven enemy-vs-enemy debug path.
  let combatState = initCombat(base, {}, []);
  // Nothing renders this fight, so the log, floating messages and animation cues
  // spawn setup produced are dead weight from here on.
  dropRenderOutput(combatState);

  // Seed carried HP after init so it survives the engine's clone/setup.
  if (playerStart != null && combatState.playerState) {
    combatState.playerState.stats.hp = Math.min(
      Math.max(1, playerStart),
      combatState.playerState.stats.maxhp,
    );
  }
  if (enemyStart != null && combatState.enemyState) {
    combatState.enemyState.stats.hp = Math.min(
      Math.max(1, enemyStart),
      combatState.enemyState.stats.maxhp,
    );
  }

  // Whether the fighter in the player slot won.
  let playerSlotWon = false;
  for (let round = 0; round < MAX_ROUNDS; round++) {
    updateEnemyStance(
      playerFighter,
      combatState.playerState!,
      combatState.enemyState!,
      combatState,
    );
    updateEnemyStance(enemyFighter, combatState.enemyState!, combatState.playerState!, combatState);

    combatState = beginRound(combatState);
    combatState = advanceRoundBurst(combatState);
    // Drop the round's render output before the next round's clone copies it: a
    // fight that runs the full 25 rounds otherwise accumulates thousands of log
    // entries and messages that no screen is ever going to consume.
    dropRenderOutput(combatState);

    const pHp = combatState.playerState?.stats.hp ?? 0;
    const eHp = combatState.enemyState?.stats.hp ?? 0;
    if (pHp <= 0 || eHp <= 0) {
      // On a double-KO the higher remaining HP wins.
      playerSlotWon = pHp >= eHp;
      break;
    }
    if (round === MAX_ROUNDS - 1) {
      // Timeout: decide on the higher remaining HP fraction.
      const pFrac = pHp / (combatState.playerState?.stats.maxhp ?? 1);
      const eFrac = eHp / (combatState.enemyState?.stats.maxhp ?? 1);
      playerSlotWon = pFrac >= eFrac;
    }
  }

  const pHp = Math.max(0, combatState.playerState?.stats.hp ?? 0);
  const pMax = combatState.playerState?.stats.maxhp ?? 1;
  const eHp = Math.max(0, combatState.enemyState?.stats.hp ?? 0);
  const eMax = combatState.enemyState?.stats.maxhp ?? 1;

  // Map the slot results back to fighter A / fighter B.
  const aInPlayerSlot = !swap;
  return {
    winner: playerSlotWon === aInPlayerSlot ? 'a' : 'b',
    hpA: aInPlayerSlot ? pHp : eHp,
    maxHpA: aInPlayerSlot ? pMax : eMax,
    hpB: aInPlayerSlot ? eHp : pHp,
    maxHpB: aInPlayerSlot ? eMax : pMax,
  };
}
