import { GameEvent, TriggeredEvent } from '../../types/event';
import { outerMaleSectDiscipleActor } from '../sect/sectEventDiscipleActors';
import { nineMountainSectName } from '../locations/locationNames';

const discipleName = outerMaleSectDiscipleActor;

const discipleExhaustionEncounter: GameEvent = {
  location: nineMountainSectName,
  steps: [
    {
      kind: 'text',
      text: 'Near the stone columns that ring the outer training yard, a fellow disciple sits with his back against the base, legs outstretched and arms limp at his sides. His forehead is beaded with sweat despite the cool morning air. The practice forms carved into the column above him have been worn smooth by decades of hands. He does not seem to have noticed.',
    },
    {
      kind: 'speech',
      character: discipleName,
      pose: 'weary',
      text: `"Three weeks. Three weeks of forcing these pills down and still my body refuses the tempering. Every elder says it takes persistence, but they forget what it feels like. Muscles tearing and refusing to rebuild stronger. Just pain, and nothing to show for it."`,
    },
    {
      kind: 'text',
      text: 'His eyes stay fixed on the worn stone above him. The words carry no expectation of a reply.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"The wall always breaks eventually."',
          children: [
            {
              kind: 'text',
              text: 'He looks up sharply. His jaw sets, the loose lines of his face drawing still.',
            },
            {
              kind: 'speech',
              character: discipleName,
              pose: 'weary',
              text: `"...That is your advice?" He exhales through his nose. "Fair enough. Not much else to do." He tilts his head. "Did your body accept it quickly? Or did you have to fight for every step?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: '"It took time for me too."',
                  children: [
                    {
                      kind: 'speech',
                      character: discipleName,
                      pose: 'smiling',
                      text: `"Good." He says simply. "That is actually good to hear. Makes it feel less like I am just broken." He pulls himself upright and brushes the dust from his palms. "Alright. One more round."`,
                    },
                    {
                      kind: 'reputation',
                      amount: '1',
                      name: nineMountainSectName,
                      max: 'friendly',
                    },
                  ],
                },
                {
                  text: '"Mine went smoother, to be honest."',
                  children: [
                    {
                      kind: 'speech',
                      character: discipleName,
                      pose: 'laughing',
                      text: `"Of course it did." He lets out a short, dry laugh. "Lucky you." He pushes himself to his feet anyway, rolling his shoulders. "Well. I had better get back to it before someone else wanders past and rubs it in further."`,
                    },
                    {
                      kind: 'reputation',
                      amount: '1',
                      name: nineMountainSectName,
                      max: 'friendly',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: 'Keep walking.',
          children: [
            {
              kind: 'text',
              text: 'You walk past without stopping. He glances up as you pass, and you hear him take a slow breath as you round the corner.',
            },
          ],
        },
      ],
    },
  ],
};

export const discipleExhaustionEncounterTrigger: TriggeredEvent = {
  event: discipleExhaustionEncounter,
  name: 'discipleExhaustionEncounterTrigger',
  trigger: `realm == 2`,
  screens: ['location'],
  locations: [nineMountainSectName],
  triggerChance: 0.01,
};
