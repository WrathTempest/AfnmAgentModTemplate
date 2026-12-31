import { RecordVoiceOver } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { triggerManifestationEvent } from '../../../store/slices/manifestation/manifestationEvents';
import { MANIFESTATION_EVENT_FOCUS_SELECTOR } from '../../../store/slices/manifestation/manifestationFlags';
import type { ManifestationState } from '../../../types/breakthrough';
import { t } from '../../../util/translation';
import type { SoundEffectName } from '../../../types/audio';

import type { CharacterInteraction } from './types';

/**
 * Add manifestation-specific interactions. The Talk button:
 *   - if a manifestation event is pending: shows the notify dot and fires
 *     that event on click;
 *   - otherwise: fires the focus-selector event so the player can change
 *     the manifestation's current focus aspect.
 */
export const addManifestationInteractions = (
  manifestation: ManifestationState,
  interactions: CharacterInteraction[],
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
): void => {
  const pendingId = manifestation.pendingEvent;
  interactions.push({
    name: t('Talk'),
    icon: RecordVoiceOver,
    onClick: () => {
      if (pendingId) {
        dispatch(triggerManifestationEvent(pendingId));
      } else {
        dispatch(triggerManifestationEvent(MANIFESTATION_EVENT_FOCUS_SELECTOR));
      }
      playSfx('ChangeTab');
    },
    disabled: false,
    tooltip: undefined,
    notify: !!pendingId,
  });
};
