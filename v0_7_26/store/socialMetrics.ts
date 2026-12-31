import type { UnknownAction } from '@reduxjs/toolkit';
import type { RootState } from './index';
import type { CharactersState } from '../types/reduxState';
import { addMetric, maxMetric, minMetric } from '../util/playerMetrics';
import { getAllPartyMembers, isCharacterInParty } from '../util/isCharacterInParty';
import { finishGuidanceTrial } from './slices/combatSlice';
import { addSectServiceOrder, markSectServiceCollected } from './slices/sectSlice';

function recordRelationships(before: CharactersState, after: CharactersState) {
  if (
    before.followingCharacter !== after.followingCharacter ||
    before.additionalFollowingCharacters !== after.additionalFollowingCharacters
  ) {
    const party = getAllPartyMembers(after);
    for (const { character } of party) {
      if (!isCharacterInParty(character, before)) addMetric('partyJoins/' + character);
    }
    if (party.length) maxMetric('largestTravelParty', party.length);
  }
  if (before.characterData === after.characterData) return;
  for (const name in after.characterData) {
    const prior = before.characterData[name];
    const current = after.characterData[name];
    if (current === prior) continue;
    if (current.aidBreakthroughCooldown > 0 && !(prior?.aidBreakthroughCooldown ?? 0))
      addMetric('companionBreakthroughAid/' + name);
    if (current.tradeCooldown > 0 && !(prior?.tradeCooldown ?? 0))
      addMetric('companionTrades/' + name);
    if (current.patrolCooldown > 0 && !(prior?.patrolCooldown ?? 0))
      addMetric('companionPatrolsStarted/' + name);
    if (current.challengeCooldown > 0 && !(prior?.challengeCooldown ?? 0))
      addMetric('companionChallengesStarted/' + name);
    const approval = current.approval - (prior?.approval ?? 0);
    if (approval > 0) addMetric('approvalGained/' + name, approval);
    if (approval < 0) addMetric('approvalLost/' + name, -approval);
    const gifts = (current.giftedKeys?.length ?? 0) - (prior?.giftedKeys?.length ?? 0);
    if (gifts > 0) addMetric('giftsGiven/' + name, gifts);
    const changedPath = current.relationshipPath !== prior?.relationshipPath;
    if (changedPath && current.relationshipPath)
      addMetric('relationshipPaths/' + name + '/' + current.relationshipPath);
    const ranks = current.relationshipIndex - (changedPath ? 0 : (prior?.relationshipIndex ?? 0));
    if (ranks > 0) addMetric('relationshipRanks/' + name, ranks);
  }
}

export function recordSocialMetrics(before: RootState, after: RootState, action: UnknownAction) {
  if (before.characters !== after.characters)
    recordRelationships(before.characters, after.characters);
  if (before.sect.services !== after.sect.services) {
    if (addSectServiceOrder.match(action)) {
      const order = action.payload;
      addMetric('sectServiceRequests/' + order.kind);
      addMetric('sectServiceFavour/' + order.kind, order.cost);
      if (order.kind === 'commissionCrafting')
        addMetric('sectCommissionAttempts/' + order.recipeName, order.attempts);
    }
    if (markSectServiceCollected.match(action)) {
      const order = after.sect.services?.find((entry) => entry.id === action.payload.serviceId);
      if (order?.status === 'collected') {
        addMetric('sectServiceCollections/' + order.kind);
        if (order.outcome) addMetric('sectServiceOutcomes/' + order.outcome);
        if (order.kind === 'materialRequest' && order.deliveredQuantity)
          addMetric('sectMaterialsDelivered/' + order.itemName, order.deliveredQuantity);
      }
    }
  }
  if (before.sect.promotionTournaments !== after.sect.promotionTournaments) {
    for (const card of after.sect.promotionTournaments ?? []) {
      if (!card.resolvedAt || !card.playerParticipated) continue;
      const prior = before.sect.promotionTournaments?.find((entry) => entry.id === card.id);
      if (prior?.resolvedAt) continue;
      addMetric('sectPromotionTournamentsEntered/' + card.ruleId);
      if (card.playerPlacement && card.playerPlacement > 0)
        minMetric('bestSectPromotionPlacement/' + card.ruleId, card.playerPlacement);
    }
  }
  if (finishGuidanceTrial.match(action)) {
    const trial = after.combat.pendingGuidanceTrial;
    if (before.combat.pendingGuidanceTrial?.won !== undefined || trial?.won === undefined) return;
    addMetric('guidanceTrialResults/' + (trial.won ? 'victory' : 'defeat'));
    const target = after.quests.quests.find((quest) => quest.name === trial.questName)?.guidance;
    if (target && trial.won) {
      addMetric('guidancePuppetsDefeated/' + target.puppetId);
      maxMetric('highestGuidancePuppetTier', target.targetTier);
      if (action.payload.performance.rounds > 0)
        minMetric('fastestGuidanceVictoryRounds', action.payload.performance.rounds);
    }
  }
}
