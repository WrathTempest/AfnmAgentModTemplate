import { Quest } from '../../types/quest';
import { suLianhuaStudyQuestName } from '../characters/roamingSeniors/roamingSeniorFlags';
import {
  suLianhuaConclusion,
  suLianhuaFirstSelection,
  suLianhuaSecondSelection,
  suLianhuaThirdSelection,
} from '../events/suLianhuaStory';

export const suLianhuaStudyQuest: Quest = {
  name: suLianhuaStudyQuestName,
  description:
    'Su Lianhua has brought a brood of silver moths through her brass rings. She will hold three selections for lower-realm cultivators while she studies how the moths respond to Linghe.',
  category: 'side',
  steps: [
    {
      kind: 'wait',
      months: 12,
      hint: 'Wait while the silver moths live in Linghe for at least a year.',
    },
    {
      kind: 'event',
      hint: 'Attend the Meridian Opening selection at the <loc>Silver Moth Nest</loc>.',
      event: suLianhuaFirstSelection,
    },
    {
      kind: 'wait',
      months: 24,
      hint: 'Wait at least two years for Su Lianhua to prepare the next trial.',
    },
    {
      kind: 'event',
      hint: 'Attend the Qi Condensation selection at the <loc>Silver Moth Nest</loc>.',
      event: suLianhuaSecondSelection,
    },
    {
      kind: 'wait',
      months: 36,
      hint: 'Wait at least three years for Su Lianhua to prepare the final trial.',
    },
    {
      kind: 'event',
      hint: 'Attend the Core Formation selection at the <loc>Silver Moth Nest</loc>.',
      event: suLianhuaThirdSelection,
    },
    {
      kind: 'wait',
      months: 12,
      hint: 'Wait at least one year while Su Lianhua studies the results of the final trial.',
    },
    {
      kind: 'event',
      hint: "See the result of Su Lianhua's work at the <loc>Silver Moth Nest</loc>.",
      event: suLianhuaConclusion,
    },
  ],
  rewards: [],
};

export const suLianhuaQuests = [suLianhuaStudyQuest];
