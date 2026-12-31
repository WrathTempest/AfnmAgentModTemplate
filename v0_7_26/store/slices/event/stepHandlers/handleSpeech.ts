import { RootState } from '../../..';
import { SpeechStep } from '../../../../types/event';
import { captureFlagVariables } from '../../../../util/eventHistoryText';
import { battlePartyDiscipleActor } from '../../../../data/sect/sectEventDiscipleActors';
import { genericMaleCultivator } from '../../../../data/characters/genericMaleCultivator1';
import { getSectBattleRoster } from '../../../../battle/sectRoster';
import { getGeneratedSectCharacterName } from '../../../../util/sectWorldCharacters';
import { prepareEventBattle } from './handleBattle';

export const handleSpeech = (
  state: RootState,
  nextEvent: SpeechStep,
  flags: Record<string, number>,
) => {
  let character = nextEvent.character;
  if (character === battlePartyDiscipleActor) {
    const steps = state.gameEvent.eventStepStack.at(-1);
    const index = state.gameEvent.indexStack.at(-1) ?? 0;
    const battle = steps?.slice(index + 1).find((step) => step.kind === 'battle');
    if (battle) {
      if (!state.gameEvent.battleParty) {
        const assignment = prepareEventBattle(state, battle);
        const roster =
          assignment.roster ??
          getSectBattleRoster(state.sect, state.characters, flags).filter((entry) =>
            assignment.rosterIds.includes(entry.id),
          );
        const generatedIds = new Set(state.sect.disciples.map((disciple) => disciple.id));
        const disciples = roster.filter((entry) => generatedIds.has(entry.id));
        const candidates = disciples.length ? disciples : roster;
        const speaker = candidates[Math.floor(Math.random() * candidates.length)];
        state.gameEvent.battleParty = {
          assignment,
          character: speaker
            ? generatedIds.has(speaker.id)
              ? getGeneratedSectCharacterName(speaker.id)
              : speaker.sourceId
            : genericMaleCultivator.name,
        };
      }
      character = state.gameEvent.battleParty.character;
    } else {
      character = genericMaleCultivator.name;
    }
  }
  state.gameEvent.textHistory.push({
    // Stored unresolved: resolveHistoryText translates it at render time so the
    // line follows the player's current language (issue #8447).
    text: captureFlagVariables(nextEvent.text, flags),
    sfx: 'Speech',
    character,
    pose: nextEvent.pose,
    nameOverride: nextEvent.nameOverride,
    hideRealm: nextEvent.hideRealm,
  });
  state.gameEvent.character = character;
  state.gameEvent.poseOverrides = undefined;
  // In a multi-character scene, show the speaker on their side (the side then
  // displays whoever spoke most recently). A speaker in neither group wipes the
  // scene and returns to single-character display.
  let multi = state.gameEvent.multiCharacters;
  if (multi) {
    state.gameEvent.multiCharacters = { ...multi };
    multi = state.gameEvent.multiCharacters;

    if (multi.left.includes(character)) {
      multi.leftShown = character;
    } else if (multi.right.includes(character)) {
      multi.rightShown = character;
    } else {
      state.gameEvent.multiCharacters = undefined;
    }
  }
};
