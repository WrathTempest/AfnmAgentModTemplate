import { RootState } from '../../..';
import { TextStep } from '../../../../types/event';
import { captureFlagVariables } from '../../../../util/eventHistoryText';

export const handleText = (
  state: RootState,
  nextEvent: TextStep,
  flags: Record<string, number>,
) => {
  state.gameEvent.textHistory.push({
    // Stored unresolved: resolveHistoryText translates it at render time so the
    // line follows the player's current language (issue #8447).
    text: captureFlagVariables(nextEvent.text, flags),
    sfx: nextEvent.sfx ?? 'Text',
  });
  // Narration darkens every present character in a multi-character scene.
  if (state.gameEvent.multiCharacters) {
    state.gameEvent.character = undefined;
  }
};
