import { handleExpeditionCompanionEvents } from './stepHandlers/handleExpeditionCompanionEvents';
import { RootState } from '../..';
import { evalExp } from '../../../util/evalExpNoFloor';
import { getFlags } from '../../../util/getFlags';
import { getGlobalModFlags } from '../../../util/globalModFlags';
import { handleChangeScreen } from './stepHandlers/handleChangeScreen';
import { handleCompressCore } from './stepHandlers/handleCompressCore';
import { handleClearTeamUp } from './stepHandlers/handleClearTeamUp';
import { handleTeamUp } from './stepHandlers/handleTeamUp';
import { handleCraftingTeamUp } from './stepHandlers/handleCraftingTeamUp';
import { handleTournament } from './stepHandlers/handleTournament';
import { handleCraftSkill } from './stepHandlers/handleCraftSkill';
import { handleAdvanceMysticalRegion } from './stepHandlers/handleAdvanceMysticalRegion';
import { handleAuction } from './stepHandlers/handleAuction';
import { handleMarkCalendarEventComplete } from './stepHandlers/handleMarkCalendarEventComplete';
import { handleUpdateCharacterDefinition } from './stepHandlers/handleUpdateCharacterDefinition';
import { handleMarkGifted } from './stepHandlers/handleMarkGifted';
import { handleProgressRelationship } from './stepHandlers/handleProgressRelationship';
import { handleSelectRelationshipPath } from './stepHandlers/handleSelectRelationshipPath';
import { handleApproval } from './stepHandlers/handleApproval';
import { handleAnalytics } from './stepHandlers/handleAnalytics';
import { handlePassTime } from './stepHandlers/handlePassTime';
import { handleChangeHp } from './stepHandlers/handleChangeHp';
import { handleMarkDidEncounter } from './stepHandlers/handleMarkDidEncounter';
import { handleMarkBeatCharacter } from './stepHandlers/handleMarkBeatCharacter';
import { handleFightCharacter } from './stepHandlers/handleFightCharacter';
import { handleCraftWithCharacter } from './stepHandlers/handleCraftWithCharacter';
import { handleTradeWithCharacter } from './stepHandlers/handleTradeWithCharacter';
import { handleTalkToCharacter } from './stepHandlers/handleTalkToCharacter';
import { handleUnlockTechnique } from './stepHandlers/handleUnlockTechnique';
import { handleUnlockAuctionTechnique } from './stepHandlers/handleUnlockAuctionTechnique';
import { handleUnlockCraftingTechnique } from './stepHandlers/handleUnlockCraftingTechnique';
import { handleGotoLabel } from './stepHandlers/handleGotoLabel';
import { handleLabel } from './stepHandlers/handleLabel';
import { handleClearCharacter } from './stepHandlers/handleClearCharacter';
import { handleSetCharacter } from './stepHandlers/handleSetCharacter';
import { handlePose } from './stepHandlers/handlePose';
import { handleSetMultiCharacter } from './stepHandlers/handleSetMultiCharacter';
import { handleUnlockAltar } from './stepHandlers/handleUnlockAltar';
import { handleUnlockLocation } from './stepHandlers/handleUnlockLocation';
import { handleQi } from './stepHandlers/handleQi';
import { handleReputation } from './stepHandlers/handleReputation';
import { handleDestiny } from './stepHandlers/handleDestiny';
import { handleFavour } from './stepHandlers/handleFavour';
import { handleMoney } from './stepHandlers/handleMoney';
import { handleQuest } from './stepHandlers/handleQuest';
import { handleReplaceItem } from './stepHandlers/handleReplaceItem';
import { handleRemoveItem } from './stepHandlers/handleRemoveItem';
import { handleDropItem } from './stepHandlers/handleDropItem';
import { handleAddMultipleItem } from './stepHandlers/handleAddMultipleItem';
import { handleAddItem } from './stepHandlers/handleAddItem';
import { handleDisplayAddItem } from './stepHandlers/handleDisplayAddItem';
import { handleDisplayRemoveItem } from './stepHandlers/handleDisplayRemoveItem';
import { handleLocation } from './stepHandlers/handleLocation';
import { handleConsumeBuff } from './stepHandlers/handleConsumeBuff';
import { handleCreateBuff } from './stepHandlers/handleCreateBuff';
import { handleExit } from './stepHandlers/handleExit';
import { handleFlag } from './stepHandlers/handleFlag';
import { handleQuestRewardMultiplier } from './stepHandlers/handleQuestRewardMultiplier';
import { handleConditional } from './stepHandlers/handleConditional';
import { handleRankReactiveDialogue } from './stepHandlers/handleRankReactiveDialogue';
import { handleCrafting } from './stepHandlers/handleCrafting';
import { handleCombat } from './stepHandlers/handleCombat';
import { handleBattle } from './stepHandlers/handleBattle';
import { handleSpeech } from './stepHandlers/handleSpeech';
import { handleText } from './stepHandlers/handleText';
import { EventStep } from '../../../types/event';
import type { GameEventState } from '../../../types/reduxState';
import { handleDualCultivation } from './stepHandlers/handleDualCultivation';
import { handleChangeBGM } from './stepHandlers/handleChangeBGM';
import { handleClearChangeBGM } from './stepHandlers/handleClearChangeBGM';
import { handleAddGuildApproval } from './stepHandlers/handleAddGuildApproval';
import { handleAdvanceGuildRank } from './stepHandlers/handleAdvanceGuildRank';
import { handleAdvanceSectRank } from './stepHandlers/handleAdvanceSectRank';
import { handleOverridePlayerRealm } from './stepHandlers/handleOverridePlayerRealm';
import { handleSetContentRealmOverride } from './stepHandlers/handleSetContentRealmOverride';
import { handleSetAidbreakthroughCooldown } from './stepHandlers/handleSetAidbreakthroughCooldown';
import { handleStoneCutting } from './stepHandlers/handleStoneCutting';
import { handleFormationPuzzle } from './stepHandlers/handleFormationPuzzle';
import { handleSpawnMapEvent } from './stepHandlers/handleSpawnMapEvent';
import { handleSchoolBiasedDrop } from './stepHandlers/handleSchoolBiasedDrop';
import { handleAddFollower } from './stepHandlers/handleAddFollower';
import { handleBreakParty } from './stepHandlers/handleBreakParty';
import { handleAddRecipe } from './stepHandlers/handleAddRecipe';
import { handleChangePhysicalStat } from './stepHandlers/handleChangePhysicalStat';
import { handleChangeSocialStat } from './stepHandlers/handleChangeSocialStat';
import { handleAddManual } from './stepHandlers/handleAddManual';
import { handleLearnNpcStances } from './stepHandlers/handleLearnNpcStances';
import { handleSetTradeCooldown } from './stepHandlers/handleSetTradeCooldown';
import { handleSetPatrolCooldown } from './stepHandlers/handleSetPatrolCooldown';
import { handleSetCustomCooldown } from './stepHandlers/handleSetCustomCooldown';
import { handleStatus } from './stepHandlers/handleStatus';
import { handleInstability } from './stepHandlers/handleInstability';
import { handleEndExpedition } from './stepHandlers/handleEndExpedition';
import { handleAddToFound } from './stepHandlers/handleAddToFound';
import { handleAddToExtracted } from './stepHandlers/handleAddToExtracted';
import { handleIncreasePillarSlots } from './stepHandlers/handleIncreasePillarSlots';

const getNextStep = (state: GameEventState): EventStep | undefined => {
  while (state.eventStepStack.length > 0) {
    const index = state.indexStack[state.indexStack.length - 1];

    if (index >= state.eventStepStack[state.eventStepStack.length - 1].length) {
      state.eventStepStack.pop();
      state.indexStack.pop();
      continue;
    }

    return state.eventStepStack[state.eventStepStack.length - 1][index];
  }
};

const endMessageGroup = (state: GameEventState, force = false): void => {
  if (state.messageGroupDepth <= 0) {
    return;
  }

  if (state.messageGroupDepth > 1 && !force) {
    state.messageGroupDepth -= 1;
    return;
  }

  const groupStart = state.messageGroupStart ?? state.textHistory.length;
  const groupId = state.nextMessageGroupId;
  for (const historyItem of state.textHistory.slice(groupStart)) {
    historyItem.messageGroupId = groupId;
  }
  state.messageGroupDepth = 0;
  state.messageGroupStart = undefined;
};

const MESSAGE_GROUP_BOUNDARY_KINDS = new Set<EventStep['kind']>([
  'choice',
  'combat',
  'battle',
  'crafting',
  'tradeWithCharacter',
  'addToExtracted',
  'fightCharacter',
  'craftWithCharacter',
  'dualCultivation',
  'tournament',
  'stoneCutting',
  'formationPuzzle',
  'auction',
  'giveItem',
  'raiseHiddenPotential',
  'studyItem',
  'oreExtractor',
  'addFollower',
  'changeScreen',
  'exit',
]);

export const doSingleAdvance = (state: RootState, mode: 'advance' | 'lookahead' = 'advance') => {
  while (true) {
    if (state.gameEvent.messageGroupAwaitingInteraction) {
      break;
    }

    const nextEvent = getNextStep(state.gameEvent);
    if (!nextEvent) {
      break;
    }

    const flags = getFlags(state, getGlobalModFlags());

    if (nextEvent?.condition && !evalExp(nextEvent?.condition, flags)) {
      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;
      continue;
    }

    if (state.gameEvent.messageGroupDepth > 0 && MESSAGE_GROUP_BOUNDARY_KINDS.has(nextEvent.kind)) {
      console.error(
        `Message group reached interactive step "${nextEvent.kind}" before its endGroup marker.`,
      );
      endMessageGroup(state.gameEvent, true);
      if (nextEvent.kind !== 'choice') {
        state.gameEvent.messageGroupAwaitingInteraction = true;
        break;
      }
    }

    // Lookahead only commits a choice or the end of the event. Leave a fight
    // at its current index so the real advance prepares the encounter once.
    if (
      mode === 'lookahead' &&
      (nextEvent.kind === 'combat' || nextEvent.kind === 'fightCharacter')
    ) {
      break;
    }

    const location = state.gameEvent.locationOverride ?? state.location.current;

    let needsAdvance = false;
    switch (nextEvent.kind) {
      case 'text':
        handleText(state, nextEvent, flags);
        break;
      case 'speech':
        handleSpeech(state, nextEvent, flags);
        break;
      case 'startGroup':
        if ((state.gameEvent.messageGroupDepth ?? 0) === 0) {
          state.gameEvent.messageGroupStart = state.gameEvent.textHistory.length;
          state.gameEvent.nextMessageGroupId = (state.gameEvent.nextMessageGroupId ?? 0) + 1;
        }
        state.gameEvent.messageGroupDepth = (state.gameEvent.messageGroupDepth ?? 0) + 1;
        break;
      case 'endGroup': {
        const hadOpenGroup = state.gameEvent.messageGroupDepth > 0;
        endMessageGroup(state.gameEvent);
        if (hadOpenGroup) {
          state.gameEvent.messageGroupAwaitingInteraction = true;
        }
        break;
      }
      case 'combat':
        handleCombat(state, nextEvent, flags);
        break;
      case 'battle':
        handleBattle(state, nextEvent);
        break;
      case 'crafting':
        handleCrafting(state, nextEvent);
        break;
      case 'choice':
        // No action needed
        break;
      case 'conditional':
        needsAdvance = handleConditional(state, nextEvent, flags);
        break;
      case 'rankReactiveDialogue':
        needsAdvance = handleRankReactiveDialogue(state, nextEvent, flags);
        break;
      case 'flag':
        needsAdvance = handleFlag(state, nextEvent, flags);
        break;
      case 'questRewardMultiplier':
        needsAdvance = handleQuestRewardMultiplier(state, nextEvent);
        break;
      case 'status':
        needsAdvance = handleStatus(state, nextEvent);
        break;
      case 'clearStatus':
        state.gameEvent.statusDisplay = undefined;
        needsAdvance = true;
        break;
      case 'exit':
        handleExit(state, nextEvent);
        break;
      case 'createBuff':
        handleCreateBuff(state, nextEvent, flags);
        break;
      case 'consumeBuff':
        needsAdvance = handleConsumeBuff(state, nextEvent, flags);
        break;
      case 'location':
        needsAdvance = handleLocation(state, nextEvent);
        break;
      case 'addItem':
        needsAdvance = handleAddItem(state, nextEvent, flags);
        break;
      case 'addMultipleItem':
        needsAdvance = handleAddMultipleItem(state, nextEvent, flags);
        break;
      case 'dropItem':
        handleDropItem(state, nextEvent, flags);
        break;
      case 'schoolBiasedDrop':
        needsAdvance = handleSchoolBiasedDrop(state, nextEvent, flags);
        break;
      case 'removeItem':
        handleRemoveItem(state, nextEvent, flags);
        break;
      case 'displayAddItem':
        handleDisplayAddItem(state, nextEvent);
        break;
      case 'displayRemoveItem':
        handleDisplayRemoveItem(state, nextEvent);
        break;
      case 'replaceItem':
        handleReplaceItem(state, nextEvent);
        break;
      case 'quest':
        handleQuest(state, nextEvent);
        break;
      case 'money':
        handleMoney(state, nextEvent, flags);
        break;
      case 'favour':
        handleFavour(state, nextEvent, flags);
        break;
      case 'destiny':
        needsAdvance = handleDestiny(state, nextEvent);
        break;
      case 'reputation':
        handleReputation(state, nextEvent, flags);
        break;
      case 'qi':
        handleQi(state, nextEvent, flags);
        break;
      case 'unlockLocation':
        handleUnlockLocation(state, nextEvent);
        break;
      case 'unlockAltar':
        handleUnlockAltar(state);
        break;
      case 'setCharacter':
        needsAdvance = handleSetCharacter(state, nextEvent);
        break;
      case 'pose':
        needsAdvance = handlePose(state, nextEvent);
        break;
      case 'setMultiCharacter':
        needsAdvance = handleSetMultiCharacter(state, nextEvent);
        break;
      case 'clearCharacter':
        needsAdvance = handleClearCharacter(state);
        break;
      case 'label':
        needsAdvance = handleLabel(state, nextEvent);
        break;
      case 'gotoLabel':
        needsAdvance = handleGotoLabel(state, nextEvent);
        break;
      case 'unlockCraftingTechnique':
        needsAdvance = handleUnlockCraftingTechnique(state, nextEvent);
        break;
      case 'unlockTechnique':
        needsAdvance = handleUnlockTechnique(state, nextEvent);
        break;
      case 'unlockAuctionTechnique':
        needsAdvance = handleUnlockAuctionTechnique(state, nextEvent);
        break;
      case 'addRecipe':
        needsAdvance = handleAddRecipe(state, nextEvent);
        break;
      case 'addManual':
        needsAdvance = handleAddManual(state, nextEvent);
        break;
      case 'learnNpcStances':
        needsAdvance = handleLearnNpcStances(state, nextEvent);
        break;
      case 'talkToCharacter':
        needsAdvance = handleTalkToCharacter(state, nextEvent, flags, location);
        break;
      case 'tradeWithCharacter':
        handleTradeWithCharacter(state, nextEvent);
        break;
      case 'craftWithCharacter':
        handleCraftWithCharacter(state, nextEvent);
        break;
      case 'fightCharacter':
        handleFightCharacter(state, nextEvent, flags);
        break;
      case 'markBeatCharacter':
        needsAdvance = handleMarkBeatCharacter(state, nextEvent);
        break;
      case 'markDidEncounter':
        needsAdvance = handleMarkDidEncounter(state, nextEvent);
        break;
      case 'changeHp':
        handleChangeHp(state, nextEvent, flags);
        break;
      case 'passTime':
        handlePassTime(state, nextEvent, flags);
        break;
      case 'analytics':
        needsAdvance = handleAnalytics(state, nextEvent, flags);
        break;
      case 'approval':
        handleApproval(state, nextEvent, flags);
        break;
      case 'progressRelationship':
        handleProgressRelationship(state, nextEvent);
        break;
      case 'selectRelationshipPath':
        handleSelectRelationshipPath(state, nextEvent);
        break;
      case 'markGifted':
        needsAdvance = handleMarkGifted(state, nextEvent);
        break;
      case 'updateCharacterDefinition':
        needsAdvance = handleUpdateCharacterDefinition(state, nextEvent, flags);
        break;
      case 'markCalendarEventComplete':
        needsAdvance = handleMarkCalendarEventComplete(state, nextEvent);
        break;
      case 'auction':
        handleAuction(state, nextEvent, flags);
        break;
      case 'advanceMysticalRegion':
        needsAdvance = handleAdvanceMysticalRegion(state, nextEvent);
        break;
      case 'craftSkill':
        handleCraftSkill(state, nextEvent, flags);
        break;
      case 'changePhysicalStat':
        handleChangePhysicalStat(state, nextEvent, flags);
        break;
      case 'changeSocialStat':
        handleChangeSocialStat(state, nextEvent, flags);
        break;
      case 'tournament':
        needsAdvance = handleTournament(state, nextEvent, flags);
        break;
      case 'teamUp':
        needsAdvance = handleTeamUp(state, nextEvent);
        break;
      case 'craftingTeamUp':
        needsAdvance = handleCraftingTeamUp(state, nextEvent);
        break;
      case 'addFollower':
        needsAdvance = handleAddFollower(state, nextEvent);
        break;
      case 'breakParty':
        needsAdvance = handleBreakParty(state, nextEvent.character);
        break;
      case 'clearTeamUp':
        needsAdvance = handleClearTeamUp(state);
        break;
      case 'compressCore':
        handleCompressCore(state);
        break;
      case 'changeScreen':
        needsAdvance = handleChangeScreen(state, nextEvent);
        break;
      case 'dualCultivation':
        handleDualCultivation(state, nextEvent);
        break;
      case 'changeBGM':
        handleChangeBGM(state, nextEvent.bgm);
        needsAdvance = true;
        break;
      case 'clearChangeBGM':
        handleClearChangeBGM(state);
        needsAdvance = true;
        break;
      case 'addGuildApproval':
        handleAddGuildApproval(state, nextEvent, flags);
        break;
      case 'advanceGuildRank':
        handleAdvanceGuildRank(state, nextEvent);
        break;
      case 'advanceSectRank':
        needsAdvance = handleAdvanceSectRank(state, nextEvent);
        break;
      case 'overridePlayerRealm':
        handleOverridePlayerRealm(state, nextEvent);
        break;
      case 'setContentRealmOverride':
        handleSetContentRealmOverride(state, nextEvent);
        break;
      case 'setAidBreakthroughCooldown':
        handleSetAidbreakthroughCooldown(state, nextEvent, flags);
        needsAdvance = true;
        break;
      case 'increasePillarSlots':
        // Reward handler pushes the gold line and stops here so the player
        // sees the message and clicks Continue themselves (issue #7364).
        handleIncreasePillarSlots(state, nextEvent, flags);
        break;
      case 'stoneCutting':
        handleStoneCutting(state, nextEvent, flags);
        break;
      case 'formationPuzzle':
        needsAdvance = handleFormationPuzzle(state, nextEvent);
        break;
      case 'spawnMapEvent':
        needsAdvance = handleSpawnMapEvent(state, nextEvent, flags);
        break;
      case 'instability':
        handleInstability(state);
        break;
      case 'expeditionCompanionEvents':
        needsAdvance = handleExpeditionCompanionEvents(state, nextEvent.phase);
        break;
      case 'endExpedition':
        needsAdvance = handleEndExpedition(state, nextEvent, flags);
        break;
      case 'addToFound':
        handleAddToFound(state, nextEvent);
        break;
      case 'addToExtracted':
        handleAddToExtracted(state, nextEvent);
        break;
      case 'giveItem':
        break;
      case 'raiseHiddenPotential':
        break;
      case 'studyItem':
        break;
      case 'oreExtractor':
        break;
      case 'setTradeCooldown':
        needsAdvance = handleSetTradeCooldown(state, nextEvent);
        break;
      case 'setPatrolCooldown':
        needsAdvance = handleSetPatrolCooldown(state, nextEvent);
        break;
      case 'setCustomCooldown':
        needsAdvance = handleSetCustomCooldown(state, nextEvent);
        break;
      default:
        // Unrecognised step kind. This happens when a save was made on an
        // older build that still had a step kind since removed (e.g. the
        // old altar cooldown step). Skip it rather than soft-locking the
        // event, which would otherwise stall here forever.
        needsAdvance = true;
        break;
    }

    // Group control steps and ordinary steps continue in the same advance.
    // Interactive steps close the group above and retain their normal pause.
    if (
      nextEvent.kind === 'endGroup' ||
      (state.gameEvent.messageGroupDepth > 0 && !MESSAGE_GROUP_BOUNDARY_KINDS.has(nextEvent.kind))
    ) {
      needsAdvance = true;
    }

    if (!needsAdvance) {
      break;
    } else {
      state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;
    }
  }
};
