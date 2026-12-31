import { tr } from '../../util/translation';
import { GameEvent, TriggeredEvent } from '../../types';
import { firstElderName } from '../characters/firstElder';
import { forewomanKuang } from '../characters/forewomanKuang';
import {
  forewomanForgingGuidanceUnlocked,
  forgingElderGuidanceUnlocked,
} from '../flags/unlockFlags';
import {
  liangTiaoVillageName,
  nineMountainSectName,
  spiritOreMineName,
  xiDianOutpostName,
} from '../locations/locationNames';
import { peersMet } from '../quests/questFlags';

const forewomanForgingGuidance: GameEvent = {
  location: spiritOreMineName,
  steps: [
    {
      kind: 'text',
      text: `As you arrive to the mines you watch in awe as a group of four disciples simultaneously light a torch like object in front of a cave mouth. Despite the bright light, the shadows within hardly recede, leaving you baffled.`,
    },
    {
      kind: 'text',
      text: `You notice the disciples start getting anxious before a muscular woman walks over and lights another of those torches. Only then does the shadow lose out to the light and fall back into the cave.`,
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'weary',
      text: `"What a nuisance, another disciple who slacked on their duties and let it get this bad. <i><b>You</b></i> and <i><b>you</b></i>. Get in there and take care of the shadows, otherwise it will propagate further and be a real nuisance."`,
    },
    {
      kind: 'text',
      text: `The two disciples she pointed at go white, look at each other, and then back at the shadows.`,
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'shouting',
      text: `"Did I stutter? Get moving!"`,
    },
    {
      kind: 'text',
      text: `With a jump, they bow deeply, before stepping together into the darkness.`,
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      text: `"They know they'll get rewarded for this, so why complain? More and more of these spineless disciples come here and these accidents happen because of them..." She says while turning from the cave before noticing you.`,
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'startled',
      text: `"A fresh little liche-- Hmm? No, you don't even qualify as a lichen, what are you doing here?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: tr('"The {char_firstElder} sent me"', { char_firstElder: firstElderName }),
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      text: tr(
        `"Oh, our <i>new prodigy</i> is it? The {char_firstElder} seemed impressed, but you look like you are still wet behind the ears."`,
        { char_firstElder: firstElderName },
      ),
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'shrugging',
      text: `"If you are here for advice, sure, I can give it to you, but I'm busy. So, unless you'd like to clear a few tasks off my plate, you can come back in say... 20 years? I might have some time then."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: tr('"But the {char_firstElder}..."', { char_firstElder: firstElderName }),
          children: [
            {
              kind: 'speech',
              character: forewomanKuang.name,
              pose: 'stern',
              text: tr(
                `"But the {char_firstElder} what? He may be an elder, but that doesn't change the fact that I'm constantly dealing with the life and deaths of dozens of disciples daily. Do you think us <info>Core Disciples</info> live such carefree lives?"`,
                { char_firstElder: firstElderName },
              ),
            },
            {
              kind: 'speech',
              character: forewomanKuang.name,
              pose: 'stern',
              text: `"If you don't want to help, then get out of here, I've got a lot to do."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Whatever it is, I'll try to help"`,
                  children: [
                    {
                      kind: 'speech',
                      character: forewomanKuang.name,
                      pose: 'shrugging',
                      text: `"Hmph, should've just said that from the start..."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: `"What do you need help with?"`,
          children: [
            {
              kind: 'speech',
              character: forewomanKuang.name,
              pose: 'smiling',
              text: `"An industrious one, are ya? Excellent."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'weary',
      text: `"Unfortunately, many disciples don't make it down here. Be it sudden flare ups, biting off more than they can chew, or losing their way, I can't even count the number of disciples who have never returned from the depths. But it is my job to keep the tunnels lit, to recover those who can be recovered, as well as arrange someone to inform the families of those we have truly lost."`,
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'offering',
      text: `Thats where you come in. Take these directions. <i>You</i> can help me handle this... latest outbreak." She gestures at the tunnel leading into blackness. "We need to inform the parents, call back the disciple who neglected this mine, and then repair the failing formation. Get it done with speed and efficiency, and I'll pass on what I know about body forging to you."`,
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'offering',
      text: tr(
        `She hands you a sealed envelope and two folded papers. "The disciple who died, his parents live at {loc_xiDianOutpost}. Take them the report and the sect's compensation letter. Tell them what happened, and give them time to ask their questions."`,
        { loc_xiDianOutpost: xiDianOutpostName },
      ),
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'stern',
      text: tr(
        `"Then find the lazy disciple lodging at {loc_liangTiaoVillage}. His name and address are on the summons. He's let the shadows build up in his tunnel while he enjoys his leave. Tell him to report to me with his flares. I'll supervise the clearing myself."`,
        { loc_liangTiaoVillage: liangTiaoVillageName },
      ),
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      text: tr(
        `"The last paper is a requisition for formation repairs. Take it to the crafting hall at the sect and get someone assigned to the work. The channels around the tunnel need repairing before we can use it again."`,
        { loc_nineMountainSect: nineMountainSectName },
      ),
    },
    {
      kind: 'flag',
      flag: peersMet,
      value: `${peersMet} + 1`,
      global: true,
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'stern',
      text: `"And be quick about it, otherwise I may be too busy when you get back."`,
    },
  ],
  onCompleteFlags: [
    {
      flag: forewomanForgingGuidanceUnlocked,
      value: 1,
    },
  ],
};

export const forewomanForgingGuidanceTrigger: TriggeredEvent = {
  event: forewomanForgingGuidance,
  name: 'forewomanForgingGuidanceTrigger',
  trigger: `${forgingElderGuidanceUnlocked} == 1 && ${forewomanForgingGuidanceUnlocked} == 0 && realm == 1`,
  screens: ['location'],
  locations: [spiritOreMineName],
};
