import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import {
  dualCultivationEnergy,
  dualCultivationPain,
  dualCultivationSatisfaction,
  dualCultivationTechniqueList,
  dualCultivationTraits,
} from './tutorialIds';

export const dualCultivationTutorial: Tutorial = {
  name: 'dualCultivation',
  autoStart: true,
  contexts: [tutorialContexts.dualCultivation],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        "This is the Dual Cultivation screen, where you will endeavour to meld your qi with your partner's in a way that fully satisfies you both.",
    },
    {
      kind: 'describe',
      elementId: dualCultivationSatisfaction,
      description:
        "Here you can see your partner's current satisfaction. Fill this to full to complete the dual cultivation session. Each turn you do not increase satisfaction, it will drop by 10.",
    },
    {
      kind: 'describe',
      elementId: dualCultivationPain,
      description:
        'This bar shows how much more pain your partner can tolerate. It drains as pain builds. If pain exceeds their threshold, your partner loses satisfaction each turn.',
    },
    {
      kind: 'describe',
      elementId: dualCultivationTraits,
      description:
        "Here you can see your partner's traits. Check these to see what likes or dislikes they have, and what techniques they will respond best to.",
    },
    {
      kind: 'describe',
      elementId: dualCultivationEnergy,
      description:
        'Here you can see your remaining energy. Each technique you use will consume energy, and if you run out, you will fail the session.',
    },
    {
      kind: 'describe',
      elementId: dualCultivationTechniqueList,
      description:
        'Here are your currently learned intimate techniques. Use these to bring your partner to complete satisfaction.',
    },
  ],
};
