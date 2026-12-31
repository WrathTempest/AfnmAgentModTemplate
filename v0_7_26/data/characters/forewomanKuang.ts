import { advancingPalm } from '../battleArts/fist/warCadence/advancingPalm';
import { gatheringPalm } from '../battleArts/fist/warCadence/specials/gatheringPalm';
import { fieldDressing } from '../battleArts/none/utility/fieldDressing';
import { goldenBeastDescent } from '../battleArts/fist/finisher/goldenBeastDescent';
import { lastBreath } from '../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../types/character';

// Art prompt: 1woman, solo female character, only one person, middle-aged xianxia mine forewoman, natural adult proportions, muscular compact build, medium tan skin, black hair in a practical high knot, scarred cheek, hard impatient stare, hands-on-hips idle pose, sleeveless dark teal work robe over a rust-brown wrap shirt, heavy leather tool belt, reinforced bracers, short split skirt over fitted trousers, sturdy wrapped boots
import image from '../../assets/npc/forewomanKuang.png';
import forewomanKuangOfferingPose from '../../assets/npc/forewomanKuang-offering.png';
import forewomanKuangPointingPose from '../../assets/npc/forewomanKuang-pointing.png';
import forewomanKuangShoutingPose from '../../assets/npc/forewomanKuang-shouting.png';
import forewomanKuangShruggingPose from '../../assets/npc/forewomanKuang-shrugging.png';
import forewomanKuangSmilingPose from '../../assets/npc/forewomanKuang-smiling.png';
import forewomanKuangStartledPose from '../../assets/npc/forewomanKuang-startled.png';
import forewomanKuangSternPose from '../../assets/npc/forewomanKuang-stern.png';
import forewomanKuangWearyPose from '../../assets/npc/forewomanKuang-weary.png';
import { spiritOreMineName } from '../locations/locationNames';
import { forewomanKuangSpokenTo } from '../quests/questFlags';
import { getMineDepth } from '../../util/getMineDepth';
import { theShadowDisciple } from '../quests/theShadowDisciple';
import { forewomanKuangName } from './characterNames';
import portraitAsset from '../../assets/npc/forewomanKuangPortrait.png';
import { forewomanForgingGuidanceUnlocked } from '../flags/unlockFlags';

const shadowDiscipleQuestGiven = 'shadowDiscipleQuestGiven';

export const forewomanKuang: Character = {
  battleLoadout: {
    martial: advancingPalm,
    special: gatheringPalm,
    utility: fieldDressing,
    finisher: goldenBeastDescent,
    lifesaving: lastBreath,
  },
  gender: 'female',
  name: forewomanKuangName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'coreDisciple',
    rankProgression: 'fixed',
    position: 'Mine Forewoman',
  },
  condition: `${forewomanKuangSpokenTo} || ${forewomanForgingGuidanceUnlocked}`,
  bio: "The forewoman managing the Yinying Mine of the Nine Mountain Sect. For a great many years she has battled the shadows that live within that accursed place, guiding disciples to form their own tunnels down and quelling the worst of the shadow-spawn that push up from below. Tough and uncompromising, does not suffer fools and is quick to say as much. She refers to disciples as 'lichens'.",
  image: image,
  poses: {
    offering: forewomanKuangOfferingPose,
    pointing: forewomanKuangPointingPose,
    shouting: forewomanKuangShoutingPose,
    shrugging: forewomanKuangShruggingPose,
    smiling: forewomanKuangSmilingPose,
    startled: forewomanKuangStartledPose,
    stern: forewomanKuangSternPose,
    weary: forewomanKuangWearyPose,
  },
  portrait: portraitAsset,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Middle',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'smiling',
                      text: `"Well well." She looks you up and down once, slowly. "Back again. How can I help you?"`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'smiling',
                      text: `"Well well, if it isn't the lichen themselves. How can I help you?"`,
                    },
                  ],
                },
                {
                  condition: 'realm >= meridianOpening',
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'smiling',
                      text: `"Well well, if it isn't the little lichen themselves. How can I help you?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'smiling',
                      text: `"Well well, if it isn't our little prodigy themselves. How can I help you?"`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Any advice on delving the mine?"`,
                  showCondition: `realm >= meridianOpening`,
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      text: `"Hmm, advice on delving. The answer to that is really what you want out of it. To get Resonating Silver, you will want to dig down till you reach the border of the Qi Condensation (III) Early strata, then dig out horizontally to either side. If you just want metals for crafting, maybe sticking to a higher strata would prove more beneficial. The deeper you go, however, the more chance there is of running into truly valuable rewards, so that is where I personally would focus my efforts."`,
                    },
                  ],
                },
                {
                  text: `"Nothing for now"`,
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      text: `"See you around then."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: `mineDepth >= ${getMineDepth(
            'meridianOpening',
            'Late',
          )} && ${shadowDiscipleQuestGiven} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'speech',
              character: forewomanKuangName,
              pose: 'smiling',
              text: `"Well well, if it isn't the little lichen themselves. A real delver now too, or so I've been told. How are you finding the Yinying depths?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Frightening"`,
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'smiling',
                      text: `"An honest answer, I respect that." The tough woman says, nodding approvingly. "It is those that lose that caution that are inevitably taken by the shadows, and a damned shame it is at that."`,
                    },
                  ],
                },
                {
                  text: `"Exciting"`,
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'smiling',
                      text: `"As it should be! The things you can find down there, the riches, the secrets." She grins fiercely. "Why, it sends a shiver down my spine. The thrill of uncovering something new is why we put our lives at risk, after all."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: forewomanKuangName,
              pose: 'stern',
              text: `"That attitude is exactly why you are the best {boy/girl} for a job of mine. Come, follow."`,
            },
            {
              kind: 'text',
              text: 'She leads you through the winding tunnels of the upper mine, far deeper than you have wandered before. As you walk, you pass dozens of tunnels entrances, each marked like the one assigned to you, but looking far older and more worn.',
            },
            {
              kind: 'speech',
              character: forewomanKuangName,
              pose: 'stern',
              text: `"We're getting into old territory here." Forewoman Kuang says, noticing your gaze. "Most of the disciples these tunnels belonged to are core disciples of the sect now, or even elders in a couple of cases. But those aren't what we are here for."`,
            },
            {
              kind: 'text',
              text: 'She rounds a corner, then stops and gestures to something just out of sight.',
            },
            {
              kind: 'speech',
              character: forewomanKuangName,
              text: `"That is."`,
            },
            {
              kind: 'text',
              text: "A wall of black smoke fills the end of the corridor, oozing out of an entrance indistinguishable from any of those you'd passed in the last half hour. The smoke presses up against an invisible barrier, presumably produced by the arc of formations inscribed into the rock, moving with an almost-living manner as it probes for any crack in the seal.",
            },
            {
              kind: 'speech',
              character: forewomanKuangName,
              pose: 'weary',
              text: `"Not a pretty sight, is it." Forewoman Kuang says with a sigh. "That is the result of someone delving too deeply and too greedily, without taking the proper precautions. I need someone to go in, fight their way to the disciple that caused this, and end them. Any questions?"`,
            },
            {
              kind: 'label',
              label: 'questions',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"End them? Not rescue them?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'stern',
                      text: `"There won't be anything left of the disciple to rescue, just a hungry shadow, wearing what remains of their skin. Besides, the shadows you see here, this thick, will be coming from them. If we don't destroy the physical form it's using, we won't be able to stop it."`,
                    },
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      text: `"Any other questions?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'questions',
                    },
                  ],
                },
                {
                  text: `"Why don't you do it?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'stern',
                      text: `"That's not how the sect operates. If the elders, or the core disciples, just solved every problem with their overwhelming power, then none of those of a lesser realm would face the challenges they need to advance. Hardship hones talent, and the sect always needs more of that."`,
                    },
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'shrugging',
                      text: `"Which I guess is a long-winded way of saying, it ain't my problem to solve."`,
                    },
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      text: `"Any other questions?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'questions',
                    },
                  ],
                },
                {
                  text: `"What am I likely to face down there?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      pose: 'weary',
                      text: `"Shadows, shadows, and more shadows. A whole host of them, I'd wager. Then, at the deepest point, the stupid disciple who caused all this. If you work careful though, you should be able to clear a path through the shadows that won't close for a while, giving you a chance to rest before you face the creature at the end. Taking a shadow beast of this strength down won't be easy."`,
                    },
                    {
                      kind: 'speech',
                      character: forewomanKuangName,
                      text: `"Any other questions?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'questions',
                    },
                  ],
                },
                {
                  text: 'No questions',
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: forewomanKuangName,
              pose: 'smiling',
              text: `"That's what I like to hear!" She says, clapping you on the shoulder painfully. "The formations will hold the shadows up here for a time, so there is no need to rush. Take it slow, and make sure you come back alive. I don't want the next disciple I send down to be facing your reanimated corpse alongside the one already down there. Good luck."`,
            },
            {
              kind: 'flag',
              flag: shadowDiscipleQuestGiven,
              value: '1',
              global: true,
            },
            {
              kind: 'quest',
              quest: theShadowDisciple.name,
            },
          ],
        },
      ],
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          location: spiritOreMineName,
          condition: '1',
        },
      ],
    },
  ],
};
