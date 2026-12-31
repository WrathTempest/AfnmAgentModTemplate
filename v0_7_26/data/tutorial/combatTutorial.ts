import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import {
  beginRoundButton,
  combatSpeedButton,
  hpBar,
  pillButton,
  stanceTechniques,
} from './tutorialIds';

export const combatTutorial: Tutorial = {
  name: 'combatTutorial',
  contexts: [tutorialContexts.combat],
  autoStart: true,
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is the combat screen, where you and an opponent will battle for supremacy.',
    },
    {
      kind: 'general',
      description:
        'Combat is split up into rounds, where you and your opponent will take it in turns to execute one technique from your respective stances in priority order, until you have each exhausted your techniques and the round ends.',
    },
    {
      kind: 'describe',
      elementId: hpBar,
      description: 'This is your health. When it reaches 0, you are defeated.',
    },
    {
      kind: 'describe',
      elementId: hpBar,
      description:
        'Beneath it you can see your current barrier, a shield that some techniques and equipment will give you that will absorb damage before your health does. Gaining barrier over your maximum barrier has diminishing returns.',
    },
    {
      kind: 'describe',
      elementId: stanceTechniques,
      description:
        'This row beneath your health bar shows your current stance. These are the techniques you will use this round. You can hover them to see what they do. If you have an artefact, its techniques will appear under this too.',
    },
    {
      kind: 'describe',
      elementId: pillButton,
      description:
        'This button lets you consume pills or use items, and shows your current toxicity. Pills are powerful consumables that cost toxicity to consume and can turn the tide of combat. Toxicity resets between battles.',
    },
    {
      kind: 'describe',
      elementId: combatSpeedButton,
      description:
        'Use this button to change combat speed.',
    },
    {
      kind: 'describe',
      elementId: beginRoundButton,
      description:
        'Select a stance here to start the next round. Its techniques execute from left to right. You choose the stance, and individual techniques run automatically during the round.',
    },
  ],
};
