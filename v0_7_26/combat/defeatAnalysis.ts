import { ReplayLog } from './replayLog';
import { recordedMessageKey } from './combatMessageArchive';
import { CurrentCombatState, CombatLogEntry, CombatLogView } from '../types/combat';
import { getFullItem } from '../util/getFullItem';
import { itemMap } from '../data/items/items';
import { realms, realmToName, Realm } from '../types/realm';
import { techniqueMap } from '../data/techniques/techniques';
import { t } from '../util/translation';
import { getBuffsFromEffects, isBuffAlreadyActive } from './itemBuffUtils';
import { getEffectivePillToxicity } from '../util/getEffectivePillToxicity';
import { getConsumedCountByName } from './pillTracking';
import { getToxicityMultiplier } from '../util/getResistance';

export type SuggestionCategory = 'fix' | 'suggestion';

export interface DefeatSuggestion {
  headline: string;
  details: string;
  category: SuggestionCategory;
}

type AnalysisState = Omit<CurrentCombatState, 'combatLog'> & { combatLog: CombatLogView };

/**
 * Analyzes combat state at defeat and generates helpful suggestions.
 * Acts as a passive tutorial - one random suggestion shown per defeat.
 */

export function analyzeDefeat(combatState: AnalysisState): DefeatSuggestion[] {
  const suggestions: DefeatSuggestion[] = [];

  if (!combatState.playerState || !combatState.player) {
    return suggestions;
  }

  const techniques = parseTechniqueLog(combatState.combatLog);

  // --- Fixes (things the player is doing wrong) ---
  pushIfPresent(suggestions, checkResourceFailures(techniques.failures));
  pushIfPresent(suggestions, checkSelfDamageKill(combatState, techniques.lethalIndex));
  pushIfPresent(suggestions, checkEmptyEquipmentSlots(combatState));
  pushIfPresent(suggestions, checkStancePositionFailures(techniques.stanceFailures));
  pushIfPresent(suggestions, checkElementDisabled(techniques.elementFailures));
  pushIfPresent(suggestions, checkDropletShortage(combatState, techniques.dropletFailure));

  // --- Suggestions (things to improve) ---
  pushIfPresent(suggestions, checkRealmMismatch(combatState));
  pushIfPresent(suggestions, checkExcessiveResourceStacks(combatState));
  pushIfPresent(suggestions, checkUnusedPills(combatState));
  pushIfPresent(suggestions, checkMissingMasteries(combatState, techniques.executions));
  pushIfPresent(suggestions, checkEnemyBigHitter(combatState));

  // --- Fallbacks (always present so there is always something to show) ---
  suggestions.push(...generalFallbacks());

  return suggestions;
}

/**
 * Picks one random suggestion to display, prioritizing fixes over suggestions.
 */
export function selectSuggestionToDisplay(
  suggestions: DefeatSuggestion[],
): DefeatSuggestion | undefined {
  const fixes = suggestions.filter((s) => s.category === 'fix');
  if (fixes.length > 0) {
    return fixes[Math.floor(Math.random() * fixes.length)];
  }

  const improvements = suggestions.filter((s) => s.category === 'suggestion');
  if (improvements.length > 0) {
    return improvements[Math.floor(Math.random() * improvements.length)];
  }

  return undefined;
}

// ── General fallbacks ────────────────────────────────────────────────

function generalFallbacks(): DefeatSuggestion[] {
  return [
    {
      headline: t(
        'Try building a stance around this specific fight. The right technique order can open gaps your current rotation cannot.',
      ),
      details: t(
        'Reorder your techniques, swap in a different school, or cut costly techniques for ones that counter this enemy directly. Even small changes in rotation can make the difference.',
      ),
      category: 'suggestion',
    },
    {
      headline: t(
        'Head to the Furnace Pagoda. A better weapon or stronger armour might be all you need to turn this fight around.',
      ),
      details: t(
        'A crafted weapon, stronger armour, or a refined talisman can close the gap a clever stance cannot. Even modest improvements add up across a full fight.',
      ),
      category: 'suggestion',
    },
    {
      headline: t('Enemies follow patterns. Adapt your stance to survive what hits hardest.'),
      details: t(
        'Every enemy has a rhythm. Once you see it clearly, you can build around it, time your defenses to meet it, or outlast it entirely.',
      ),
      category: 'suggestion',
    },
  ];
}

// ── Helpers ──────────────────────────────────────────────────────────

function pushIfPresent(arr: DefeatSuggestion[], item: DefeatSuggestion | null): void {
  if (item) arr.push(item);
}

function realmIndex(realm: Realm): number {
  return realms.indexOf(realm);
}

/**
 * Escape a translated string for use in a RegExp.
 * Ensures special regex characters in the translation don't break the pattern.
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Parse all player technique executions and failures from the combat log. */
function createTechniqueTracker() {
  const executions: { technique: string; round: number; logIndex: number }[] = [];
  const failures: { technique: string; round: number; resource: string; logIndex: number }[] = [];
  const stanceFailures: { technique: string; round: number; restriction: string }[] = [];
  const elementFailures: { technique: string; round: number; element: string }[] = [];

  let currentRound = 1;
  let lastPlayerTechnique = '';

  let lethalIndex = -1;
  let dropletFailure = false;
  const append = (entry: CombatLogEntry, i: number) => {
    const { entity, effects, meta, path } = entry;
    if (effects?.source === 'player' && meta?.remainingHp !== undefined && !(meta.remainingHp > 0))
      lethalIndex = i;
    if (entity === 'Player' && meta?.failed === true && meta.failedResource === 'Qi Droplets')
      dropletFailure = true;
    // Round boundary — use structured flag or path, not message text
    if (meta?.roundEnd || path === 'combat.round.buffs') {
      currentRound++;
      return;
    }

    if (!meta) return;

    // Technique execution — use entity and meta.techniqueName
    if (meta.techniqueName && !meta.failed) {
      if (entity === 'Player') {
        lastPlayerTechnique = meta.techniqueName;
        executions.push({ technique: lastPlayerTechnique, round: currentRound, logIndex: i });
      }
      // Enemy technique: just update context — no tracking needed here
      return;
    }

    // Failures — only attribute to player
    if (meta.failed && entity === 'Player' && meta.techniqueName && meta.failedResource) {
      const resource = meta.failedResource;

      if (resource.startsWith('stance:')) {
        const restriction = resource.slice('stance:'.length);
        if (meta.techniqueName) {
          stanceFailures.push({ technique: meta.techniqueName, round: currentRound, restriction });
        }
      } else if (resource.startsWith('element:')) {
        const element = resource.slice('element:'.length);
        if (meta.techniqueName) {
          elementFailures.push({ technique: meta.techniqueName, round: currentRound, element });
        }
      } else if (lastPlayerTechnique) {
        failures.push({
          technique: lastPlayerTechnique,
          round: currentRound,
          resource,
          logIndex: i,
        });
      }
    }
  };
  return {
    append,
    executions,
    failures,
    stanceFailures,
    elementFailures,
    get lethalIndex() {
      return lethalIndex;
    },
    get dropletFailure() {
      return dropletFailure;
    },
  };
}

const defeatTrackers = new WeakMap<
  CombatLogView,
  {
    techniques: ReturnType<typeof createTechniqueTracker>;
    sources: ReturnType<typeof createSourceTracker>;
  }
>();

function parseTechniqueLog(log: CombatLogView) {
  const cached = defeatTrackers.get(log);
  if (cached) return cached.techniques;
  const tracker = createTechniqueTracker();
  let index = 0;
  for (const entry of log) tracker.append(entry, index++);
  return tracker;
}

// ── Fix Checks ──────────────────────────────────────────────────────

function checkResourceFailures(
  failures: ReturnType<typeof parseTechniqueLog>['failures'],
): DefeatSuggestion | null {
  if (failures.length === 0) return null;

  const first = failures[0];
  const totalFailures = failures.length;

  return {
    headline: t('{technique} needed more {resource} than you had.', {
      resource: first.resource,
      technique: first.technique,
    }),
    details: t(
      '{technique} ran out of {resource} in round {round}, and {total} technique uses failed across the fight. Move generation techniques earlier in your stance, or replace expensive techniques with cheaper alternatives.',
      {
        technique: first.technique,
        resource: first.resource,
        round: first.round.toString(),
        total: totalFailures.toString(),
      },
    ),
    category: 'fix',
  };
}

function checkSelfDamageKill(
  combatState: AnalysisState,
  lethalIndex: number,
): DefeatSuggestion | null {
  if (
    !combatState.playerState ||
    lethalIndex < 0 ||
    !combatState.combatLog.at(lethalIndex)?.meta?.selfDamage
  )
    return null;
  const sourceName = findDamageSource(combatState.combatLog, lethalIndex);
  return {
    headline: sourceName
      ? t('{source} killed you with self-damage.', { source: sourceName })
      : t('Your own self-damage was the killing blow.'),
    details: sourceName
      ? t(
          'The final blow came from {source}, not the enemy. Consider using techniques with less self-damage, or adding healing to offset it.',
          { source: sourceName },
        )
      : t(
          'The final blow came from your own techniques, not the enemy. Consider using techniques with less self-damage, or adding healing to offset it.',
        ),
    category: 'fix',
  };
}

/** Current logs store the buff name as a translation argument. Older logs and
 * mods may supply an already formatted execution line. */
function buffExecutionName(entry: CombatLogEntry, legacy: RegExp): string | undefined {
  const key = recordedMessageKey(entry);
  if (key !== undefined && key !== 'Executing Buff: {name}') return;
  const message = entry.message;
  if (typeof message === 'string') return legacy.exec(message)?.[1]?.trim();
  if (!('key' in message) || message.key !== 'Executing Buff: {name}') return;
  const name = message.variables?.name;
  if (typeof name === 'string') return name;
  if (typeof name === 'object') {
    const inner = name.variables?.p1;
    if (typeof inner === 'string') return inner;
  }
}

function legacyBuffExecution(): RegExp {
  return new RegExp(escapeRegex(t('Executing Buff:')) + '\\s*(?:<itm>)?([^<]+)', 'i');
}

/** Walk backwards from a damage log line to find the technique or buff that caused it. */
function findDamageSource(logs: CombatLogView, damageIndex: number): string | null {
  const legacy = legacyBuffExecution();

  for (let k = damageIndex - 1; k >= Math.max(0, damageIndex - 15); k--) {
    const entry = logs.at(k)!;

    // Prefer structured meta — technique execution entry
    if (entry.meta?.techniqueName && !entry.meta.failed) {
      return entry.meta.techniqueName;
    }

    const buffName = buffExecutionName(entry, legacy);
    if (buffName) return buffName;
  }
  return null;
}

function checkEmptyEquipmentSlots(combatState: AnalysisState): DefeatSuggestion | null {
  if (!combatState.player) return null;

  const player = combatState.player;
  const emptySlots: string[] = [];

  if (!player.clothing) emptySlots.push('clothing');

  const emptyTalismans = player.talismans.filter((slot) => !slot).length;
  if (emptyTalismans > 0)
    emptySlots.push(emptyTalismans === 1 ? '1 talisman slot' : `${emptyTalismans} talisman slots`);

  const emptyArtefacts = player.artefacts.filter((slot) => !slot).length;
  if (emptyArtefacts > 0)
    emptySlots.push(emptyArtefacts === 1 ? '1 artefact slot' : `${emptyArtefacts} artefact slots`);

  if (emptySlots.length === 0) return null;

  return {
    headline: t('You went in with empty equipment slots. Even weak gear is better than nothing.'),
    details: t(
      "You're missing {slots}. Equipment provides stats and artefacts have techniques that activate during combat. Fill your slots to get stronger.",
      { slots: emptySlots.join(' and ') },
    ),
    category: 'fix',
  };
}

function checkStancePositionFailures(
  stanceFailures: ReturnType<typeof parseTechniqueLog>['stanceFailures'],
): DefeatSuggestion | null {
  if (stanceFailures.length === 0) return null;

  const first = stanceFailures[0];
  const restriction = first.restriction.toLowerCase();
  const positionAdvice =
    restriction === 'opener'
      ? 'Openers must be the first technique in a stance.'
      : 'Finishers must be the last technique in a stance.';

  return {
    headline: t(
      "{technique} is in the wrong position. It won't activate as an {restriction} there.",
      {
        technique: first.technique,
        restriction: restriction,
      },
    ),
    details: t(
      '{technique} is an {restriction} but was placed in the wrong position. {advice} Rearrange your stance so it can activate.',
      {
        technique: first.technique,
        restriction: restriction,
        advice: positionAdvice,
      },
    ),
    category: 'fix',
  };
}

function checkElementDisabled(
  elementFailures: ReturnType<typeof parseTechniqueLog>['elementFailures'],
): DefeatSuggestion | null {
  if (elementFailures.length === 0) return null;

  const first = elementFailures[0];
  return {
    headline: t(
      'Your {element} techniques are disabled. You need a different school of techniques for this fight.',
      { element: first.element },
    ),
    details: t(
      'When an school is disabled, those techniques simply fail. Prepare a stance using a different school.',
    ),
    category: 'fix',
  };
}

function checkDropletShortage(
  combatState: AnalysisState,
  hadDropletFailure: boolean,
): DefeatSuggestion | null {
  if (!combatState.playerState) return null;

  // Check if any technique in the stance costs droplets
  const stance = combatState.playerState.stance;
  const dropletTech = stance.techniques.find((tech) => tech.dropletCost && tech.dropletCost > 0);
  if (!dropletTech) return null;

  // Check if player ran out of droplets (0 remaining and had some at start)
  const currentDroplets = combatState.playerState.stats.qiDroplets;
  if (currentDroplets > 0) return null;

  // Check log for failed droplet consumption
  if (!hadDropletFailure) return null;

  return {
    headline: t(
      'You ran out of Qi Droplets. Condense more before the fight, or use fewer droplet techniques.',
    ),
    details: t(
      '{technique} costs Qi Droplets but you ran dry during combat. Condense more Qi Droplets beforehand, or reduce the number of droplet-costing techniques in your stance.',
      { technique: dropletTech.name },
    ),
    category: 'fix',
  };
}

// ── Suggestion Checks ───────────────────────────────────────────────

function checkRealmMismatch(combatState: AnalysisState): DefeatSuggestion | null {
  if (!combatState.playerState || combatState.enemies.length === 0) return null;

  const playerRealm = combatState.playerState.realm;
  const enemyRealm = combatState.enemies[0].realm;
  const diff = realmIndex(enemyRealm) - realmIndex(playerRealm);

  if (diff <= 0) return null;

  const enemyName = t(combatState.enemies[0].displayName ?? combatState.enemies[0].name);
  return {
    headline: t('Your realm is too low for this fight. Consider advancing your cultivation first.'),
    details: t(
      '{enemy} is {enemyRealm} while you are {playerRealm}. Higher-realm enemies have dramatically stronger stats. Advancing your cultivation or upgrading your gear will close the gap.',
      {
        enemy: enemyName,
        enemyRealm: t(realmToName[enemyRealm]),
        playerRealm: t(realmToName[playerRealm]),
      },
    ),
    category: 'suggestion',
  };
}

function checkExcessiveResourceStacks(combatState: AnalysisState): DefeatSuggestion | null {
  if (!combatState.playerState) return null;

  const buffs = combatState.playerState.buffs;

  for (const buff of buffs) {
    if (buff.stacks < 15) continue;

    // Only flag resource buffs that have an effectHint (player-visible purpose description)
    if (!buff.effectHint) continue;

    // Skip guardian-type buffs
    if (buff.guardianIntercept) continue;

    // Skip buffs that provide passive stats (they have value even when not spent)
    if (buff.stats && Object.keys(buff.stats).length > 0) continue;

    return {
      headline: t('You ended with {count} {resource} that went to waste.', {
        count: buff.stacks.toString(),
        resource: buff.name,
      }),
      details: t(
        'You had {count} [[{count} | 1 : stack | stacks]] of {resource} when the fight ended. If nothing in your stance consumes them, consider replacing some generation techniques with damage or defense. Resources only help if you spend them.',
        {
          count: buff.stacks.toString(),
          resource: buff.name,
        },
      ),
      category: 'suggestion',
    };
  }

  return null;
}

function checkUnusedPills(combatState: AnalysisState): DefeatSuggestion | null {
  if (!combatState.inventoryItems || !combatState.pillTracking || !combatState.playerState) {
    return null;
  }

  const currentToxicity = combatState.playerState.stats.toxicity;
  const maxToxicity = combatState.playerState.stats.maxtoxicity;
  const resistance = combatState.playerState.stats.resistance;

  const stacksByName = new Map<string, number>();
  for (const item of combatState.inventoryItems)
    stacksByName.set(item.name, (stacksByName.get(item.name) ?? 0) + item.stacks);
  const usedByName = new Map<string, number>();
  const toxMultiplier = getToxicityMultiplier(resistance);

  const unusedPills = combatState.inventoryItems.filter((item) => {
    // Generated manuals, techniques and blueprints cannot be combat pills.
    // Check the registered kind before cloning and augmenting inventory art/data.
    const definition = itemMap[item.name];
    if (definition?.kind !== 'pill' || definition.pillKind !== 'combat') return false;
    const fullItem = getFullItem(item);
    if (fullItem.kind !== 'pill' || fullItem.pillKind !== 'combat') return false;
    let used = usedByName.get(fullItem.name);
    if (used === undefined) {
      used = getConsumedCountByName(combatState.pillTracking, fullItem.name);
      usedByName.set(fullItem.name, used);
    }
    const totalStacks = stacksByName.get(fullItem.name) ?? 0;
    if (totalStacks - used <= 0) return false;

    // Skip if the pill's buff is already active on the player (non-stackable)
    const pillBuffs = getBuffsFromEffects(fullItem.effects);
    if (isBuffAlreadyActive(pillBuffs, combatState.playerState!)) return false;

    // Skip if the player doesn't have enough toxicity room for this pill
    const appliedToxicity =
      fullItem.toxicity > 0
        ? Math.max(
            1,
            Math.ceil(getEffectivePillToxicity(fullItem, combatState.player!.realm, toxMultiplier)),
          )
        : 0;
    if (currentToxicity + appliedToxicity > maxToxicity) return false;

    return true;
  });

  if (unusedPills.length === 0) return null;

  const firstPillName = getFullItem(unusedPills[0]).name;
  return {
    headline: t(
      'You had {name} and the toxicity to spare. Pills could have turned that fight around.',
      { name: firstPillName },
    ),
    details: t(
      'You had {count} unused combat pills you could have taken. Set them to auto-use or activate them during combat.',
      {
        count: unusedPills.length.toString(),
      },
    ),
    category: 'suggestion',
  };
}

function checkMissingMasteries(
  combatState: AnalysisState,
  executions: ReturnType<typeof parseTechniqueLog>['executions'],
): DefeatSuggestion | null {
  if (!combatState.playerState || !combatState.player) return null;

  const playerRealm = combatState.playerState.realm;
  const allowedMasteries = realmIndex(playerRealm);
  if (allowedMasteries <= 0) return null;

  // Count how many times each technique was used from the combat log
  const usageCounts = new Map<string, number>();
  for (const exec of executions) {
    usageCounts.set(exec.technique, (usageCounts.get(exec.technique) ?? 0) + 1);
  }

  // Sort by usage count descending
  const knownTechniques = combatState.player.knownTechniques;
  const sortedTechniques = [...usageCounts.entries()].sort((a, b) => b[1] - a[1]);

  for (const [techName] of sortedTechniques) {
    const techDef = techniqueMap[techName];
    if (!techDef?.mastery || techDef.mastery.length === 0) continue;

    const known = knownTechniques.find((kt) => kt.name === techName);
    if (!known) continue;

    const filledSlots = known.mastery?.length ?? 0;
    const openSlots = allowedMasteries - filledSlots;
    if (openSlots <= 0) continue;

    return {
      headline:
        filledSlots === 0
          ? t("You haven't mastered {technique} yet. It could be much stronger.", {
              technique: techName,
            })
          : t(
              '{technique} has {open} empty mastery slots. Click on it in your technique list to master it.',
              { technique: techName, open: openSlots.toString() },
            ),
      details:
        filledSlots === 0
          ? t(
              "{technique} has {allowed} mastery slots available but none are unlocked. Masteries permanently boost a technique's power, crit chance, or effects. Click on a technique in your technique list to attempt mastery.",
              { technique: techName, allowed: allowedMasteries.toString() },
            )
          : t(
              '{technique} has {filled} of {allowed} mastery slots filled. Each additional mastery permanently boosts the technique. Click on it in your technique list to fill the remaining slots.',
              {
                technique: techName,
                filled: filledSlots.toString(),
                allowed: allowedMasteries.toString(),
              },
            ),
      category: 'suggestion',
    };
  }

  return null;
}

interface SourceTiming {
  lastRound: number;
  count: number;
  firstInterval: number;
  uniform: boolean;
  frequent: boolean;
}

function createSourceTracker() {
  const timings = new Map<string, SourceTiming>();
  const firstPositions = new Map<string, number>();
  const legacy = legacyBuffExecution();
  let round = 1;
  let enemyTechniques = 0;
  const append = (entry: CombatLogEntry) => {
    if (entry.meta?.roundEnd || entry.path === 'combat.round.buffs') {
      round++;
      return;
    }
    let name: string | undefined;
    if (entry.meta?.techniqueName && !entry.meta.failed) {
      if (entry.entity === 'Player') return;
      name = entry.meta.techniqueName;
      if (!firstPositions.has(name)) firstPositions.set(name, enemyTechniques);
      enemyTechniques++;
    } else {
      name = buffExecutionName(entry, legacy);
    }
    if (name === undefined) return;
    const timing = timings.get(name);
    if (!timing) {
      timings.set(name, {
        lastRound: round,
        count: 1,
        firstInterval: 0,
        uniform: true,
        frequent: true,
      });
      return;
    }
    const interval = round - timing.lastRound;
    if (timing.count === 1) timing.firstInterval = interval;
    timing.uniform &&= interval === timing.firstInterval;
    timing.frequent &&= interval <= 1;
    timing.count++;
    timing.lastRound = round;
  };
  return { timings, firstPositions, append };
}

export function trackDefeatLog(log: ReplayLog) {
  const techniques = createTechniqueTracker();
  const sources = createSourceTracker();
  defeatTrackers.set(log, { techniques, sources });
  log.subscribe((entry, index) => {
    techniques.append(entry, index);
    sources.append(entry);
  });
}

/** Describe a spike when its source recurs at a consistent interval. */
function describeTimingPattern(timing: SourceTiming | undefined, firstIndex: number): string {
  if (!timing || timing.count < 2 || !timing.uniform || timing.firstInterval <= 1) return '';
  const cycleLength = timing.firstInterval;
  if (firstIndex === -1) {
    return t('The enemy uses it every {n} rounds.', { n: cycleLength.toString() });
  }

  const positionInCycle = firstIndex % cycleLength;
  if (positionInCycle === cycleLength - 1) {
    return t('The enemy uses it as the last technique in their rotation, every {n} rounds.', {
      n: cycleLength.toString(),
    });
  } else if (positionInCycle === 0) {
    return t('The enemy opens with it every {n} rounds.', { n: cycleLength.toString() });
  }

  return t('The enemy uses it every {n} rounds.', { n: cycleLength.toString() });
}

function checkEnemyBigHitter(combatState: AnalysisState): DefeatSuggestion | null {
  const effectTracking = combatState.playerState?.effectTracking;
  if (!effectTracking) return null;

  const entries = Object.entries(effectTracking).filter(([, tr]) => (tr.damageTaken ?? 0) > 0);
  if (entries.length === 0) return null;

  const totalDamage = entries.reduce((sum, [, tr]) => sum + (tr.damageTaken ?? 0), 0);
  if (totalDamage === 0) return null;

  // Find the first source doing >50% of total damage
  const candidate = entries.find(([, tr]) => (tr.damageTaken ?? 0) / totalDamage > 0.5);
  if (!candidate) return null;

  const [bigHitterName] = candidate;
  const damage = candidate[1].damageTaken ?? 0;
  const damagePercent = Math.round((damage / totalDamage) * 100);

  // Look up timing from the combat log
  let sources = defeatTrackers.get(combatState.combatLog)?.sources;
  if (!sources) {
    sources = createSourceTracker();
    for (const entry of combatState.combatLog) sources.append(entry);
  }
  const source = sources.timings.get(bigHitterName);
  if (source && source.count >= 2 && source.frequent) return null;
  const timing = describeTimingPattern(source, sources.firstPositions.get(bigHitterName) ?? -1);

  return {
    headline: t(
      "The enemy's {technique} dealt {percent}% of their damage. Build your stance to defend it.",
      { technique: bigHitterName, percent: damagePercent.toString() },
    ),
    details: t(
      '{technique} was the biggest source of damage you took, accounting for {percent}% of all incoming damage.{timing} Add barrier, protection, or damage resistance to your stance to survive it.',
      {
        technique: bigHitterName,
        percent: damagePercent.toString(),
        timing: timing ? ' ' + timing : '',
      },
    ),
    category: 'suggestion',
  };
}
