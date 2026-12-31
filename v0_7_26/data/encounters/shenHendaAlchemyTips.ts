//Explosion goes off in building right next to you
//Investigate to find a pair of free cultivator alchemists
//Complaints about who was wrong in the process and the money waste
//Alchemy tips, money investment, or ignore
//1 perfect pill, 5 normal pills, or exit
import { LocationEvent } from '../../types/location';
import { genericAlchemistBoy } from '../characters/genericAlchemistBoy';
import { genericAlchemistGirl } from '../characters/genericAlchemistGirl';
import { ancientFlaringPillMap } from '../items/pills/combatPills/flaringPill';
import { alchemyInvesment } from './alchemyInvestment';
import { alchemistPairMet } from './encounterFlags';

export const shenHendaAlchemyTips: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Your peaceful walk through the streets of the city is brought to an abrupt end when a nearby building explodes. Two cultivators dressed in alchemical garb step out from the rubble of the wall.`,
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      pose: 'stern',
      text: `"I TOLD you that rushing the end synthesis would be a mistake, look at what you did! Now all those expensive components are wasted AND we have to fix the wall again."`,
    },
    {
      kind: 'speech',
      character: genericAlchemistGirl.name,
      pose: 'angry',
      text: `"It wasn't the final moments that was the problem, it was unstable ever since you shouted at me to attempt to hurry and refine in the middle of the process!"`,
    },
    {
      kind: 'text',
      text: `Further arguments about the foundational issue of the explosive product are thrown back and forth while a small crowd gapes at the display.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Contain the alchemical residue still burning inside the building.`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'text',
              text: `Heat leaks through the broken wall in ragged pulses. You close your hand, and the pulses compress into a single orange flame above your palm. Cracked bricks settle. Glass stops bursting inside the laboratory.`,
            },
            {
              kind: 'speech',
              character: genericAlchemistGirl.name,
              pose: 'weary',
              text: `The woman stares through the open wall at an iron cauldron split down one side. "The entire batch should have gone up." She turns to you and brings one fist into her opposite palm. "Honourable Senior."`,
            },
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              pose: 'bowing',
              text: `The man retrieves three intact pills from beneath the cauldron and places their case in your hands. "We were blaming each other while that was still burning under the floor." He bows. "These are yours, Senior. We will strip the laboratory and find where the instability began."`,
            },
            {
              kind: 'flag',
              flag: alchemistPairMet,
              global: true,
              value: '1',
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'alchemistPairMet',
            },
            {
              kind: 'addItem',
              item: ancientFlaringPillMap.qiCondensation,
              amount: '3',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `Ignore the mess and continue with your plans.`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `Approach and ask what happened.`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      pose: 'stern',
      text: `"Well my partner here ruined our latest experiment of recreating ancient flaring pills! The ingredients are getting harder and more expensive to acquire and she messed it up at the last moment!"`,
    },
    {
      kind: 'speech',
      character: genericAlchemistGirl.name,
      pose: 'angry',
      text: `"My actions were NOT to blame! I executed this attempt exactly as planned until YOUR formula created instability and almost ruined it! I only barely managed to save it before it destabalized again when you distracted me!"`,
    },
    {
      kind: 'text',
      text: `Another round of alchemically charged insults are exchanged before you step in again.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Enough arguing, why don't we sit down and discuss what actually went wrong."`,
          condition: {
            kind: 'socialStatistic',
            stat: 'craftskill',
            amount: 200,
          },
          children: [
            { kind: 'pose', character: genericAlchemistGirl.name, pose: 'weary' },
            {
              kind: 'text',
              text: `Settling the two incensed cultivators, you quickly get to work discussing what could have gone wrong. After a few hours of discussion, and a number of moments where anger almost boiled over once again, the source was deduced.`,
            },
            {
              kind: 'text',
              text: `With the problem identified, a new round of synthesizing begins, and miraculously it's a success!`,
            },
            {
              kind: 'setMultiCharacter',
              left: [genericAlchemistGirl.name],
              right: [genericAlchemistBoy.name],
            },
            {
              kind: 'speech',
              character: genericAlchemistGirl.name,
              pose: 'weary',
              text: `"I see... so it wasn't what we thought at all. We each are too focused on either completing the pills too hastily or creating flawless pills. We've been ignoring stability until too late." She sighs before continuing. "Even so, that was such a dreadful process, I'm suprised it was a success, I fear only one in twenty attempts would succeed. At least now they won't blow up so explosively..."`,
            },
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              text: `"I thought that if we handled the instability the moment it appeared, we could stifle it and finish our concoction... Thank you for clearing our doubts. I also want to apologize. I was too quick to anger and to assign blame."`,
            },
            {
              kind: 'speech',
              character: genericAlchemistGirl.name,
              pose: 'weary',
              text: `"No! I'm just as much at fault, I'm also sorry. {forename}, you've helped immensely. Please, take these pills as thanks and as a memento. Maybe in the future you'll hear our names resound through the lands!"`,
            },
            {
              kind: 'flag',
              flag: alchemistPairMet,
              global: true,
              value: '1',
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'alchemistPairMet',
            },
            {
              kind: 'addItem',
              item: ancientFlaringPillMap.qiCondensation,
              amount: '3',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"Ancient flaring pills...? Have you succeeded yet?"`,
          children: [
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              pose: 'worried',
              text: `"Well... We've succeeded once or twice..."`,
            },
            {
              kind: 'speech',
              character: genericAlchemistGirl.name,
              pose: 'weary',
              text: `"Its just that we've tried a three or four.... dozen times."`,
            },
            {
              kind: 'text',
              text: `Both alchemists awkwardly look around in embarassment.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: '"Four dozen...? Never mind then..."',
                  children: [
                    {
                      kind: 'text',
                      text: `To a disheartened pair, you quickly turn and leave the area in exasperation.`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: '"Those odds... but it <i>is</i> a lost ancient pill..."',
                  children: [
                    {
                      kind: 'speech',
                      character: genericAlchemistGirl.name,
                      pose: 'smiling',
                      text: `"Exactly Exactly! It might seem like terrible odds but think about how good it'll be when research improves!"`,
                    },
                    {
                      kind: 'speech',
                      character: genericAlchemistBoy.name,
                      pose: 'worried',
                      text: `"It would be, if we could actually research... The materials are simply too expensive. We'd need at least anouther 100,000 spirit stones just to succeed a few more times for answers."`,
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: `"One <i>hundred</i>? thousand?"`,
                          condition: {
                            kind: 'money',
                            amount: 100000,
                          },
                          children: [
                            {
                              kind: 'speech',
                              character: genericAlchemistBoy.name,
                              pose: 'smiling',
                              text: `"We'll pass the results on to you, we just want to continue our research! Please!"`,
                            },
                            {
                              kind: 'text',
                              text: `Sighing to yourself, you grimace and nod your head.`,
                            },
                            {
                              kind: 'money',
                              amount: '-100000',
                            },
                          ],
                        },
                        {
                          text: `"For that paltry sum, I can assist. I hope to see a return on this investment though."`,
                          condition: {
                            kind: 'money',
                            amount: 100000,
                          },
                          children: [
                            {
                              kind: 'money',
                              amount: '-100000',
                            },
                          ],
                        },
                        {
                          text: `"I'm sorry, even ancient pills aren't worth such a sum."`,
                          children: [
                            {
                              kind: 'speech',
                              character: genericAlchemistGirl.name,
                              pose: 'weary',
                              text: `"Ah, we understand. We'll just have to keep trying on our own."`,
                            },
                            {
                              kind: 'text',
                              text: `The two alchemists look at each other and walk off, their shoulders slumped in defeat.`,
                            },
                            {
                              kind: 'exit',
                            },
                          ],
                        },
                      ],
                    },
                    {
                      kind: 'flag',
                      flag: alchemistPairMet,
                      global: true,
                      value: '1',
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'alchemistPairMet',
                    },
                    {
                      kind: 'speech',
                      character: genericAlchemistBoy.name,
                      pose: 'smiling',
                      text: `"We won't let you down!"`,
                    },
                    {
                      kind: 'speech',
                      character: genericAlchemistGirl.name,
                      pose: 'smiling',
                      text: `"Give us some time so we can gather the materials and make our attempts!"`,
                    },
                    {
                      kind: 'text',
                      text: `The two quickly fly off to various markets gathering everything they can and get to work synthesizing.`,
                    },
                    {
                      kind: 'quest',
                      quest: alchemyInvesment.name,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rarity: 'empowered',
  condition: `(${alchemistPairMet} == 0) && (money > 100000)`,
  cooldown: { key: 'shenHendaAlchemyTipsCooldown', min: 24, max: 36 },
};
