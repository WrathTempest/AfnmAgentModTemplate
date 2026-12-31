import { visitCombatLogFields } from '../../combat/replayLog';
import { followerFlag } from '../../data/characters/followerFlag';
import { characterMap } from '../../data/characters/characters';
import { isDebugTournament } from '../../data/tournament/configs';
import { techniqueMap } from '../../data/techniques/techniques';
import type { CombatEntity } from '../../types/entity';
import type { TournamentSliceState } from '../../types/reduxState';
import { progenitorEchoes } from '../../data/monsters/progenitorEchoes/progenitorEchoes';
import { GENERATED_SECT_CHARACTER_PREFIX } from '../../util/sectWorldCharacters';
import { formationParts } from '../../data/items/combatConsumables/formationParts/formationParts';
import { itemMap } from '../../data/items/items';
import type { CombatLogEntry, CombatLogView, CurrentCombatState } from '../../types/combat';
import { realms } from '../../types/realm';
import { recordItemUse } from '../../util/activityMetrics';
import { addMetric, maxMetric, minMetric } from '../../util/playerMetrics';

const echoNames = new Set(progenitorEchoes.map((enemy) => enemy.name));

// Drawn tournament entrants and generated disciples carry a fresh ID per fighter.
function opponentKey(name: string, tournament: boolean) {
  if (tournament) return 'Tournament opponent';
  if (name.startsWith(GENERATED_SECT_CHARACTER_PREFIX)) return 'Sect disciple';
  if (name.startsWith('challenger_')) return 'Challenge board opponent';
  return name;
}

const formationNames = new Set(formationParts.map((item) => item.name));

export function playerTournamentFinalId(tournament: TournamentSliceState) {
  if (!tournament.tournamentId || isDebugTournament(tournament.tournamentId)) return undefined;
  const thirdPlace = tournament.thirdPlaceRound?.matches[0];
  if (thirdPlace?.isPlayer && !thirdPlace.victor) return undefined;
  const matches = tournament.currentRound?.matches;
  if (matches?.length !== 1) return undefined;
  const [match] = matches;
  return match.isPlayer && match.secondKey && !match.victor ? tournament.tournamentId : undefined;
}

function collectCompanions(player: CombatEntity | undefined, ids: Set<string>) {
  if (!player) return;
  for (const buff of player.buffs) {
    if (buff.companionId) {
      ids.add(buff.companionId);
    } else if (
      buff.flag === followerFlag &&
      buff.icon &&
      buff.combatImage?.position === 'companion'
    ) {
      // A fight already saved before companion IDs shipped still has the follower portrait.
      const matches = Object.values(characterMap).filter(
        (character) =>
          character.portrait === buff.icon ||
          character.imageOverride?.some((art) => art.portrait === buff.icon),
      );
      if (matches.length === 1) ids.add(matches[0].name);
    }
  }
  for (const member of [...(player.party ?? []), ...(player.fallenParty ?? [])]) {
    if (member.companionSpecies) ids.add(member.companionSpecies);
    else if (member.isCharacter && member.name && Object.hasOwn(characterMap, member.name)) {
      ids.add(member.name);
    }
  }
}

/** Consume each live log entry once. Replay, AI assessments and stance previews never enter here. */
export class CombatMetrics {
  private readonly companions = new Set<string>();
  private spar = false;
  private logOffset = 0;
  private lethalSource?: string;
  private started = false;
  private completed = false;

  update(
    state: CurrentCombatState,
    log: CombatLogView,
    tournament: boolean,
    finalId?: string,
    challenge?: 'postedSeal' | 'practice',
  ) {
    if (!state.player || this.completed) return;
    if (!this.started) {
      this.started = true;
      this.spar = !!state.isSpar;
      collectCompanions(state.playerState, this.companions);
      addMetric('battlesFought');
      if (state.trainingMode) addMetric('trainingBattles');
      if (challenge) addMetric(`challengeBoardBouts/${challenge}`);
      if (state.isSpar && !state.trainingMode && state.foughtEnemies[0]) {
        addMetric(`sparsByOpponent/${opponentKey(state.foughtEnemies[0].name, tournament)}`);
      }
    }
    if (this.logOffset < log.length) {
      visitCombatLogFields(log, this.logOffset, this.trackEntry);
      this.logOffset = log.length;
    }
    if (!state.combatState) return;
    this.completed = true;
    const outcome = state.defeatReason === 'flee' ? 'retreat' : state.combatState;
    addMetric(`battleOutcomes/${outcome}`);
    if (challenge) {
      addMetric(`challengeBoardOutcomes/${challenge}/${outcome}`);
      const realm = state.foughtEnemies[0]?.realm;
      if (challenge === 'postedSeal' && outcome === 'victory' && realm) {
        addMetric(`challengeBoardWinsByRealm/${realm}`);
        minMetric('fastestChallengeBoardVictoryRounds', state.roundNum);
      }
    }
    addMetric('combatRounds', state.roundNum);
    maxMetric('longestBattleRounds', state.roundNum);
    if (state.combatState === 'defeat') {
      if (tournament) addMetric('tournamentDefeats');
      if (echoNames.has(state.foughtEnemies[state.kills.length]?.name)) addMetric('echoDefeats');
      if (outcome === 'defeat' && this.lethalSource)
        addMetric(`lethalEffects/${this.lethalSource}`);
    }
    const stats = state.playerState?.stats;
    if (outcome === 'victory' && stats && stats.hp > 0 && stats.hp <= stats.maxhp * 0.05) {
      addMetric('winsBelowFivePercentHealth');
    }
    if (finalId && outcome !== 'retreat') {
      // Use the same end-of-fight HP and max HP that VictoryDialog passes to the bracket.
      const winner = outcome === 'victory' ? state.playerState : state.enemyState;
      if (winner && winner.stats.maxhp > 0) {
        const percent = Math.max(0, Math.min(100, (100 * winner.stats.hp) / winner.stats.maxhp));
        minMetric(`closestTournamentFinalWinnerHpPercent/${finalId}/${outcome}`, percent);
      }
    }
    if (state.trainingMode) return;
    if (outcome === 'victory') {
      collectCompanions(state.playerState, this.companions);
      for (const id of this.companions) addMetric(`companionVictories/${id}`);
    }

    for (const item of Object.values(state.pillTracking)) {
      addMetric(`combatItemsUsed/${item.name}`, item.stacks);
      if (formationNames.has(item.name)) addMetric('formationItemsUsed', item.stacks);
      recordItemUse({ name: item.name, kind: itemMap[item.name]?.kind ?? '' }, item.stacks);
    }
    if (this.spar) return;
    // Horde kills are recorded in encounter order, including kills before a defeat or retreat.
    for (const [index, kill] of state.kills.entries()) {
      const enemy = state.foughtEnemies[index];
      addMetric(`enemiesDefeated/${opponentKey(enemy?.name ?? kill.name, tournament)}`);
      if (!enemy) continue;
      addMetric(`defeatedByDifficulty/${enemy.difficulty}`);
      const gap = realms.indexOf(enemy.realm) - realms.indexOf(state.player.realm);
      if (gap > 0) {
        addMetric('higherRealmEnemiesDefeated');
        maxMetric('largestRealmGapDefeated', gap);
      }
    }
  }

  recordEntry = (entry: CombatLogEntry, index: number) => {
    if (!this.started || this.completed || index !== this.logOffset) return;
    this.trackEntry(entry.entity, entry.effects, entry.meta, entry.state);
    this.logOffset++;
  };

  private trackEntry = (
    entity: CombatLogEntry['entity'],
    effects: CombatLogEntry['effects'],
    meta: CombatLogEntry['meta'],
    state: CombatLogEntry['state'],
  ) => {
    if (this.lethalSource && state?.player && state.player.hp > 0) this.lethalSource = undefined;
    if (meta?.damageTarget === 'Player' && meta.lethalHit) this.lethalSource = effects?.source;
    if (meta?.damageTarget === 'Player' && meta.resolvedHit && entity !== 'Player') {
      addMetric('damageTaken', meta.resolvedHit);
      maxMetric('biggestHitTaken', meta.resolvedHit);
    }
    if (entity !== 'Player') return;
    if (meta?.executedTechnique) addMetric(`techniquesUsed/${meta.executedTechnique}`);
    if (meta?.failed) addMetric('techniqueFailures');
    if (!effects) return;
    if (
      meta?.resolvedHit &&
      (meta.damageTarget === 'Enemy' || meta.damageTarget === 'EnemyParty')
    ) {
      maxMetric('biggestHit', meta.resolvedHit);
      if (Object.hasOwn(techniqueMap, effects.source)) {
        maxMetric(`biggestTechniqueHit/${effects.source}`, meta.resolvedHit);
      }
      addMetric('damageDealt', meta.resolvedHit);
    }
    if (effects.healing && effects.healing > 0) maxMetric('biggestHeal', effects.healing);
    if (effects.barrier && effects.barrier > 0) maxMetric('biggestBarrier', effects.barrier);
    if (effects.temporaryHealth && effects.temporaryHealth > 0) {
      maxMetric('biggestTemporaryHealth', effects.temporaryHealth);
    }
  };
}
