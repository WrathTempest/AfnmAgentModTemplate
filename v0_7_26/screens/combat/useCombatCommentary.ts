import { useCallback, useEffect, useRef } from 'react';
import { useCommentaryQueue, type CommentaryLine } from '../tournament/useCommentaryQueue';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import {
  SCHOOL_LINES,
  STATE_LINES,
  COMBAT_ROUND_LINES,
  COMBAT_GENERIC,
  COMBAT_VICTORY,
  COMBAT_DEFEAT,
  COMBAT_WON_CHATTER,
  COMBAT_LOST_CHATTER,
} from '../../data/tournament/combatCommentary';
import { createLinePicker } from '../../data/tournament/pickLine';
import {
  BUFF,
  RITUAL_NAMES,
  INFUSION_NAMES,
  BLOSSOM_NAMES,
  FATAL_FLORA_NAMES,
  FUNGAL_MARKER,
  STANCE_MARKER,
  UNSTABLE_MARKER,
  SEALED_MERIDIAN_MARKER,
} from '../../data/tournament/combatBuffNames';
import { amplificationType } from '../../data/techniques/blood/blood';
import { dancingWeaponFlag, puppetFlag } from '../../data/techniques/weapon/weapon';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import type { CurrentCombatState } from '../../types';
import type { Buff } from '../../types/buff';
import type { TechniqueElement } from '../../types/element';
import type { Stance } from '../../types/entity';
import type { Technique } from '../../types/technique';
import type { TournamentConfig } from '../../types/event';
import { t } from '../../util/translation';

/* Announcer + crowd commentary for the player's own tournament bout. It reads REAL combat
 * state each round -- which techniques the player used, their school, and the signature
 * resource their BUILD is stacking (Blood Corruption, Momentum, Clouds, Sunlight/Moonlight,
 * Metal Shard, a swelling Fungal or Blossom) -- and speaks to it. Paced via the shared queue,
 * so running combat on Instant simply skips the middle of the calls and stays current. */

const DISPLAY_MS = 2000;
const MAX_QUEUE = 2;
const NEAR_DEATH = 0.2; // hp fraction
const HIGH_TOX = 0.8; // toxicity / maxtoxicity
const BIG_BARRIER = 0.6; // barrier / maxhp
/** Rounds the crowd holds its breath for after reacting, so a long bout is punctuated by the
 *  stands rather than drowned in them. The finish is exempt; it is the moment they came for. */
const CHEER_ROUND_GAP = 3;

// One picker per speaker, module scope: its memory of recent lines persists across the whole
// bout so the announcer and crowd keep saying OTHER things instead of looping one call.
const pick = createLinePicker();

interface UsedTech {
  name: string;
  type: 'origin' | TechniqueElement | TechniqueElement[];
}
interface CombatMetrics {
  hpFrac: number;
  toxRatio: number;
  barrierFrac: number;
}

const readMetrics = (cs: CurrentCombatState): CombatMetrics | null => {
  const ps = cs.playerState;
  if (!ps) return null;
  const maxhp = ps.stats.maxhp || 1;
  const vars = getVariablesFromEntity(ps);
  const maxTox = vars.get('maxtoxicity') || 0;
  const barrier = vars.get('barrier') ?? 0;
  return {
    hpFrac: ps.stats.hp / maxhp,
    toxRatio: maxTox > 0 ? (ps.stats.toxicity ?? 0) / maxTox : 0,
    barrierFrac: barrier / maxhp,
  };
};

/** The school the player leaned on this round (most-used technique type). */
export const dominantSchool = (used: UsedTech[]): TechniqueElement => {
  const counts: Partial<Record<TechniqueElement, number>> = {};
  used.forEach((tq) => {
    const types = getTechniqueTypes(tq);
    if (types.length === 0) return;
    const primary = types[0];
    counts[primary] = (counts[primary] ?? 0) + 1;
  });
  let best: TechniqueElement = 'none';
  let n = 0;
  (Object.keys(counts) as TechniqueElement[]).forEach((k) => {
    const c = counts[k] ?? 0;
    if (c > n) {
      n = c;
      best = k;
    }
  });
  return best;
};

/** The school the player is CURRENTLY fighting with -- from the active stance (and the round
 *  queue, which mirrors it). Other stances the player owns but is not using must NOT pull the
 *  commentary off the active school; otherwise a player with more blossom techniques across
 *  their other stances than weapon in their active stance hears blossom lines during a
 *  weapon tournament (issue #8563). */
export const dominantSchoolFromStances = (
  roundTechniques: Technique[] | undefined,
  activeStance: Stance | undefined,
  // allStances is accepted so the hook can pass it through without restructuring, but
  // intentionally NOT consulted -- counting techniques from stances the player owns but
  // is NOT fighting with is what made blossom lines fire during a weapon tournament.
  _allStances?: Stance[] | undefined,
): TechniqueElement => {
  const techPool = [...(roundTechniques ?? []), ...(activeStance?.techniques ?? [])];
  if (techPool.length === 0) return 'none';
  return dominantSchool(techPool.map((tq) => ({ name: tq.name, type: tq.type })));
};

/** Every notable state the player's build is currently in, read off real buffs (theirs and
 *  the enemy's), resource levels, and their summoned arsenal. Each is a STATE_LINES key. The caller picks
 *  one at random, so a build in several states gets varied commentary. */
const signatureStates = (
  school: TechniqueElement,
  buffs: Buff[],
  enemyBuffs: Buff[],
  hpFrac: number | null,
): string[] => {
  const stacksOf = (name: string) => buffs.find((b) => b.name === name)?.stacks ?? 0;
  const enemyStacksOf = (name: string) => enemyBuffs.find((b) => b.name === name)?.stacks ?? 0;
  const has = (name: string) => buffs.some((b) => b.name === name);
  const hasAny = (names: readonly string[]) => names.some((n) => has(n));
  const countPresent = (names: readonly string[]) => names.filter((n) => has(n)).length;
  const includes = (sub: string) => buffs.some((b) => b.name.includes(sub));
  const enemyHasAny = (names: readonly string[]) =>
    names.some((n) => enemyBuffs.some((b) => b.name.includes(n)));
  const maxAmong = (names: readonly string[]) =>
    buffs
      .filter((b) => names.some((n) => n === b.name))
      .reduce((m, b) => Math.max(m, b.stacks ?? 0), 0);
  const maxIncluding = (sub: string) =>
    buffs.filter((b) => b.name.includes(sub)).reduce((m, b) => Math.max(m, b.stacks ?? 0), 0);
  const countByType = (bt: string) => buffs.filter((b) => b.buffType === bt).length;

  const out: string[] = [];
  switch (school) {
    case 'blood':
      if (stacksOf(BUFF.bloodCorruption) >= 20) out.push('bloodCorruption');
      if (stacksOf(BUFF.bloodReservoir) >= 60) out.push('bloodReservoir');
      if (has(BUFF.lifeforceCorruption)) out.push('bloodLifeforce');
      if (hpFrac !== null && hpFrac < 0.4 && stacksOf(BUFF.bloodCorruption) >= 10) {
        out.push('bloodOnEdge');
      }
      if (stacksOf(BUFF.bloodReinforcement) >= 8) out.push('bloodReinforced');
      if (stacksOf(BUFF.bloodEcho) >= 15) out.push('bloodEcho');
      if (has(BUFF.profaneVitality) || stacksOf(BUFF.scarletEngorgement) >= 8) {
        out.push('bloodTitan');
      }
      if (countByType(amplificationType) >= 1) out.push('bloodAmplified');
      if (countPresent(RITUAL_NAMES) >= 2) out.push('bloodRituals');
      if (stacksOf(BUFF.visceralFury) >= 4) out.push('bloodFury');
      break;
    case 'fist':
      if (stacksOf(BUFF.momentum) >= 8) out.push('fistMomentum');
      if (hasAny(INFUSION_NAMES)) out.push('fistInfusion');
      if (stacksOf(BUFF.focusedEnergy) >= 4) out.push('fistFocus');
      if (includes(STANCE_MARKER)) out.push('fistStance');
      if (enemyHasAny([SEALED_MERIDIAN_MARKER, BUFF.innerWound])) out.push('fistDisrupt');
      if (stacksOf(BUFF.goldenAura) >= 5) out.push('fistGoldenAura');
      if (stacksOf(BUFF.deadlyFocus) >= 12) out.push('fistDeadlyFocus');
      if (has(BUFF.transcendentFocus)) out.push('fistTranscendent');
      if (has(BUFF.unstoppableMomentum)) out.push('fistUnstoppable');
      if (hasAny([BUFF.realitySplitter, BUFF.crashingMountain, BUFF.trueStrike])) {
        out.push('fistFinisher');
      }
      break;
    case 'weapon': {
      const puppets = countByType(puppetFlag);
      const dancers = countByType(dancingWeaponFlag);
      if (puppets + dancers >= 5) out.push('weaponArsenal');
      if (dancers >= 4) out.push('weaponDance');
      if (puppets >= 2) out.push('weaponPuppets');
      if (stacksOf(BUFF.metalShard) >= 30) out.push('weaponShards');
      if (enemyHasAny([BUFF.stormOfBlades, BUFF.stormOfPuppets])) out.push('weaponStorm');
      if (includes(UNSTABLE_MARKER)) out.push('weaponTitan');
      if (enemyHasAny([BUFF.crackedBlade, BUFF.weakpoint])) out.push('weaponBreak');
      if (has(BUFF.temperedArsenal)) out.push('weaponTempered');
      if (hasAny([BUFF.livingMetalShell, BUFF.bolsteringShield, BUFF.enforcedRepulsion])) {
        out.push('weaponShell');
      }
      if (hasAny([BUFF.enchantEdge, BUFF.runedEnhancement, BUFF.vorpalFlux]))
        out.push('weaponEdge');
      break;
    }
    case 'cloud':
      if (stacksOf(BUFF.clouds) >= 50) out.push('cloudStorm');
      if (stacksOf(BUFF.thunder) >= 25) out.push('cloudThunder');
      if (stacksOf(BUFF.blizzard) >= 15) out.push('cloudBlizzard');
      if (has(BUFF.frozenStorm)) out.push('cloudFrozen');
      if (hasAny([BUFF.stormAscension, BUFF.stormfront])) out.push('cloudAscension');
      if (has(BUFF.stormSeed)) out.push('cloudSeed');
      if (has(BUFF.galeShroud)) out.push('cloudShroud');
      if (has(BUFF.slipstream)) out.push('cloudSlipstream');
      if (enemyHasAny([BUFF.suppressingGale, BUFF.risingGale])) out.push('cloudSuppress');
      if (enemyHasAny([BUFF.frostbite, BUFF.bitterCold, BUFF.crushingDownpour])) {
        out.push('cloudFrostbite');
      }
      break;
    case 'celestial': {
      const sun = stacksOf(BUFF.sunlight) + stacksOf(BUFF.eternalSunlight);
      const moon = stacksOf(BUFF.moonlight) + stacksOf(BUFF.eternalMoonlight);
      if (sun >= 25 && moon >= 25) out.push('celestialEclipse');
      else if (sun >= 18 && sun >= moon) out.push('celestialSun');
      else if (moon >= 18) out.push('celestialMoon');
      if (hasAny([BUFF.sunfury, BUFF.solarBlaze])) out.push('celestialSunfury');
      if (hasAny([BUFF.twilightSun, BUFF.twilightMoon])) out.push('celestialTwilight');
      if (stacksOf(BUFF.harmonicAttunement) >= 3 || has(BUFF.harmonicAlignment)) {
        out.push('celestialHarmonic');
      }
      if (hasAny([BUFF.solarAttunement, BUFF.lunarAttunement, BUFF.stellarAttunement])) {
        out.push('celestialAttune');
      }
      if (has(BUFF.twistingHeavens)) out.push('celestialTwisting');
      if (hasAny([BUFF.guardianStar, BUFF.frozenStars])) out.push('celestialStar');
      if (has(BUFF.meteor)) out.push('celestialMeteor');
      if (
        enemyHasAny([
          BUFF.solarSearing,
          BUFF.solarBlister,
          BUFF.moonchill,
          BUFF.lunarVulnerability,
          BUFF.moonScorched,
        ])
      ) {
        out.push('celestialScorch');
      }
      break;
    }
    case 'blossom':
      if (maxIncluding(FUNGAL_MARKER) >= 200) out.push('blossomFungal');
      if (maxAmong(BLOSSOM_NAMES) >= 90) out.push('blossomOvergrowth');
      else if (maxAmong(BLOSSOM_NAMES) >= 50) out.push('blossomBloom');
      if (
        hasAny([BUFF.floweringSpores, BUFF.sporePropagation]) ||
        enemyHasAny([BUFF.sporeInfestation])
      ) {
        out.push('blossomSpores');
      }
      if (enemyStacksOf(BUFF.festeringToxicity) >= 10) out.push('blossomToxic');
      if (hasAny([BUFF.viciousBloom, BUFF.serratedBlossom])) out.push('blossomVicious');
      if (has(BUFF.fungalHeart)) out.push('blossomHeart');
      if (hasAny([BUFF.evergrowthMeadow, BUFF.eternalGarden])) out.push('blossomGarden');
      if (countPresent(FATAL_FLORA_NAMES) >= 2) out.push('blossomFlora');
      if (hasAny([BUFF.bloomSeed, BUFF.rampantRoseSeed, BUFF.razorRoseSeed]))
        out.push('blossomSeed');
      break;
    default:
      break;
  }
  return out;
};

export interface CombatCommentary {
  /** The current announcer line (feed to TournamentAnnouncer). */
  line: CommentaryLine | null;
  /** Idle chatter source for the crowd, keyed to the live combat state. */
  getIdleChatter: () => string | null;
}

export const useCombatCommentary = (
  combatState: CurrentCombatState,
  active: boolean,
  playerName: string,
  tournamentConfig?: TournamentConfig,
): CombatCommentary => {
  const { current, enqueue } = useCommentaryQueue(DISPLAY_MS, MAX_QUEUE);
  const playSfx = usePlaySfx();
  // Round the crowd last reacted on, seeded so the first worthy moment can land immediately.
  const lastCheerRoundRef = useRef(-CHEER_ROUND_GAP);

  const csRef = useRef(combatState);
  csRef.current = combatState;
  const usedRef = useRef<UsedTech[]>([]);
  const schoolRef = useRef<TechniqueElement>('none');
  const prevRoundRef = useRef<number>(combatState.roundNum ?? 0);
  const prevOutcomeRef = useRef<string | undefined>(undefined);
  const prevHpRef = useRef<number>(1);
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const activeRef = useRef(active);
  activeRef.current = active;

  // Build the call for the round that just finished, from real events + build state.
  const emitRound = useCallback(() => {
    const sectLines = tournamentConfig?.announcerChatter?.liveCombatRound;
    if (sectLines) {
      enqueue(t(pick(sectLines)));
      return;
    }

    const cs = csRef.current;
    const st = readMetrics(cs);
    const buffs = cs.playerState?.buffs ?? [];
    const enemyBuffs = cs.enemyState?.buffs ?? [];
    const school = schoolRef.current;

    const enemy = cs.enemyState;
    const enemyHp = enemy ? enemy.stats.hp / (enemy.stats.maxhp || 1) : 1;
    const nearDeath = (st !== null && st.hpFrac <= NEAR_DEATH) || enemyHp <= NEAR_DEATH;
    const comeback = st !== null && prevHpRef.current <= 0.22 && st.hpFrac >= 0.4;
    if (st) prevHpRef.current = st.hpFrac;

    const states = signatureStates(school, buffs, enemyBuffs, st ? st.hpFrac : null);
    const sig = states.length ? states[Math.floor(Math.random() * states.length)] : null;

    // Draw each call from a COMBINED pool so the announcer keeps varying: the generic
    // round-flow and school lines are always in the mix, and the live signature state (plus
    // near-death / toxicity / barrier moments) is weighted up so it gets called out without
    // looping one small pool. A genuine comeback still gets its own beat.
    let text = '';
    if (comeback) {
      text = pick(STATE_LINES.comeback);
    } else {
      const pool: string[] = [...COMBAT_ROUND_LINES, ...(SCHOOL_LINES[school] ?? [])];
      if (sig) pool.push(...STATE_LINES[sig], ...STATE_LINES[sig]);
      if (nearDeath) pool.push(...STATE_LINES.nearDeath, ...STATE_LINES.nearDeath);
      if (st && st.toxRatio >= HIGH_TOX) pool.push(...STATE_LINES.highToxicity);
      if (st && st.barrierFrac >= BIG_BARRIER) pool.push(...STATE_LINES.bigBarrier);
      text = pick(pool);
    }
    enqueue(t(text));

    // The stands answer the two things they can read from the stands: someone a hit away from
    // going down, and someone hauling themselves back from it. Spaced by CHEER_ROUND_GAP so a
    // long bout spent at low health does not draw a roar every single round.
    if (comeback || nearDeath) {
      const round = cs.roundNum ?? 0;
      if (round - lastCheerRoundRef.current >= CHEER_ROUND_GAP) {
        lastCheerRoundRef.current = round;
        playSfx('Cheer');
      }
    }
  }, [enqueue, playSfx, tournamentConfig]);

  useEffect(() => {
    if (!active) return;

    // Snapshot the player's used techniques (for technique callouts).
    const rp = combatState.roundState?.player;
    if (rp?.used?.length) {
      usedRef.current = rp.used.map((tq) => ({ name: tq.name, type: tq.type }));
    }
    // The build's school, from the round's queue while a round runs and the player's active
    // stance otherwise -- so the school is known from the very first round, before anything
    // has fired (roundState is null then). Kept in a ref. Issue #8563: stances the player
    // OWNS but is NOT currently fighting with must not bias the school.
    const ps = combatState.playerState;
    schoolRef.current = dominantSchoolFromStances(rp?.techniques, ps?.stance, ps?.stances);

    if (combatState.roundNum > prevRoundRef.current) {
      prevRoundRef.current = combatState.roundNum;
      emitRound();
    }

    const outcome = combatState.combatState;
    if (outcome && outcome !== prevOutcomeRef.current) {
      prevOutcomeRef.current = outcome;
      if (outcome === 'victory') {
        enqueue(
          t(pick(tournamentConfig?.announcerChatter?.liveCombatVictory ?? COMBAT_VICTORY), {
            player: playerNameRef.current,
          }),
        );
      } else if (outcome === 'defeat') {
        enqueue(
          t(pick(tournamentConfig?.announcerChatter?.liveCombatDefeat ?? COMBAT_DEFEAT), {
            player: playerNameRef.current,
          }),
        );
      }
      // The arena reacts to the finish either way: they came to see it decided, and a crowd
      // that has been shouting for the player's opponent all bout still gets its ending.
      if (outcome === 'victory' || outcome === 'defeat') playSfx('Cheer');
    }
  }, [combatState, active, emitRound, enqueue, playSfx, tournamentConfig]);

  const getIdleChatter = useCallback((): string | null => {
    if (!activeRef.current) return null;
    const cs = csRef.current;

    // The bout is already decided: the crowd reacts to the finish, not a fight still going.
    if (cs.combatState === 'victory') {
      return pick(tournamentConfig?.crowdChatter?.combatVictory ?? COMBAT_WON_CHATTER);
    }
    if (cs.combatState === 'defeat') {
      return pick(tournamentConfig?.crowdChatter?.combatDefeat ?? COMBAT_LOST_CHATTER);
    }

    const sectCrowd = tournamentConfig?.crowdChatter?.combat;
    if (sectCrowd) return pick(sectCrowd);

    const st = readMetrics(cs);
    const buffs = cs.playerState?.buffs ?? [];
    const enemyBuffs = cs.enemyState?.buffs ?? [];
    const school = schoolRef.current;

    const states = signatureStates(school, buffs, enemyBuffs, st ? st.hpFrac : null);
    const sig = states.length ? states[Math.floor(Math.random() * states.length)] : null;

    // Same combined-pool approach as the announcer: gossip and school lines always in the mix,
    // the live state weighted up, so the crowd never loops one call either.
    const pool: string[] = [...COMBAT_GENERIC, ...(SCHOOL_LINES[school] ?? [])];
    if (sig) pool.push(...STATE_LINES[sig], ...STATE_LINES[sig]);
    if (st) {
      if (st.hpFrac <= 0.25) pool.push(...STATE_LINES.nearDeath);
      if (st.toxRatio >= HIGH_TOX) pool.push(...STATE_LINES.highToxicity);
      if (st.barrierFrac >= BIG_BARRIER) pool.push(...STATE_LINES.bigBarrier);
    }
    return pick(pool);
  }, [tournamentConfig]);

  return { line: current, getIdleChatter };
};
