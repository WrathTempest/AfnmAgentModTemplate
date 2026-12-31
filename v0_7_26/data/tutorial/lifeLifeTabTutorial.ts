import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types';
import {
  lifeSpeciesSlots,
  lifeEssenceSlots,
  lifeEvokeButton,
  lifeStanceButton,
  lifeManifestButton,
} from './tutorialIds';

export const lifeLifeTabTutorial: Tutorial = {
  name: 'lifeLifeTabTutorial',
  autoStart: true,
  contexts: [tutorialContexts.lifeLife],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description: 'Here you can combine species into a figment of life.',
    },
    {
      kind: 'general',
      description:
        'A figment can fight by your side, combat the firmament, and be manifested to wander the world.',
    },
    {
      kind: 'describe',
      elementId: lifeSpeciesSlots,
      description:
        'A primary and secondary species can be selected for the figment. The figment will then have all of the techniques and passives from both species.',
    },
    {
      kind: 'describe',
      elementId: lifeEssenceSlots,
      description:
        'Additionally, up to 9 essences can be slotted to further customize the figment. Each essence adds further techniques and passives. Essences must first be unlocked before they can be assigned, but once assigned can be reused on any figment.',
    },
    {
      kind: 'describe',
      elementId: lifeEvokeButton,
      description:
        'You can evoke a figment to make it fight beside you in combat. Any figment you have created can be evoked, and the evoked figment can be changed at any time. Figments are re-summoned anew for each fight with full health.',
    },
    {
      kind: 'describe',
      elementId: lifeStanceButton,
      description:
        'The figments stances can be changed here. You can also change the currently evoked figments stance from the stances tab even when not within your soul world.',
    },
    {
      kind: 'describe',
      elementId: lifeManifestButton,
      description:
        'Once a figment is developed enough, you can manifest it into the world. This will also allow it to combat incursions that occur within your soul world. When combatting an incursion, the evoked figment fights beside the manifested one, and both can be configured independently.',
    },
    {
      kind: 'general',
      description: 'Evolve species, combine them into figments, and develop the perfect lifeform.',
    },
  ],
};
