import { nightweavingRay } from '../../battleArts/celestial/lunarShroud/nightweavingRay';
import { moonMirror } from '../../battleArts/celestial/lunarShroud/specials/moonMirror';
import { cleansingBreath } from '../../battleArts/none/utility/cleansingBreath';
import { eclipseDominion } from '../../battleArts/celestial/finisher/eclipseDominion';
import { desperateEvasion } from '../../battleArts/none/lifesaving/desperateEvasion';
import { Character, CharacterRelationshipDefinition } from '../../../types/character';
import { silverMothNestName } from '../../locations/locationNames';
import { suLianhuaStory } from './roamingSeniorFlags';

// Art prompt: 1woman, solo female character, only one person, adult xianxia celestial cultivator, full body, natural adult proportions, tall graceful build, warm luminous skin, extremely long black hair loosely tied back with a lotus-shaped gold hairpin, calm dark eyes, serene compassionate expression, open symmetrical idle pose with both hands lowered and palms outward, flowing pearl-white and champagne-gold robes, delicate sunburst collar, translucent moth-like celestial wings, layered silk streamers, gold slippers, restrained warm halo
import image from '../../../assets/npc/suLianhua.png';
import suLianhuaAngryPose from '../../../assets/npc/suLianhua-angry.png';
import suLianhuaBowingPose from '../../../assets/npc/suLianhua-bowing.png';
import suLianhuaExaminingPose from '../../../assets/npc/suLianhua-examining.png';
import suLianhuaPointingPose from '../../../assets/npc/suLianhua-pointing.png';
import suLianhuaSternPose from '../../../assets/npc/suLianhua-stern.png';
import suLianhuaThoughtfulPose from '../../../assets/npc/suLianhua-thoughtful.png';
import portraitAsset from '../../../assets/npc/suLianhuaPortrait.png';

export const suLianhuaName = 'Su Lianhua';

const visitingSenior: CharacterRelationshipDefinition = {
  requiredApproval: 0,
  relationshipCategory: 'Neutral',
  name: 'Neutral',
  tooltip:
    'A Life Flourishing cultivator studying how her silver moths respond to unfamiliar qi and danger.',
};

const unexpectedInfluence: CharacterRelationshipDefinition = {
  requiredApproval: 0,
  relationshipCategory: 'Special',
  name: 'Under Observation',
  tooltip: 'Su Lianhua is willing to accompany you so her moths can encounter more of Linghe.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: suLianhuaName,
        text: `Silver moths gather inside the rings around Su Lianhua's arms. "The brood is ready. Take us somewhere worth observing."`,
      },
    ],
    duration: 2,
    buff: {
      canStack: false,
      stats: undefined,
      tooltip:
        "Every third technique's damage, barrier, healing, and temporary health are increased by <num>50%</num>.",
      initialState: {
        techniques: '0',
      },
      beforeTechniqueEffects: [
        {
          kind: 'setState',
          key: 'techniques',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'techniques + 1',
          },
          mode: 'set',
        },
      ],
      techniqueAmplifierEffects: [
        {
          trigger: {
            kind: 'condition',
            condition: 'techniques >= 3',
          },
          amplifier: {
            stat: undefined,
            value: 1.5,
          },
          appliesTo: ['damage', 'barrier', 'heal', 'tempHealth'],
        },
      ],
      afterTechniqueEffects: [
        {
          kind: 'setState',
          key: 'techniques',
          condition: {
            kind: 'condition',
            condition: 'techniques >= 3',
          },
          value: {
            value: 0,
            stat: undefined,
          },
          mode: 'set',
        },
      ],
      stacks: 1,
    },
    craftingBuff: {
      canStack: false,
      stats: undefined,
      tooltip:
        'Every third crafting action increases the completion and perfection it provides by <num>50%</num>.',
      effects: [],
      craftingEffectInterceptors: [
        {
          trigger: {
            kind: 'condition',
            condition: 'step % 3 == 2 && amount > 0',
          },
          modifier: { kind: 'multiply', value: 1.5 },
          appliesTo: ['completion', 'perfection'],
        },
      ],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 6,
    dissolveParty: [
      {
        kind: 'speech',
        character: suLianhuaName,
        text: `Su Lianhua draws the travelling moths into her brass rings. "I have enough to examine. You will find me at the nest when I require another journey."`,
      },
      {
        kind: 'text',
        text: 'The rings rise around Su Lianhua and spread into a white disc beneath her feet. Silver wings flash above the road as the disc carries her into the sky.',
      },
    ],
    supportsJoiningParty: true,
  },
};

export const suLianhua: Character = {
  battleLoadout: {
    martial: nightweavingRay,
    special: moonMirror,
    utility: cleansingBreath,
    finisher: eclipseDominion,
    lifesaving: desperateEvasion,
  },
  name: suLianhuaName,
  gender: 'female',
  allegiance: undefined,
  bio: 'An imperious Life Flourishing celestial cultivator studying a brood of silver-winged moths brought through the brass rings around her arms. She exposes them to the qi, predators, and storms of Linghe, then records how their behaviour changes.',
  condition: `${suLianhuaStory} >= 5`,
  definitions: [
    {
      kind: 'companion',
      condition: '1',
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      stats: [],
      encounters: [],
      talkInteraction: [
        {
          condition: `${suLianhuaStory} == 5`,
          event: [
            {
              kind: 'speech',
              character: suLianhuaName,
              text: `Several silver moths leave Su Lianhua's rings as you approach. "They have rested long enough. I am ready to travel when you are."`,
            },
          ],
        },
      ],
      locations: [
        {
          kind: 'static',
          condition: `${suLianhuaStory} >= 1`,
          location: silverMothNestName,
        },
      ],
    },
  ],
  relationship: [visitingSenior, unexpectedInfluence],
  image,
  poses: {
    angry: suLianhuaAngryPose,
    bowing: suLianhuaBowingPose,
    examining: suLianhuaExaminingPose,
    pointing: suLianhuaPointingPose,
    stern: suLianhuaSternPose,
    thoughtful: suLianhuaThoughtfulPose,
  },
  portrait: portraitAsset,
  imageScale: 1,
};
