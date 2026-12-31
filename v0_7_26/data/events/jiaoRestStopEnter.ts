import { GameEvent, TriggeredEvent } from '../../types/event';
import { jiaoRestStopName } from '../locations/locationNames';
import { scenicTavernName } from '../locations/locationNames';
import { traderIII } from '../characters/traders/traderIII';
import { reststopEnterComplete } from '../quests/questFlags';

const jiaoRestStopEnterEvent: GameEvent = {
  location: jiaoRestStopName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'text',
              text: 'As you approach the gates of the rest stop complex, an elderly merchant ahead of you glances back. His pack slips from one shoulder as his eyes go wide, and he fumbles it back up with a clatter of jingling wares. He turns and bows, low and careful.',
            },
            {
              kind: 'speech',
              character: traderIII.name,
              pose: 'worried',
              text: '"A thousand pardons, honoured senior. I nearly blocked your path." He straightens, cheeks flushed. "I am only a humble travelling merchant. Should you require anything for the road, I would count it a great honour to serve you."',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What can you tell me about Shen Henda?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: traderIII.name,
                      pose: 'worried',
                      text: '"You honour me with the question, senior, though I suspect you know it better than I do." He chuckles nervously. "The city of nobles. All the great power of the realm gathers there, in one way or another. If you are heading north, I will gladly walk with you and share what small knowledge I have. Come, let me buy the drinks, at least."',
                    },
                  ],
                },
                {
                  text: `"What goods do you stock?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: traderIII.name,
                      pose: 'smiling',
                      text: '"Of course, of course!" He slides his pack off and opens it without hesitation. "Spirit Berries, alchemy ingredients, pills. Nothing that would trouble a cultivator of your standing for long, I imagine, but I do keep quality stock. Please, take your pick."',
                    },
                    {
                      kind: 'tradeWithCharacter',
                      character: traderIII.name,
                    },
                    {
                      kind: 'speech',
                      character: traderIII.name,
                      pose: 'bowing',
                      text: '"The honour is entirely mine, senior. Come, let me buy us a drink. It is the least I can do."',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: 'realm >= qiCondensation',
          children: [
            {
              kind: 'text',
              text: 'As you approach the gates of the warmly-inviting complex, an elderly merchant falls into step beside you, his pack laden with all manner of jingling wares. He gives you a careful, practised look, then smiles.',
            },
            {
              kind: 'speech',
              character: traderIII.name,
              pose: 'smiling',
              text: '"Ho! A cultivator of some experience, I see. Heading north to Shen Henda? I know these roads well. If you need to resupply before the city, I have quality wares suited to someone at your level."',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What can you tell me about Shen Henda?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: traderIII.name,
                      pose: 'smiling',
                      text: '"You probably know parts of it already, but I am happy to fill in the gaps." He gestures north with a weathered hand. "City of nobles, city of wealth. Three districts, and what goes on in the upper one is beyond the likes of me. The Chenmai Auction is worth knowing about, if you have spirit stones to spend. Come, drink with me. I can tell you what matters."',
                    },
                  ],
                },
                {
                  text: `"What goods do you stock?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: traderIII.name,
                      pose: 'shrugging',
                      text: '"Good stock, all of it." He shrugs off his pack and pops it open. "Spirit Berries, alchemy ingredients, pills. I keep quality on hand for the serious traveller."',
                    },
                    {
                      kind: 'tradeWithCharacter',
                      character: traderIII.name,
                    },
                    {
                      kind: 'speech',
                      character: traderIII.name,
                      pose: 'smiling',
                      text: '"Thank you for your business. Come, how about a drink? I find the road is easier with good company."',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'As you approach the gates of the warmly-inviting complex, you find yourself standing alongside an elderly man, his pack laden with all manner of jingling wares. Spotting you, he gives you a wide and jolly smile.',
            },
            {
              kind: 'speech',
              character: traderIII.name,
              pose: 'smiling',
              text: `"Ho-ho! If my old eyes don't deceive me, I'm looking at an up and coming cultivator, out on their first trip to the great Shen Henda itself. If you're looking for some supplies for the rest of the journey, then I certainly have you covered!"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What can you tell me about Shen Henda?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: traderIII.name,
                      pose: 'smiling',
                      text: `He pauses and peers at you closely. "You really don't know about Shen Henda? The city of nobles, the city of wealth, the city where all the power rests? Ho-ho, well then you're in for a treat!" He says with a wide smile, clapping you on the arm. "Come, drink with me. I will tell you all you need to know."`,
                    },
                  ],
                },
                {
                  text: `"What goods do you stock?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: traderIII.name,
                      pose: 'smiling',
                      text: `"Ho-ho! You're in for a treat!" He smiles and shrugs off his pack, before pulling it open. "Spirit Berries, alchemy ingredients, and pills. Everything you could possibly need, I think you'll find."`,
                    },
                    {
                      kind: 'tradeWithCharacter',
                      character: traderIII.name,
                    },
                    {
                      kind: 'speech',
                      character: traderIII.name,
                      pose: 'bowing',
                      text: '"Thank you for your patronage, I knew you were special from the get-go. Come, how about some drinks to celebrate our meeting?"',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'location',
      location: scenicTavernName,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'text',
              text: 'The tavern quiets as you enter. Conversations falter. The innkeeper appears at your side before you have taken three steps, bowing and gesturing to a corner table that has, with some subtle urgency, just been cleared. The old merchant drops into the seat across from you, visibly pleased with himself for being here. He talks. His stories wander through decades of roads and merchants and odd encounters, and while the tangents multiply, something about the way other patrons keep glancing over gives his rambling a certain weight. By the time the wine bottles are piling up, a small crowd has gathered, listening with more care than they would give most old traders.',
            },
          ],
        },
        {
          condition: 'realm >= qiCondensation',
          children: [
            {
              kind: 'text',
              text: "Inside the tavern, you find a table without much trouble. Other patrons make way without quite knowing why, just a step or two to the side, an instinct towards the capable. The old merchant settles in across from you and begins to talk. His knowledge of the roads is real, buried under the usual sprawl of anecdotes and digressions, but surfacing often enough to be useful. Slowly, a few of the other patrons drift closer, drawn in by the old man's stories.",
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: "You quickly realise that any knowledge the man might contain is buried beneath a deluge of random tangents and tales. Wine bottles pile up as he describes the lives of his grand-children in minute detail, the way the weather patterns have shifted, and his assertions that spirit beasts are far more common as of late. Any attempt to shift him to more useful topics are rebuffed by another onslaught of anecdotes. Still, the tales slowly drag in more and more patrons until you have a veritable crowd around the pair of you, all joined in merriment at the next of the man's wild stories.",
            },
          ],
        },
      ],
    },
    {
      kind: 'reputation',
      amount: '1',
      name: jiaoRestStopName,
      max: 'friendly',
    },
    {
      kind: 'speech',
      character: traderIII.name,
      text: `Finally, after a long night of conversation, the old man slams down his wine while turning to you. "Sho... Shen Henda, fantastic place, just fantastic. City of dreams, I've always said. Real dreams..." He sways, his eyes drooping, before jerking back upright. "Just through the Shanlu Foothills, north north north. Careful of the anklebiters there, look like bushes they do. Bushes that bite, ha! Hic."`,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'jiaoRestStopEnter',
    },
    {
      kind: 'flag',
      flag: reststopEnterComplete,
      value: '1',
      global: true,
    },
    { kind: 'pose', character: traderIII.name, pose: 'smiling' },
    {
      kind: 'text',
      text: 'With a wide smile, he leans forward and places his head on the table. Moments later, a loud snore emerges from his mouth. You stand, feeling light-headed from the drink yourself, and leave the man to his slumber. In the morning, you can look to continue your journey north.',
    },
  ],
};
export const jiaoRestStopEnterTrigger: TriggeredEvent = {
  event: jiaoRestStopEnterEvent,
  name: 'jiaoRestStopEnterEvent',
  trigger: '1',
  screens: ['location'],
  locations: [jiaoRestStopName],
};
