import { GameEvent, TriggeredEvent } from '../../types/event';
import { announcer } from '../characters/announcer';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { lingxiGianName, lingxiGianUnlocked } from '../characters/lingxiGian/lingxiGianFlags';
import { shiaoGianName } from '../characters/shiaoGian/shiaoGianFlags';
import { lingxi3Recipe } from '../items/recipes/misc/lingxiRecipes';
import { shenHendaCityName, shenHendaCityStreetName } from '../locations/locationNames';
import {
  shiaoGianShenHendaHarrassmentCounter,
  shiaoGianShenHendaHarrassmentMonth,
} from '../quests/questFlags';

const lingxiGianIntroductionFlag = 'lingxiGianIntroductionFlag';
const lingxiGianIntroductionMonth = 'lingxiGianIntroductionMonth';

const lingxiIntroduction1Event: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `You are walking through the bustling streets of the city, when a familiar sneering voice draws your attention. You look around, instantly spotting the back of Shiao Gian's head as he stands beside a beautiful young woman, wringing his hands in frustration. His expression holds a strange reverence as he gazes at her, and you can't help but pause to eavesdrop on their conversation.`,
    },
    { kind: 'setMultiCharacter', left: [lingxiGianName], right: [shiaoGianName] },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'worried',
      text: `"Lingxi, dear sister, please. You have to help me here. This upstart, they're insulting our house in front of everyone! Dragging the Gian name through the muck. You have to do something!"`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `"I have to do nothing, <i>dear brother</i>." She spits back, her voice cold. "You have brought this upon yourself. I will not be cleaning up your messes for you."`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'worried',
      text: `"B-but, you're the best. You can win, as you always do. You have to help me, Lingxi. You have to!"`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'angry',
      text: `"I'm not your servant, nor your attack dog to settle whatever your latest squabble is." She flicks her hair back over her shoulder. "If you really think this is a threat to the family, take it to father."`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'worried',
      text: `"Y-you know I can't." Shiao Gian stammers, his voice filled with fear. "He'll be so angry. You know how he gets. Though... maybe you could ask him instead...?"`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `Lingxi's gaze grows even colder. "No, and you should know better than to even suggest that. We may share a father, but our mothers leave us with very different statuses. The fact you can waltz around the city with that little bodyguard of yours, laden with the finest family talismans, is proof. If I disgraced the family like that..." A grim smile twitches the corner of her mouth. "Well, I sure would not be here today."`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'afraid',
      text: `"Oh I... I'm sorry, dear sister. I overstepped." Shiao Gian hangs his head, almost seeming genuinely contrite. "I'll..."`,
    },
    {
      kind: 'text',
      text: "Turning away from Lingxi, Shiao Gian's eyes flick across the surrounding crowds, before settling on you. Whatever he was about to say dies on his lips, the expression of remorse instantly morphing into fury.",
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'worried',
      text: `"Y-you! H-how dare you listen in on a private conversation! You... you... you commoner!" Shiao Gian stammers, his face red with anger. "See! It's {him/her}! Always causing trouble! Always trying to ruin me!"`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `"Shiao, shut up." Lingxi's voice is cold and commanding, and Shiao Gian instantly falls silent, his eyes wide. "I am not going to be involved in this, do you understand? Now, I'm going to be late to my tournament, so I will take my leave. Goodbye."`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      text: `"Disciple." She murmurs as she passes you, her voice barely above a whisper, before slipping away into the crowd.`,
    },
    {
      kind: 'flag',
      flag: lingxiGianIntroductionFlag,
      value: '1',
      global: true,
    },
    { kind: 'setCharacter', character: shiaoGianName },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'worried',
      text: `"S-sister. Y-you!" Shiao stammers, his eyes flicking between you and the retreating figure of Lingxi, seemingly torn as to who he should focus on. "You... you... you're going to pay for this! You'll see! You'll see!" He shouts, before running after his sister, calling for her to wait.`,
    },
    {
      kind: 'exit',
    },
  ],
};

const lingxiIntroduction2Event: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `You are walking through the bustling streets of the city, passing by the duelling arenas, when a commotion draws your attention. A crowd has gathered around the raised platform of the arena, and a fierce discussion is taking place between the onlookers and the arena announcer standing above them.`,
    },
    {
      kind: 'flag',
      flag: lingxiGianIntroductionFlag,
      value: '2',
      global: true,
    },
    {
      kind: 'flag',
      flag: lingxiGianIntroductionMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'setMultiCharacter',
      left: [genericMaleCultivator.name, genericFemaleCultivator.name, lingxiGianName],
      right: [announcer.name],
    },
    {
      kind: 'speech',
      character: announcer.name,
      pose: 'shouting',
      text: `"We cannot start without an eighth participant! Those are the rules, and we must abide by them!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'worried',
      text: `"Come on, we've come all this way! Can't you just let us fight? Bend the rules a little?"`,
    },
    {
      kind: 'speech',
      character: announcer.name,
      pose: 'shouting',
      text: `"Absolutely not! The rules are the rules, and they must be followed. We cannot have a tournament without the correct number of participants."`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'stern',
      text: `"This is just a ploy, to stop us from gaining the prestige we deserve." A female cultivator hisses, her eyes narrowed. Turning, she points an accusing fingers at a figure standing at the edge of the crowd. "Lingxi! I bet you're behind this!"`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'smug',
      text: `Lingxi Gian flicks her hair back over her shoulder, before fixing the woman with a witheringly cold gaze. "Do not insult me, disciple. I have no need to cheat to win. I am the best, and I will prove it." Turning back to the announcer, she raises her voice. "Start the tournament, lets get this over with."`,
    },
    {
      kind: 'speech',
      character: announcer.name,
      text: `"The situation hasn't changed, Mistress Gian. We still need an eighth participant, and until you come up with such a participant I will not sanction the start of the tournament." The old man says, his voice firm.`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Leave the scene',
          children: [
            {
              kind: 'text',
              text: 'Shrugging, you let yourself be carried away by the crowd. The raised voices of the cultivators and the announcer behind you slowly fade into the noises of the city, until finally they vanish completely.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Watch the tournament',
          children: [
            {
              kind: 'text',
              text: 'You work your way in against the rail while the argument is still running. It settles itself a moment later, when a lanky man in a travelling coat shoves through to the front with his hand already up, and the announcer chalks him onto the board as the eighth.',
            },
            {
              kind: 'speech',
              character: announcer.name,
              pose: 'pointing',
              text: `"Eight!" He steps back and raps the board with his knuckles. "We have eight! Clear the sand and hold the rail, we are beginning!"`,
            },
            {
              kind: 'text',
              text: 'The first pairings go quickly, and the crowd leans harder into your back with each one. Lingxi comes on for the third bout. The air over the platform turns cold enough that you feel it on your face from where you stand, mist rises off the sand in a low sheet, and her opponent is still backing out of it when his legs fold under him.',
            },
            {
              kind: 'text',
              text: 'She fights twice more, and both bouts end as fast as the first. In the final the man in the travelling coat gives ground through the fog with his guard up until his arms drop, and by the time he goes down the rail under your hands has frost on it.',
            },
            {
              kind: 'speech',
              character: announcer.name,
              pose: 'shouting',
              text: `"Lingxi Gian is the winner once again!" The announcer calls, sounding almost bored.`,
            },
            {
              kind: 'text',
              text: 'Lingxi comes down the steps at the side of the platform and the crowd opens ahead of her. She stops when she reaches you, her eyes moving over your face.',
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"My brother's bane, at the rail." She flicks her hair back over her shoulder. "Come up onto the sand next time, and I will show you the rest of it."`,
            },
            {
              kind: 'text',
              text: 'The crowd is still breaking up when she reaches the street, and the frost melts under your hands.',
            },
          ],
        },
      ],
    },
  ],
};

const lingxiIntroduction3Event: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `You are walking through the bustling streets of the city, when a strange sound draws your attention. A pulsing hum, like the sound of a thousand bees, fills the air, and you follow it to its source. The sound leads you to a small courtyard, where a group of cultivators are gathered around a raven-haired figure standing at the centre of the courtyard. A beautiful woman, standing before a strange cauldron, her hands moving in intricate patterns as she manipulates the air around her.`,
    },
    {
      kind: 'flag',
      flag: lingxiGianUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      text: `"You think she's really going to manage it this time?" One of the onlookers murmurs to their companion.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'smug',
      text: `"No chance. That recipe is impossible. She's going to blow herself up, just like last-"`,
    },
    {
      kind: 'text',
      text: `<i><b>BOOM!</b></i> The cauldron explodes, sending a wave of energy rippling outwards. The onlookers scream and scatter, but you stand your ground, watching as the dust clears to reveal the figure of Lingxi Gian standing unharmed in the centre of the courtyard.`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `"What a disappointment." Lingxi Gian says, her voice calm. "There's still something... off about this. I need a new perspective. A new approach."`,
    },
    {
      kind: 'text',
      text: `One hand reaching up to play with her hair, she takes a look around the now-emptied courtyard, before settling on you.`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      text: `"Well well, we meet again. Fate pushes us together, it seems."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Who are we to resist fate?"`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Resisting fate is the domain of those that strive for ascension, I would argue." She says, her expression unreadable. "Though, in this case I am happy to submit to its push. There is something intriguing about you, despite my brother's feud with you."`,
            },
          ],
        },
        {
          text: `"What are you doing?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'thoughtful',
      text: `"I've been working on a pill recipe. A new concoction, one that will push the boundaries of what is possible. However, its production is proving... problematic." She says, an irritated edge entering her voice. "The recipe is far too stable, lacking the conditions that aid in a more regular fusion."`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'offering',
      text: `She pauses and regards you for a moment. "Say, would you like to try your hand at this? I could use a fresh perspective, and you evidently seem to have a knack for being in the right place at the right time if you are meeting me."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Decline the offer',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"In that case, go. You are not needed here." Lingxi says, her voice cold.`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Try the recipe',
          children: [
            {
              kind: 'crafting',
              recipe: lingxi3Recipe.name,
              basicCraftSkill: 1,
              perfectCraftSkill: 2,
              perfect: [
                {
                  kind: 'text',
                  text: "The pill that you create is complete, smooth and perfect and shimmering with power. Yet, it feels wrong, far too stable to be consumed and digested. Looking up you can see the disappointment in Lingxi's eyes as she regards it, seemingly having reached the same conclusion as you.",
                },
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'examining',
                  text: `"Tch. Not exactly the resounding success I was hoping for." Lingxi murmurs. "Still, you produced my recipe perfectly, including its evident flaws. That, I must admit, was an impressive feat."`,
                },
                {
                  kind: 'approval',
                  character: lingxiGianName,
                  amount: '2',
                },
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'thoughtful',
                  text: `"Now, I need to rework this recipe. Go, and may fate bring us together again."`,
                },
                {
                  kind: 'text',
                  text: `Lingxi turns away, the dismissal hanging blatant in the air between you. With a shrug, you walk off and leave the courtyard behind.`,
                },
              ],
              basic: [
                {
                  kind: 'text',
                  text: "The pill that you create is complete, but strangely disjointed and malformed. It seems to hold little to no power, and you can see the disappointment in Lingxi's eyes as she regards it.",
                },
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'stern',
                  text: `"Tch. Not exactly the resounding success I was hoping for." Lingxi murmurs. "Regardless, the fact you managed to produce anything at all is a sign I am on the right track. Thank you for your assistance."`,
                },
                {
                  kind: 'approval',
                  character: lingxiGianName,
                  amount: '1',
                },
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'thoughtful',
                  text: `"Now, I need to rework this recipe. Go, and may fate bring us together again."`,
                },
                {
                  kind: 'text',
                  text: `Lingxi turns away, the dismissal hanging blatant in the air between you. You push yourself to your feet and leave the courtyard behind.`,
                },
              ],
              failed: [
                {
                  kind: 'text',
                  text: `<i><b>BOOM!</b></i> The cauldron explodes, sending you tumbling back onto the floor, ears ringing and head spinning.`,
                },
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'thoughtful',
                  text: `"Tch. The same issue." Lingxi murmurs, stepping past you to right the cauldron and replace the ingredients. "I really need to rework this whole thing. Thank you anyway, your assistance was useful."`,
                },
                {
                  kind: 'text',
                  text: `Lingxi turns away, the dismissal hanging blatant in the air between you. You push yourself to your feet and leave the courtyard behind.`,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

const lingxiIntroduction1EventTrigger: TriggeredEvent = {
  event: lingxiIntroduction1Event,
  name: 'lingxiIntroduction1Event',
  trigger: `(${shiaoGianShenHendaHarrassmentCounter} > 1 || realm > qiCondensation) && ${lingxiGianIntroductionFlag} == 0`,
  screens: ['location'],
  locations: [shenHendaCityName],
};

const lingxiIntroduction2EventTrigger: TriggeredEvent = {
  event: lingxiIntroduction2Event,
  name: 'lingxiIntroduction2Event',
  trigger: `(month-${shiaoGianShenHendaHarrassmentMonth}) > 1 && ${lingxiGianIntroductionFlag} == 1`,
  screens: ['location'],
  locations: [shenHendaCityName],
  triggerChance: 0.3,
  usesCooldown: true,
};

const lingxiIntroduction3EventTrigger: TriggeredEvent = {
  event: lingxiIntroduction3Event,
  name: 'lingxiIntroduction3Event',
  trigger: `(month-${lingxiGianIntroductionMonth}) > 3 && ${lingxiGianIntroductionFlag} == 2`,
  screens: ['location'],
  locations: [shenHendaCityName],
  triggerChance: 0.3,
  usesCooldown: true,
};

export const lingxiIntroductionEventTriggers = [
  lingxiIntroduction1EventTrigger,
  lingxiIntroduction2EventTrigger,
  lingxiIntroduction3EventTrigger,
];
