import { Quest } from '../../types/quest';
import { peersMet } from './questFlags';

export const trialsEntered = 'trialsEntered';

export const trialBeastsBeaten = 'trialBeastsBeaten';
export const trialOfStrengthPassed = 'trialOfStrengthPassed';

export const trialRecipesCrafted = 'trialRecipesCrafted';
export const trialOfSkillPassed = 'trialOfSkillPassed';

export const trialsPassed = 'trialsPassed';

const TRIAL_BEAST_FIGHTS = 3;

export const trialsOfWorthinessQuest: Quest = {
  name: 'The Trials of Worthiness',
  description:
    'Reportedly, passing through the Trials of Worthiness can allow a disciple an audience with the First Elder.',
  category: 'main',
  failureCondition: 'realm > 1',
  steps: [
    {
      kind: 'condition',
      hint: 'Go to the First Mountain and enter the Trials of Worthiness.',
      completionCondition: trialsEntered,
    },
    {
      kind: 'condition',
      hint: 'Defeat the trials within the Trial of Strength.',
      completionCondition: trialOfStrengthPassed,
      progressBar: {
        flag: trialBeastsBeaten,
        target: TRIAL_BEAST_FIGHTS,
      },
    },
    {
      kind: 'condition',
      hint: 'Showcase your mastery by completing all the trial recipes within the Trial of Skill.',
      completionCondition: trialsPassed,
    },
    {
      kind: 'condition',
      hint: 'Ascend to the peak and speak with the First Elder.',
      completionCondition: peersMet,
    },
  ],
  rewards: [],
};
