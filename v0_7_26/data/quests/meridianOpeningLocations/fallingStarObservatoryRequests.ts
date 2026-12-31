import { createFetchQuest } from '../../../util/missionHallHelpers';
import { createHuntQuest, createPackQuest } from '../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { createZiLiangQuestBoardEncounter } from '../../characters/ziLiang/questBoardEncounters/questBoardEncounter';
import { createAeiMaQuestBoardEncounter } from '../../characters/aeiMa/questBoardEncounters/questBoardEncounter';
import { tr } from '../../../util/translation';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  starDrapedPeakName,
  theAscentName,
} from '../../locations/locationNames';
import { fuyun } from '../../monsters/meridianOpening/fuyun';
import { quijian } from '../../monsters/meridianOpening/quijian';
import { shanwonui } from '../../monsters/meridianOpening/shanwonui';
import { xuanBian } from '../../monsters/meridianOpening/xuanBian';

export const xuanbianPack = createPackQuest(
  xuanBian,
  theAscentName,
  'A particularly large flock of Xuan Bian has been spotted on The Ascent, threatening to block the easiest route that supplies can take up here. Go down there and wipe them out before that can happen.',
  'The shrill screeching of the Xuan Bian is easy to follow, the heavy beating of wings filling the air as you approach. Then, one of their numbers bursts through the mists.',
  getNumericReward(450, 'meridianOpening', 'Middle'),
  1,
  fallingStarObservatoryName,
  'exalted',
);

export const shanwonuiAlpha = createHuntQuest(
  shanwonui,
  theAscentName,
  'A massive specimen of a Shanwonui has fixed itself over one of the paths up The Ascent, and all efforts to urge it to move have failed. We need that path opened, so go down there and slay it.',
  'A huge shell blocks the precarious path ahead of you, affixed to the rock wall with the strange adhesive constantly leaking from it. You raise your weapons and step forward, only violence will clear the way once more.',
  getNumericReward(450, 'meridianOpening', 'Middle'),
  1,
  fallingStarObservatoryName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('meridianOpening'),
    createAeiMaQuestBoardEncounter('meridianOpening'),
  ],
);

export const fuyunAlpha = createHuntQuest(
  fuyun,
  starDrapedPeakName,
  'Fuyun are one of the most dangerous threats of the Star Draped Peak, but thankfully they stay up there, soaking in the heavenly light. Reports have come in, however, of one that has absorbed enough qi to potentially wander further down. That would be a devastating even, so slay it before it can venture out.',
  'A huge glowing rock slowly swells in the air in the distance, filled with the heavenly radiance of the stars. Then, without warning, it crashes to the ground, the shockwaves sending you stumbling. That must be the Fuyun, and such power surely means it is close to leaving its domain. You must slay it now.',
  getNumericReward(500, 'meridianOpening', 'Late'),
  1,
  fallingStarObservatoryName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('meridianOpening'),
    createAeiMaQuestBoardEncounter('meridianOpening'),
  ],
);

export const quijianAlpha = createHuntQuest(
  quijian,
  starDrapedPeakName,
  'Quijian leave devastation in their wake, the corrupt starlight they spill out causing those exposed to wither and die. A particularly strong one has reportedly been spotted, so slay it before it can grow any more threatening.',
  'The heavenly choir that accompanies a Quijian is closer to a roar around this engorged specimen. Then standing near it causes a strange nausea to rise within you, threatening to keel you over before you can raise a finger. It is evidently already too dangerous to be allowed to live.',
  getNumericReward(500, 'meridianOpening', 'Late'),
  1,
  fallingStarObservatoryName,
  'exalted',
  [
    createZiLiangQuestBoardEncounter('meridianOpening'),
    createAeiMaQuestBoardEncounter('meridianOpening'),
  ],
);

export const crystalDelivery = createFetchQuest(
  `Delivery: Feiteng Lens`,
  'The great telescopes used by the Observatory to keep the land safe use lenses produced from the crystals of the Feiteng Lake. Deliver more.',
  crystalShoreName,
  tr('Go to the {location} and pick up a Crystal Lens.', { location: crystalShoreName }),
  [
    {
      kind: 'text',
      text: 'A man is waiting for you at the collection point, and hands you a carefully wrapped box.',
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'stern',
      text: `"Be careful with that, its fragile and precious. Shards of the Crystal Shore rarely form sheets of a size suitable to fashion a lens. Get it to the Falling Star Observatory as fast as you can."`,
    },
  ],
  fallingStarObservatoryName,
  tr('Go to the {location} and deliver the Crystal Lens.', {
    location: fallingStarObservatoryName,
  }),
  [
    {
      kind: 'text',
      text: 'The astronomer-engineer at the workshop accepts the wrapped parcel from you gratefully, handing you a pouch of spirit stones in return.',
    },
  ],
  getNumericReward(450, 'meridianOpening', 'Late'),
  1,
  fallingStarObservatoryName,
  'exalted',
);

export const fallingStarObservatoryRequests = [
  xuanbianPack,
  shanwonuiAlpha,
  fuyunAlpha,
  quijianAlpha,
  crystalDelivery,
];
