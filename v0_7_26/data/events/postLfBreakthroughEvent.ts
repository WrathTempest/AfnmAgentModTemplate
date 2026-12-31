import { GameEvent, TriggeredEvent } from '../../types/event';
import { firstElderName } from '../characters/firstElder';
import { crossroadsShardRavine } from '../locations/bodyForging/crossroadsShardRavine';
import { nineMountainSectName } from '../locations/locationNames';
import { eldersOrigins } from '../quests/elderOrigins';
import { soulShardsUnlocked } from '../quests/questFlags';

const postLifeFlourishingBreakthroughEvent: GameEvent = {
  location: nineMountainSectName,
  steps: [
    {
      kind: 'text',
      text: `As you leave the cultivation chamber, you find the first elder sat outside, back to you, looking out over the mountains. He doesn't look back as you approach, but you can feel his attention on you nonetheless.`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      text: `"So, you have pushed into the realm of life itself." He says, his voice grave. "Congratulations."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Thank you, elder."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'smiling',
      text: `"No need for that, you are my peer now. An elder in all but name."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'weary',
      text: `He sighs, stands, and shuffles around to face you. "Things will be different now. Your strength... You are passing beyond what the sect can offer you. We have no missions, no tasks, for those of your level. The sixth mountain will give you a favour stipend, but beyond that... You will need to find your own way."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'smiling',
      text: `"But I did not sit out here for days to explain our economy to you. No, I wanted to talk about something else. <i>Show</i> you something else. Come." He gestures, and a disk manifests out of his spatial ring and he climbs aboard.`,
    },
    {
      kind: 'flag',
      flag: soulShardsUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'location',
      location: crossroadsShardRavine.name,
      updatePlayerLocation: true,
    },
    {
      kind: 'text',
      text: `Matching him, you flash into the sky atop your own mount. Together, you soar over the mountains, out through the glowing golden dome of the sect formations, and out to the east. Mere minutes and you are in the crossroads, a journey that decades ago would have taken you days.`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      text: `Landing on the ground, the elder gestures for you to match him then begins to shuffle off the beaten path and into the wilds, muttering all the while. "You have always had a strong qi sense. Stronger than most, and one I can see you have sharpened to perfection. Few ever develop their foundations to such a degree. Fools all."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'serious',
      text: `"But it is such dedication I need. The focus to push beyond the limits of our world. Here." He stops, and gestures at a small ravine.`,
    },
    {
      kind: 'text',
      text: `Peering in, you pause. Within floats a <shard>shard</shard>, a tear in reality that warps and shifts and distorts all around it.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What is it?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'thoughtful',
      text: `"That is a soul shard. A fragment of a lost cultivator." He pauses a moment. "A fragment of my creator."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'thoughtful',
      text: `"There are few remaining, out here. Scattered about the land, slowly rotting and fading and spewing out maddened mockeries as they do. You surely have seen more of its like, in your travels."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'sad',
      text: `"I wish to ask you a favour." He gestures at the <shard>shard</shard>. "This here is all that remains of my origin. My history. I wish... I wish to know how it ended. How it was, before the break. And if it can be mended."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"How?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'serious',
      text: `"You can pass within. Enter it, rebuild it. It is said that the founder did such tasks herself, as she rose in strength. Such an act, however, is dangerous. Few others of the requisite realm are willing to take on such a burden. I have been rejected more than once, over the years. You, however, have a disregard for danger that I have not seen in a long time. I think you may be able to do it."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Why can't you enter yourself?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'serious',
      text: `"As you know I have reached the peak of what my form can withstand. With my creator gone, my soul has no protections. Life Flourishing would shatter me, I know it as clear as day. No, my place is to guide those who can rise above me, to find the path forward. I have done what I can, and now it is time for you to do what you can."`,
    },
    {
      kind: 'quest',
      quest: eldersOrigins.name,
    },
    {
      kind: 'speech',
      character: firstElderName,
      text: `"Good luck."`,
    },
  ],
};

export const postLifeFlourishingBreakthroughEventTrigger: TriggeredEvent = {
  event: postLifeFlourishingBreakthroughEvent,
  name: 'postLifeFlourishingBreakthroughEvent',
  trigger: 'realm == lifeFlourishing',
  screens: ['location'],
  locations: [nineMountainSectName],
};
