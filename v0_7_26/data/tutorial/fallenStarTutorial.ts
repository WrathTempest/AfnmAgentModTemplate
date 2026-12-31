import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import {
  fallenStarDebuffs,
  fallenStarRaidButton,
  fallenStarRaidParty,
  fallenStarRewardSplit,
  fallenStarRewardTier,
  fallenStarThreat,
} from './tutorialIds';

export const fallenStarTutorial: Tutorial = {
  name: 'fallenStarTutorial',
  autoStart: true,
  contexts: [tutorialContexts.fallenStar],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is a Fallen Star. Here you can take on a wave of deadly beasts to acquire the treasures that have fallen from the heavens.',
    },
    {
      kind: 'describe',
      elementId: fallenStarThreat,
      description:
        'When a star first falls, it is at 100% threat level. As time passes more star raiders will arrive to raid the star, reducing its threat. The star will vanish then the threat reaches 0%.',
    },
    {
      kind: 'click',
      elementId: fallenStarRaidButton,
      description: 'Click here to start a raid.',
    },
    {
      kind: 'describe',
      elementId: fallenStarRewardTier,
      description:
        'Here you can see the current reward tier of raiding the star. This will drop as the threat level drops, so raiding the star when it has first landed will yield the best rewards.',
    },
    {
      kind: 'describe',
      elementId: fallenStarDebuffs,
      description:
        'Here are the buffs the beasts within the Fallen Star will gain. As the threat level decreases these buffs will be removed one by one, as the beasts grow weaker outside the firmament.',
    },
    {
      kind: 'describe',
      elementId: fallenStarRaidParty,
      description:
        'Here you can see the other cultivators at this star, and invite them to join your raid party. Each provides powerful buffs to you during the raid, so choose your companions wisely. The number of other raiders available will increase as the threat level drops.',
    },
    {
      kind: 'describe',
      elementId: fallenStarRewardSplit,
      description:
        'Each companion you add to the raid party will take a share of the rewards. Here you can see how much you personally will receive with your current party setup.',
    },
    {
      kind: 'general',
      description:
        'Fallen Stars are filled with powerful treasures. Work together with your fellow cultivators to defeat the beasts within and claim the rewards that await you.',
    },
  ],
};
