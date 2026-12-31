/**
 * Flag names and manifestation-event IDs shared between manifestation event
 * authoring (writers) and `drainManifestationChoiceFlags` /
 * `triggerManifestationEvent` (readers). Kept here so writer and reader
 * cannot drift on the wire format.
 *
 * Wire format:
 *   MANIFESTATION_PENDING_ASPECT_*  = amount (integer, written by choice steps,
 *                                     drained into gainManifestationAspect)
 *   MANIFESTATION_SET_FOCUS         = MANIFESTATION_FOCUS_VALUE_* (encoded
 *                                     aspect, drained into setManifestationFocus)
 *
 * Each MANIFESTATION_EVENT_* constant is annotated with its specific literal
 * type (a member of the `ManifestationEventId` union in
 * src/types/breakthrough.ts). The narrow type is required so the constants
 * can be used as keys in `Record<ManifestationEventId, ...>` object literals.
 */

export const MANIFESTATION_PENDING_ASPECT_CREATIVITY = 'manifestation_pending_aspect_creativity';
export const MANIFESTATION_PENDING_ASPECT_EMPATHY = 'manifestation_pending_aspect_empathy';
export const MANIFESTATION_PENDING_ASPECT_AGENCY = 'manifestation_pending_aspect_agency';

export const MANIFESTATION_SET_FOCUS = 'manifestation_set_focus';

export const MANIFESTATION_FOCUS_VALUE_CREATIVITY = '1';
export const MANIFESTATION_FOCUS_VALUE_EMPATHY = '2';
export const MANIFESTATION_FOCUS_VALUE_AGENCY = '3';

export const MANIFESTATION_EVENT_BIRTH: 'manifestation_birth' = 'manifestation_birth';
export const MANIFESTATION_EVENT_ASPECT_FILLED_CREATIVITY: 'manifestation_aspect_filled_creativity' =
  'manifestation_aspect_filled_creativity';
export const MANIFESTATION_EVENT_ASPECT_FILLED_EMPATHY: 'manifestation_aspect_filled_empathy' =
  'manifestation_aspect_filled_empathy';
export const MANIFESTATION_EVENT_ASPECT_FILLED_AGENCY: 'manifestation_aspect_filled_agency' =
  'manifestation_aspect_filled_agency';
export const MANIFESTATION_EVENT_FOCUS_SELECTOR: 'manifestation_focus_selector' =
  'manifestation_focus_selector';
