import { TalkCharacterInteraction } from '../../../../types/character';
import { moHaolangName } from '../moHaolangFlags';

export const moHaolangInteraction5: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `You find ${moHaolangName} resting. Based on the damage to his robes it seems he's recuperating after a battle at a fallen star.`,
    },
    {
      kind: 'speech',
      character: moHaolangName,
      pose: 'smiling',
      text: `"Hmph, {forename}, good to see you. What do you need?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I've crossed into Life Flourishing."`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: moHaolangName,
              text: `"Hmph. At least one of you listened. The fallen stars are growing worse, and now there is one more cultivator in this region strong enough to pull people out alive." Mo Haolang eases his weight back. "Don't make me regret the praise."`,
            },
          ],
        },
        {
          text: `"Any advice on progressing through the Meridian Opening realm?"`,
          showCondition: 'realm == 2',
          children: [
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'stern',
              text: `"What are you, my disciple? It's been a long time since my time has been wasted on something you can ask anyone."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              text: `"But, I need you strong enough to dive into those regions I mentioned so helping you is helping me, I suppose. Open the channels through your forged body and choose your awakening paths carefully. Build on the strengths you actually use."`,
            },
          ],
        },
        {
          text: `"Any advice on progressing through the Qi Condensation realm?"`,
          showCondition: 'realm == 3',
          children: [
            {
              kind: 'speech',
              character: moHaolangName,
              text: `"Plenty of regions to still enter, and you want to break through already?"`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'weary',
              text: `"I'll just find someone else then, you focus on quickly getting stronger. These other raiders are only concerned with themselves, if you would hurry up, maybe there'd be one more helping save lives."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'pointing',
              text: `"Go and find yourself a vessel to house condensated qi. After that it's simply choosing a droplet art that matches your cultivation path. Be it one that excels at droplet capacity for more explosive combat, or ease of condensation to return to your peak faster."`,
            },
          ],
        },
        {
          text: `"Any advice on progressing through the Core Formation realm?"`,
          showCondition: 'realm == 4',
          children: [
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'startled',
              condition: 'numCompressions < 3',
              text: `"You're progressing far too quickly, but your foundation is sloppy. At this rate you'll burn out long before you're useful."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'thoughtful',
              condition: 'numCompressions >= 3 && numCompressions < 9',
              text: `"You're progressing far too quickly, but your foundation is firm, this doesn't make any sense. At this rate you might catch up and be useful in time."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'startled',
              condition: 'numCompressions >= 9',
              text: `"You're progressing far too quickly. Your core is dense enough that any cultivator below <name>Pillar Creation</name> would do well to study you, and yet you're still going further. At this rate you might catch up and be useful in time."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              text: `"As for advice, find locations to compress your core as dense as you can. I haven't bothered to check, but I've heard rumors of an altar within the depths of the <name>Feiteng Lake</name>. If that doesn't work, go ask your sect elders, if they didn't have any your sect would have long since been wiped from this world."`,
            },
          ],
        },
        {
          text: `"Any advice on progressing through the Pillar Creation realm?"`,
          showCondition: 'realm == 5',
          children: [
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'smiling',
              text: `"You've come far. When we had met you were just a junior I had no hope for."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              text: `"As for the next realm, <name>Life Flourishing</name> requires an extremely stable foundation. <name>Life Flourishing</name> cultivators are in a race against time, and a deadly race at that. You've had to have come across at least one person who has touched the boundary of <name>World Shaping</name>. I hope things went well for them."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'stern',
              text: `"Its a far greater personal danger upon becoming a <name>Life Flourishing</name> cultivator. That bastard force will try to corrupt anything, especially your <name>life</name> and the <name>pillar</name> you erect within yourself. That <name>pillar</name> is the foundation for all your progress going forward, with it compromised, you're screwed."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'stern',
              text: `"Without a stable <name>pillar</name> the firmament will have a major advantage. There is a serious risk involved with going beyond <name>Pillar Creation</name>, and its why you see many cowardly powers preventing too many of their own from attempting it."`,
            },
          ],
        },
        {
          text: 'Nothing for now',
          children: [
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'angry',
              text: `"Bah, don't waste my time... And take care of yourself."`,
            },
          ],
        },
      ],
    },
  ],
};
