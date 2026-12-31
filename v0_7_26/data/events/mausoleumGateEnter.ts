import { GameEvent, TriggeredEvent } from '../../types/event';
import { shenHendaGuard } from '../characters/shenHendaGuard';
import { shenHendaArrivalMonth } from '../flags/monthFlags';
import { mausoleumGateName } from '../locations/locationNames';
import { shenHendaArrivalComplete } from '../quests/questFlags';

const mausoleumGateEnterEvent: GameEvent = {
  location: mausoleumGateName,
  steps: [
    {
      kind: 'text',
      text: 'The gates of Shen Henda City loom before you, gargantuan and intricate, the etchings upon them telling of a history wrought with both splendour and strife. A vision that is only marred by the dark air that looms over the crowd shuffling nervously at the entrance.',
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'shouting',
      text: `"Hold! Hold!" He shouts, his voice cutting through the murmurs of the crowd. "The attack has been foiled, so we will be resuming admittance. Please, line up in an orderly fashion and submit yourselves to inspection."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'text',
              text: 'The crowd shuffles toward the gate in a long, compressed stream. You have not yet reached the end of it when a guard breaks from his post at the side and strides toward you, covering the distance in a few quick steps.',
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'bowing',
              text: `"Senior cultivator." He touches his chest in a formal bow, keeping his voice even. "Please, there is no need to wait in the queue. Allow me to escort you through directly." He raises the sensor plate as a formality. The jewel blazes white the moment it draws near your qi, and he lowers it again without comment. "Nine Mountain Sect. Of course."`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `He gestures to a side passage used by city officials and waves you through ahead of himself. The two guards flanking the passage stand straighter as you pass. "The city's apologies for the heightened security. The Shadow Cloak struck last night, so everyone is on edge. Nothing that need concern you."`,
            },
          ],
        },
        {
          condition: 'realm >= qiCondensation',
          children: [
            {
              kind: 'text',
              text: 'With much shuffling and bustling, the crowd rearranges itself and begins to slowly filter through the gate. You have been waiting perhaps half an hour when a guard working along the queue reaches you, takes a long look, and nods.',
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `"Cultivator." He says it plainly, with professional recognition rather than ceremony. "If you'll follow me, we can see you through quickly." He lifts the sensor plate, presses the jewel. The qi wash sweeps over you and comes back clear. "Nine Mountain Sect. Good."`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'bowing',
              text: `"Apologies for the disruption." He falls into step beside you, another guard closing the gap in the queue behind. "The Shadow Cloak made a move on the Upper City Archives last night. We're not taking chances, so inspections are thorough today."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'With much shuffling and bustling, the crowd rearranges itself and begins to slowly filter through the gate. The sun is low in the sky by the time you find yourself standing before the gate. One of the guards steps forward, arm raised, the golden afternoon light illuminating his dark blue uniform, adorned with the sigil of a jade dragon.',
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'shouting',
              text: `"Halt, traveller. This will take but a moment." He lifts a small plate from his side, and presses the jewel embedded in its centre. A wash of qi pulses out over you, but whatever it indicates seems to satisfy the man, and a welcoming smile breaks out on his face.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `"My apologies for the inconvenience, Nine Mountain Disciple." He says, gesturing for you to follow him, another guard taking his place to halt the next person in the line. "The Shadow Cloak have struck again, so as you can imagine the city is on high alert."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Together you pass through the gate and into the city proper. Buildings of all kind stand around you, festooned with bright designs and great scrawling letters. Cultivators of all kinds mill about the area, the qi oozing from their bodies filling the air with an intoxicating energy.',
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'smiling',
      text: `"New to the city I see. Is there anything I can help you with?"`,
    },
    {
      kind: 'label',
      label: 'questions',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What was that thing you used at the gate?"`,
          showCondition: 'plateAsked == 0',
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'pointing',
              text: `"Oh, this?" He gestures at the small plate hanging from his belt. "Internal Qi Sensor. It helps identify a person by the dominant, or recent qi cycling through them. Yours read as from the Nine Mountain Sect, the culprits we are looking for would have that of the Upper City Archives."`,
            },
            {
              kind: 'flag',
              flag: 'plateAsked',
              value: '1',
              global: false,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `"Do you have any other questions?"`,
            },
            {
              kind: 'gotoLabel',
              label: 'questions',
            },
          ],
        },
        {
          text: `"What was this incident?"`,
          showCondition: 'incidentAsked == 0',
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'stern',
              text: `"Shadow Cloak, the vile renegade group, attempted to attack the Upper City Archives last night. They've been making threats, inciting unrest for a while now, but this is the first time they've escalated to an actual attack."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What do they want?"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'shrugging',
              text: `He shrugs. "No one knows, not really. From their rhetoric, it seems to mainly be destabilizing and collapsing the institutions that keep the realm from descending into chaos. Madness, for all intents and purposes."`,
            },
            {
              kind: 'flag',
              flag: 'incidentAsked',
              value: '1',
              global: false,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `"Do you have any other questions?"`,
            },
            {
              kind: 'gotoLabel',
              label: 'questions',
            },
          ],
        },
        {
          text: `"Can I go to the Upper City?"`,
          showCondition: 'plateAsked == 1 && incidentAsked == 1',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'stern',
                      text: `He holds his expression steady, but there is a flicker of something behind his eyes. "Of course, senior. However realm alone will not be enough. Only wealth or backing can guarantee access to the court. The Noble Houses take their protocols seriously."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'weary',
                      text: `He shakes his head. "Not unless you have boundless wealth or have a connection to the Noble Houses up there. Access is strictly off limits to us common folk. I would advise simply putting its existence out of your mind."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'gotoLabel',
              label: 'questions',
            },
          ],
        },
        {
          text: `"What can you tell me about the city?"`,
          showCondition: 'plateAsked == 1 && incidentAsked == 1',
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'smiling',
      text: `"That it's the greatest city in the land! Everything that is worth anything, you can find here. If you have money to spend, head into the city proper. There are traders and shops beyond counting, but the real treasure vault is the Chenmai Auction. It only opens once a year, but when it does... The conflicts each auction causes keeps us guards busy, I tell you that."`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      text: `"As a sect disciple, however, I'm sure you'll be wanting to seek out the inheritance of Emperor Lu Bu Lin. His tomb lets you enter a Mystical Region, to claim all sorts of valuable resources. To get there, however, you'll need to travel through the valley to the west. It's a fair journey, so I would advise you rest and recuperate in the city first."`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'pointing',
      text: `"Maybe even go visit your own sect branch. It lies just beyond the artisans district, through the archway crowned by a white jade relief of the Nine Mountains themselves, you can't miss it."`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'stern',
      text: `"Beyond that, just keep out of trouble, and if you hear of the Shadow Cloak, report it to any guard immediately. Oh, and avoid the refuse shower on the eastern outskirts. Venturing into its depths in search of treasures may sound lucrative, but I've had to pull far too many corpses from its confines for one lifetime. Do not be another."`,
    },
    {
      kind: 'flag',
      flag: shenHendaArrivalComplete,
      value: '1',
      global: true,
    },
    {
      kind: 'flag',
      flag: shenHendaArrivalMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'mausoleumGateEnter',
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'shrugging',
      text: `"Now, I had best get back to my post. Enjoy your stay in Shen Henda!"`,
    },
  ],
};

export const mausoleumGateEnterEventTrigger: TriggeredEvent = {
  event: mausoleumGateEnterEvent,
  name: 'mausoleumGateEnterEvent',
  trigger: '1',
  screens: ['location'],
  locations: [mausoleumGateName],
};
