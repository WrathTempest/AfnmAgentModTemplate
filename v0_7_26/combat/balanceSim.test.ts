import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { vitalPlateIII } from '../data/items/clothing/vitalPlate';
import { attemptPhaseTransition } from './effects/phaseTransition';
/**
 * Balance simulation harness: pits real challenge-board player builds (given
 * PLAYER-rule stats, so results reflect the player experience rather than the
 * character-enemy bridge) against authored monsters of the same realm, under
 * the CURRENT combat rules and under the REWORK rules from
 * design/combat-rebalance-plan.md (equal pools + threatScale 2 + sustainScale,
 * bridge hacks removed).
 *
 * Heavy and gated: run with
 *   BALANCE_SIM=1 npx vitest run src/combat/balanceSim.test.ts --disable-console-intercept --reporter=verbose
 *
 * The build under test sits in the enemyState slot (pill auto-use and the
 * player stance-selection algorithm only run for that slot); the monster sits
 * in the playerState slot and gets its stance rotation advanced manually each
 * round, mirroring the debug fairness simulator.
 */
import { describe, expect, it } from 'vitest';

import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { initCombat, beginRound, advanceRoundBurst } from './combatActions';
import { updateEnemyStance } from './enemyBehaviour';
import { initialiseEnemyCombatEquipment } from '../util/initialiseEnemyCombatEquipment';
import { invalidateEntityHash } from '../util/combatEntityHash';
import { CombatState } from '../types/reduxState';
import { CurrentCombatState } from '../types/combat';
import { CombatEntity, EnemyEntity, PlayerEntity } from '../types/entity';
import { Realm, RealmProgress, realms } from '../types/realm';
import { baseStatNumber, expectedHpPerFlesh, expectedPowerPerMuscle } from '../types/stat';
import { getPlayerRealmScaling } from '../util/getPlayerRealmScaling';
import { getExpectedPlayerPower, artefactPowerMult } from '../util/getExpectedPlayerPower';
import {
  battleLengthToTTK,
  difficultyToDamage,
  getVitalityMultiplier,
} from '../util/battleLengthToTTK';
import { getTechniqueSlots } from '../util/getTechniqueSlots';
import { getFullItem } from '../util/getFullItem';
import {
  ArtefactEnchantment,
  ArtefactItem,
  ClothingEnchantment,
  ClothingItem,
  MountItem,
  TalismanEnchantment,
  TalismanItem,
} from '../types/item';
import { CombatStatistic } from '../types/stat';

import { BAKED_ROSTER } from '../screens/challengeBoard/roster';
import {
  buildSubmissionToEnemyEntity,
  createChallengerCombatEntity,
} from '../screens/challengeBoard/sectSparringDisciple';
import { ServerRosterEntry } from '../data/patreon/patreonSupporters';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';

import { yaoyu } from '../data/monsters/meridianOpening/yaoyu';
import { fuyun } from '../data/monsters/meridianOpening/fuyun';
import { shanwonui } from '../data/monsters/meridianOpening/shanwonui';
import { xingKuilei } from '../data/monsters/meridianOpening/xingKuilei';
import { bifangManifestation } from '../data/monsters/meridianOpening/bifangManifestation';
import { degui } from '../data/monsters/qiCondensation/degui';
import { siwangZhiling } from '../data/monsters/qiCondensation/siwangZhiling';
import { geziKite } from '../data/monsters/qiCondensation/geziKite';
import { shougezhe } from '../data/monsters/qiCondensation/shougezhe';
import { empoweredGuimancer } from '../data/monsters/qiCondensation/empoweredGuimancer';
import { qiciNierou } from '../data/monsters/pillarCreation/qiciNierou';
import { marrowfeatherVulture } from '../data/monsters/pillarCreation/marrowfeatherVulture';
import { twistedGorashi } from '../data/monsters/pillarCreation/twistedGorashi';
import { daluHuoxin } from '../data/monsters/pillarCreation/daluHuoxin';
import { liJiao } from '../data/monsters/pillarCreation/liJiao';
import { yumao } from '../data/monsters/pillarCreation/yumao';
import { voidLeviathan } from '../data/monsters/lifeFlourishing/voidLeviathan';
import { colossusTianshan } from '../data/monsters/lifeFlourishing/colossusTianshan';
import { tempestYumao } from '../data/monsters/lifeFlourishing/tempestYumao';
import { xuBai } from '../data/monsters/lifeFlourishing/xuBai';
import { stoneBee } from '../data/monsters/coreFormation/stoneBee';
import { zhiyan } from '../data/monsters/coreFormation/zhiyan';
import { sealedAzuriteBulwark } from '../data/monsters/coreFormation/sealedAzuriteBulwark';
import { goldfistDestroyer } from '../data/monsters/coreFormation/goldfistDestroyer';
import { blazingBifangManifestation } from '../data/monsters/coreFormation/blazingBifangManifestation';

const MONSTERS: Record<string, EnemyEntity[]> = {
  meridianOpening: [yaoyu, fuyun, shanwonui, xingKuilei, bifangManifestation],
  qiCondensation: [degui, siwangZhiling, geziKite, shougezhe, empoweredGuimancer],
  coreFormation: [
    stoneBee,
    zhiyan,
    sealedAzuriteBulwark,
    goldfistDestroyer,
    blazingBifangManifestation,
  ],
  pillarCreation: [qiciNierou, marrowfeatherVulture, twistedGorashi, daluHuoxin, liJiao, yumao],
  lifeFlourishing: [voidLeviathan, colossusTianshan, tempestYumao, xuBai],
};

const MAX_ROUNDS = 60;
const SUSTAIN_ANCHOR = 2.34;
const THREAT_SCALE = 2;

type Ruleset = 'current' | 'rework';

const expectedStat = (realm: Realm): number => {
  const idx = realms.indexOf(realm);
  return baseStatNumber + (idx - 1) * 0.75 + (idx > realms.indexOf('pillarCreation') ? 8 : 0);
};

const realmBonus = (realm: Realm): number => 1 + realms.indexOf(realm) * 0.075;

/** Pool curve: a medium/medium enemy's HP budget = P * 4 * B * S. */
const poolSize = (realm: Realm, progress: RealmProgress): number =>
  getExpectedPlayerPower(realm, progress) * 4 * realmBonus(realm) * getTechniqueSlots(realm);

const sustainScale = (realm: Realm): number =>
  (4 * realmBonus(realm) * getTechniqueSlots(realm)) / SUSTAIN_ANCHOR;

/**
 * Sums gear combatStats contributions for the given stats, mirroring the
 * summation loop in createEnemyCombatEntity so a stat overwrite can re-add
 * what construction already baked in.
 */
const gearBonuses = (
  def: EnemyEntity,
  stats: CombatStatistic[],
): Partial<Record<CombatStatistic, number>> => {
  const result: Partial<Record<CombatStatistic, number>> = {};
  const add = (stat: CombatStatistic, value: number | undefined) => {
    if (value) result[stat] = (result[stat] ?? 0) + value;
  };

  const clothing = def.clothing ? (getFullItem(def.clothing) as ClothingItem) : undefined;
  const artefacts = (def.artefacts ?? [])
    .filter((e) => e)
    .map((e) => getFullItem(e!) as ArtefactItem)
    .filter((e) => e.kind === 'artefact');
  const talismans = (def.talismans ?? [])
    .filter((e) => e)
    .map((e) => getFullItem(e!) as TalismanItem)
    .filter((e) => e.kind === 'talisman');
  const mount = def.mount ? (getFullItem(def.mount) as MountItem) : undefined;

  for (const stat of stats) {
    if (clothing && clothing.kind === 'clothing') {
      add(stat, clothing.stats?.[stat]);
      const ench = clothing.enchantment as ClothingEnchantment | undefined;
      add(stat, ench?.combatStats?.[stat]);
    }
    for (const artefact of artefacts) {
      add(stat, artefact.combatStats?.[stat]);
      const ench = artefact.enchantment as ArtefactEnchantment | undefined;
      add(stat, ench?.combatStats?.[stat]);
    }
    for (const talisman of talismans) {
      add(stat, talisman.combatStats?.[stat]);
      const ench = talisman.enchantment as TalismanEnchantment | undefined;
      add(stat, ench?.combatStats?.[stat]);
    }
    if (mount && mount.kind === 'mount') {
      add(stat, mount.combatStats?.[stat]);
    }
  }
  return result;
};

/**
 * Recursively multiplies restoration amounts (heal / barrier / temp HP):
 * power-scaled amounts by powerMult (the sustainScale), flat stat-less
 * literal amounts by flatMult (emulating the Phase C pool re-anchor of
 * flat-anchored pills/talismans). eqn- and other-stat-scaled amounts are left
 * alone (they re-anchor automatically).
 */
const scaleRestorationAmounts = (
  node: unknown,
  powerMult: number,
  flatMult: number,
  seen: Set<object>,
): void => {
  if (!node || typeof node !== 'object') return;
  if (seen.has(node)) return;
  seen.add(node);
  if (Array.isArray(node)) {
    for (const item of node) scaleRestorationAmounts(item, powerMult, flatMult, seen);
    return;
  }
  const rec = node as Record<string, unknown>;
  if (
    (rec.kind === 'heal' || rec.kind === 'barrier' || rec.kind === 'giveTemporaryHealth') &&
    rec.amount &&
    typeof rec.amount === 'object'
  ) {
    const amount = rec.amount as { value?: unknown; stat?: unknown; eqn?: unknown };
    if (typeof amount.value === 'number') {
      if (amount.stat === 'power' || amount.stat === 'artefactpower') {
        amount.value *= powerMult;
      } else if (amount.stat === undefined && amount.eqn === undefined) {
        amount.value *= flatMult;
      }
    }
  }
  for (const value of Object.values(rec)) {
    scaleRestorationAmounts(value, powerMult, flatMult, seen);
  }
};

/** Current player pools are already on the common scale; the experiment only changes their size. */
const reworkPlayerPools = (ce: CombatEntity, realm: Realm, em: number): void => {
  ce.stats.maxhp = Math.floor(ce.stats.maxhp * em);
  ce.stats.hp = ce.stats.maxhp;
  ce.stats.maxbarrier = Math.floor(ce.stats.maxbarrier * em);
  // Replace the current power-to-healing conversion with the experimental one.
  ce.vitalityMultiplier = sustainScale(realm);
  invalidateEntityHash(ce);
};

/**
 * Overwrites the three enemy-scale stats a challenge-board seal entity carries
 * with PLAYER-rule values derived from the submission's REAL stat
 * ratios. Physical health is converted before adding already-scaled gear,
 * and player power retains its static defensive conversion. Everything else
 * (barrier, crit, resistance, affinities, destinies, condensation art, pillar
 * buffs, equipment buffs, battlesense, figment party) is already
 * player-faithful in createChallengerCombatEntity.
 */
const patchSealPlayerRuleStats = (
  ce: CombatEntity,
  entry: ServerRosterEntry,
  def: EnemyEntity,
): void => {
  const realm = entry.realm as Realm;
  const progress = entry.realmProgress as RealmProgress;
  const scaling = getPlayerRealmScaling(realm, progress);
  const stat = expectedStat(realm);
  const ratios = entry.physicalStatRelativeRatios;
  const fallback = 1 / 6;
  const flesh = (ratios?.flesh ?? fallback) * 6 * stat;
  const muscles = (ratios?.muscles ?? fallback) * 6 * stat;
  const meridians = (ratios?.meridians ?? fallback) * 6 * stat;
  const gear = gearBonuses(def, ['maxhp', 'power', 'artefactpower']);

  const vitalityMultiplier = getVitalityMultiplier(realm, progress);
  ce.vitalityMultiplier = vitalityMultiplier;
  ce.stats.maxhp =
    Math.floor(flesh * expectedHpPerFlesh * scaling * vitalityMultiplier) + (gear.maxhp ?? 0);
  ce.stats.power = Math.floor(muscles * expectedPowerPerMuscle * scaling) + (gear.power ?? 0);
  ce.stats.artefactpower =
    Math.floor(meridians * expectedPowerPerMuscle * scaling) + (gear.artefactpower ?? 0);
  invalidateEntityHash(ce);
  ce.stats.hp = getVariablesFromEntity(ce).get('maxhp') ?? ce.stats.maxhp;
};

/** Applies the rework enemy stat derivation (direct-form power, hacks off). */
const reworkEnemyStats = (ce: CombatEntity, def: EnemyEntity, em: number): void => {
  const realm = def.realm;
  const slots = getTechniqueSlots(realm);
  const ttk = battleLengthToTTK(def.battleLength);
  const dtd = difficultyToDamage(def.difficulty);
  const power = (em * poolSize(realm, def.realmProgress) * dtd * THREAT_SCALE) / (ttk * slots - 1);

  ce.stats.hp = Math.floor(ce.stats.hp * em);
  ce.stats.maxhp = Math.floor(ce.stats.maxhp * em);
  ce.stats.maxbarrier = Math.floor(ce.stats.maxbarrier * em);
  ce.stats.power = power;
  ce.stats.artefactpower = power / artefactPowerMult[realm];
  invalidateEntityHash(ce);
};

const stubPlayer = (realm: Realm, progress: RealmProgress, name: string): PlayerEntity => ({
  imageIndex: 0,
  realm,
  realmProgress: progress,
  qi: 0,
  hp: 10000,
  sex: 'male',
  forename: name,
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

interface FightResult {
  winner: 'build' | 'monster' | 'cap';
  rounds: number;
  minBuildHpFrac: number;
  buildHpFracAtEnd: number;
  refills: number;
  oneShot: boolean;
  stallImmortal: boolean;
}

/**
 * Seal (challenge-board roster) variant: the entity comes from
 * createChallengerCombatEntity with the submission's full kit; both the def
 * (stance-switch + pill source) and the entity are cloned so the rework
 * restoration walk never mutates shared data modules.
 */
const runSealFight = (
  entry: ServerRosterEntry,
  monsterDefBase: EnemyEntity,
  ruleset: Ruleset,
  em: number,
  fBoost = 1,
): FightResult => {
  const realm = entry.realm as Realm;
  const buildDef = structuredClone(buildSubmissionToEnemyEntity(entry));
  delete buildDef.statMultipliers;
  const buildCE = structuredClone(createChallengerCombatEntity(entry, {}));
  const monsterDef = structuredClone(monsterDefBase);

  patchSealPlayerRuleStats(buildCE, entry, buildDef);
  if (fBoost !== 1) {
    // Represents the seal player's real over-curve absolute stats (altars,
    // figment self-upgrades, month buffs, over-curve physicals) that the
    // ratio-normalized conversion strips. Restoration scales with live power,
    // so their sustain rises with it automatically.
    buildCE.stats.power = Math.floor(buildCE.stats.power * fBoost);
    buildCE.stats.artefactpower = Math.floor(buildCE.stats.artefactpower * fBoost);
    invalidateEntityHash(buildCE);
  }

  if (ruleset === 'rework') {
    // Flat definitions are already in shared health units. Power restoration
    // uses the static multiplier installed by reworkPlayerPools below.
    scaleRestorationAmounts(buildDef, 1, em, new Set());
    scaleRestorationAmounts(buildCE, 1, em, new Set());
    const ttk = battleLengthToTTK(monsterDef.battleLength);
    const slots = getTechniqueSlots(monsterDef.realm);
    const dtd = difficultyToDamage(monsterDef.difficulty);
    const enemySustain = (ttk * (ttk * slots - 1)) / (4 * dtd * THREAT_SCALE * SUSTAIN_ANCHOR);
    scaleRestorationAmounts(monsterDef, enemySustain, em, new Set());
    reworkPlayerPools(buildCE, realm, em);
  }

  const monsterCE = createEnemyCombatEntity(monsterDef, {});
  if (ruleset === 'rework') reworkEnemyStats(monsterCE, monsterDef, em);

  return runPreparedFight(buildDef, buildCE, monsterDef, monsterCE);
};

const runPreparedFight = (
  buildDef: EnemyEntity,
  buildCE: CombatEntity,
  monsterDef: EnemyEntity,
  monsterCE: CombatEntity,
): FightResult => {
  const payload: CombatState = {
    player: stubPlayer(monsterDef.realm, monsterDef.realmProgress, monsterDef.name),
    playerState: monsterCE,
    breakthrough: undefined,
    enemies: [buildDef],
    enemyState: buildCE,
    background: '',
    screenEffect: 'rain',
  };

  let state: CurrentCombatState = initCombat(payload, {}, []);
  initialiseEnemyCombatEquipment(monsterDef, state.playerState!, state);

  let minFrac = 1;
  let refills = 0;
  let inDip = false;
  let rounds = 0;
  let winner: FightResult['winner'] = 'cap';

  for (let r = 0; r < MAX_ROUNDS; r++) {
    updateEnemyStance(monsterDef, state.playerState!, state.enemyState!, state);
    state = beginRound(state);
    state = advanceRoundBurst(state);
    rounds = r + 1;

    const build = state.enemyState!;
    const monster = state.playerState!;
    const frac = Math.max(0, build.stats.hp) / build.stats.maxhp;
    if (frac < minFrac) minFrac = frac;
    if (frac < 0.3) inDip = true;
    if (inDip && frac >= 0.9) {
      refills++;
      inDip = false;
    }

    // Keep long sims light: logs and float text are irrelevant here.
    state.combatLog.length = 0;
    build.messages.length = 0;
    build.animations.length = 0;
    monster.messages.length = 0;
    monster.animations.length = 0;

    if (monster.stats.hp <= 0) {
      winner = 'build';
      break;
    }
    if (build.stats.hp <= 0) {
      winner = 'monster';
      break;
    }
  }

  const endFrac = Math.max(0, state.enemyState!.stats.hp) / state.enemyState!.stats.maxhp;
  return {
    winner,
    rounds,
    minBuildHpFrac: minFrac,
    buildHpFracAtEnd: endFrac,
    refills,
    oneShot: winner === 'monster' && rounds <= 2,
    stallImmortal: winner === 'cap' && endFrac >= 0.7,
  };
};

describe.runIf(process.env.BALANCE_SIM === '1')('combat balance simulation', () => {
  it('runs the build x monster x ruleset matrix', { timeout: 3_600_000 }, () => {
    const results: Array<Record<string, unknown>> = [];

    // Seal (challenge-board) builds: the real end-game population. Two reps
    // to bound runtime; LF gets the expectation-multiplier sensitivity pass.
    const SEAL_REPS = 2;
    const seals = BAKED_ROSTER.entries.filter(
      (e) => !e.deleted && MONSTERS[e.realm] !== undefined && e.realm !== 'meridianOpening',
    );
    for (const entry of seals) {
      const monsters = MONSTERS[entry.realm] ?? [];
      for (const monster of monsters) {
        const variants: Array<{ ruleset: Ruleset; em: number; label: string; fBoost?: number }> = [
          { ruleset: 'current', em: 1, label: 'current' },
          { ruleset: 'rework', em: 1, label: 'rework' },
          { ruleset: 'rework', em: 1, label: 'rework-minmaxF', fBoost: 1.75 },
          { ruleset: 'rework', em: 1, label: 'rework-pinnacleF', fBoost: 6 },
        ];
        if (entry.realm === 'lifeFlourishing') {
          variants.push({ ruleset: 'rework', em: 1.5, label: 'rework-em1.5' });
          variants.push({ ruleset: 'rework', em: 2, label: 'rework-em2' });
          variants.push({ ruleset: 'rework', em: 2, label: 'rework-em2-minmaxF', fBoost: 1.75 });
        }

        for (const variant of variants) {
          const fights: FightResult[] = [];
          for (let rep = 0; rep < SEAL_REPS; rep++) {
            fights.push(
              runSealFight(entry, monster, variant.ruleset, variant.em, variant.fBoost ?? 1),
            );
          }
          const wins = fights.filter((f) => f.winner === 'build').length;
          const caps = fights.filter((f) => f.winner === 'cap').length;
          const summary = {
            source: 'seal',
            realm: entry.realm,
            progress: entry.realmProgress,
            build: entry.id ?? entry.displayName ?? 'unknown',
            monster: monster.name,
            difficulty: monster.difficulty,
            battleLength: monster.battleLength,
            variant: variant.label,
            wins: `${wins}/${fights.length}`,
            caps,
            medianRounds: [...fights].sort((a, b) => a.rounds - b.rounds)[
              Math.floor(fights.length / 2)
            ].rounds,
            minHpPct: Math.round(Math.min(...fights.map((f) => f.minBuildHpFrac)) * 100),
            refills: fights.reduce((a, f) => a + f.refills, 0),
            oneShots: fights.filter((f) => f.oneShot).length,
            stallImmortal: fights.filter((f) => f.stallImmortal).length,
          };
          results.push(summary);
          console.log(
            `SIM-SEAL ${summary.realm} ${summary.build.slice(0, 10)} vs ${summary.monster} (${summary.difficulty}/${summary.battleLength}) [${summary.variant}] ` +
              `wins=${summary.wins} rounds=${summary.medianRounds} minHp=${summary.minHpPct}% ` +
              `refills=${summary.refills} oneShots=${summary.oneShots} stallImmortal=${summary.stallImmortal}`,
          );
        }
      }
    }

    console.log(`RESULT_JSON ${JSON.stringify(results)}`);
    expect(results.length).toBeGreaterThan(0);
  });
});

describe('shared health integration', () => {
  it('adds the same authored clothing health to players and enemies across realms', () => {
    const player = stubPlayer('coreFormation', 'Late', 'Health test');
    const barePlayer = createPlayerCombatEntity(player, { previous: {} });
    player.clothing = { name: vitalPlateIII.name };
    const clothedPlayer = createPlayerCombatEntity(player, { previous: {} });
    const enemy = {
      ...degui,
      realm: player.realm,
      realmProgress: player.realmProgress,
      clothing: undefined,
    };
    const bareEnemy = createEnemyCombatEntity(enemy, {});
    const clothedEnemy = createEnemyCombatEntity({ ...enemy, clothing: player.clothing }, {});
    expect(clothedPlayer.stats.maxhp - barePlayer.stats.maxhp).toBe(vitalPlateIII.stats?.maxhp);
    expect(clothedEnemy.stats.maxhp - bareEnemy.stats.maxhp).toBe(vitalPlateIII.stats?.maxhp);
    expect(clothedEnemy.vitalityMultiplier).toBe(1);
    expect(clothedPlayer.vitalityMultiplier).toBeGreaterThan(1);
  });

  it('keeps current simulator health on player rules and avoids a second pool conversion', () => {
    const entry = BAKED_ROSTER.entries.find((e) => e.realm === 'qiCondensation' && !e.deleted);
    if (!entry) return;
    const def = buildSubmissionToEnemyEntity(entry);
    const ce = createChallengerCombatEntity(entry, {});
    patchSealPlayerRuleStats(ce, entry, def);
    const player = stubPlayer('qiCondensation', def.realmProgress, 'Health test');
    player.physicalStats.flesh =
      (entry.physicalStatRelativeRatios?.flesh ?? 1 / 6) * 6 * expectedStat(player.realm);
    const real = createPlayerCombatEntity(player, { previous: {} });
    expect(ce.stats.maxhp).toBe(real.stats.maxhp + (gearBonuses(def, ['maxhp']).maxhp ?? 0));
    expect(ce.vitalityMultiplier).toBe(real.vitalityMultiplier);
    const hp = ce.stats.maxhp;
    const barrier = ce.stats.maxbarrier;
    reworkPlayerPools(ce, player.realm, 1);
    expect(ce.stats.maxhp).toBe(hp);
    expect(ce.stats.maxbarrier).toBe(barrier);
  });

  it('refreshes cached growth stats after capturing starting max HP and changing phase', () => {
    const enemy = { ...degui, clothing: undefined, buffs: [], rotationOverrides: [] };
    const ce = createEnemyCombatEntity(enemy, {});
    ce.stats.maxhp = 1000;
    ce.stats.hp = 1000;
    ce.stats.power = 100;
    ce.buffs = [
      {
        name: 'Health growth regression',
        icon: '',
        canStack: false,
        stacks: 1,
        stats: {
          maxhp: { value: 1000, stat: undefined },
          power: {
            value: 1,
            stat: undefined,
            eqn: '(maxhp - combatStartMaxhp) / combatStartMaxhp * 100',
          },
        },
      },
    ];
    const state = initCombat(
      {
        player: stubPlayer(enemy.realm, enemy.realmProgress, 'Health test'),
        playerState: createEnemyCombatEntity(enemy, {}),
        breakthrough: undefined,
        enemies: [enemy, enemy],
        enemyState: ce,
        background: '',
        screenEffect: 'rain',
      },
      {},
      [],
    );
    if (!state.enemyState) throw new Error('Missing enemy');
    expect(state.enemyState.combatStartMaxhp).toBe(2000);
    expect(getVariablesFromEntity(state.enemyState).get('power')).toBe(100);
    state.allPhases = [enemy, enemy];
    state.currentPhase = 0;
    expect(attemptPhaseTransition(state.enemyState, state, 'test')).toBe(true);
    const after = state.enemyState;
    expect(getVariablesFromEntity(after).get('power')).toBe(Math.floor(after.stats.power));
  });
});
