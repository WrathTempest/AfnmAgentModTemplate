import { GameEvent } from '../../../types/event';
import { Quest } from '../../../types/quest';
import { shiShu } from '../../characters/shiShu';
import { jiankangFlower } from '../../items/material/jiankang';
import { greaterSpiritGrass } from '../../items/material/spiritGrass';
import { trueflameOrchid } from '../../items/material/trueflameOrchid';
import { shanluFoothillsName, shenHendaLibraryName } from '../../locations/locationNames';
import { sketchyNobleThugJinshu } from '../../monsters/ziLiang/nobleThugManJinshu';
import { sketchyNobleThug3 } from '../../monsters/ziLiang/nobleThugWomanJinshu';
import { deliveryAcquired, deliveryDelivered, insigniaSpotted } from '../questFlags';

const bookRetrievalEvent: GameEvent = {
  location: shanluFoothillsName,
  steps: [
    {
      kind: 'text',
      text: `You start your search along the main path caravans take from the Jiao rest stop. A single flight past gives no clues, so you slow down and take your time.`,
    },
    {
      kind: 'passTime',
      days: `4`,
    },
    {
      kind: 'text',
      text: `It's hard to notice, but you finally spot some out-of-place tracks into the bushes leading just off the main path. Following the tracks through the shrubbery, you come across a concealed clearing hiding a man-made cave.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Investigate the cave`,
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: `Entering the cave you immediately take note of the cramped space, and the countless items haphazardly stored within.`,
    },
    {
      kind: 'label',
      label: 'caveChoice',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Examine tracks.`,
          showCondition: `tracksExamined == 0`,
          children: [
            {
              kind: 'text',
              text: `Examining the tracks that lead you here, you can tell it's been some time since anyone else has entered the cave.`,
            },
            {
              kind: 'flag',
              flag: `tracksExamined`,
              value: '1',
              global: false,
            },
            {
              kind: 'text',
              text: `Looking back up, you see the items strewn throughout the cave fill your vision again.`,
            },
            {
              kind: 'gotoLabel',
              label: `caveChoice`,
            },
          ],
        },
        {
          text: `Examine artefacts.`,
          showCondition: `artefactsExamined == 0`,
          children: [
            {
              kind: 'text',
              text: `Getting closer to the artefacts, you see a wide range of cheap and reproduceable blades and uniforms all over. Identifying marks signifying various caravan groups, mercenary guards, and even city affiliates can be spotted everywhere. This collection seems the result of a long history of attacks.`,
            },
            {
              kind: 'flag',
              flag: `artefactsExamined`,
              value: `1`,
              global: false,
            },
            {
              kind: 'text',
              text: `Ripped clothing and cracked blades make up most of it, some stiffened with old dried blood, a few with stains that have not yet darkened.`,
            },
            {
              kind: 'gotoLabel',
              label: 'caveChoice',
            },
          ],
        },
        {
          text: `Examine crates.`,
          showCondition: `tracksExamined == 1 && artefactsExamined == 1`,
          children: [
            {
              kind: 'text',
              text: `Deciding there is no immediate danger, you head in deeper to find stacked and organized crates. Like the clothes earlier, there are bloodstains on the boxes. Some are covered in old and dried stains, and a few are much fresher than the others.`,
            },
            {
              kind: 'text',
              text: `Approaching the cleanest looking crate, you open it to find it to be various goods and daily necessities. All the items have been labeled with city names followed by someone's name. One of the last you pick up is a wrapped book, and labeled for Shen Henda with Shi Shu's name.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Read the book`,
                  children: [
                    {
                      kind: 'text',
                      text: `The book is old, old enough that the paper has darkened at the edges. You skim through it: a free cultivator, long dead, supposedly a prodigy of the blossom school who climbed through the realms faster than any of her contemporaries. The methods she used are beyond you at your current level, but the last few pages are plain enough. She vanished, and no reason is recorded.`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Examine the other crates`,
                  children: [
                    {
                      kind: 'text',
                      text: `You open an older, dirtier crate and find it packed with books rather than goods. Their bindings range from cracked brown leather to tight new stitching, spanning what look like very different eras. The next crate holds the same. Every one you check after that is identical.`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'text',
              text: `Interrupting your investigation, the sounds of footsteps from deeper in the cave ring through the tunnels. Recalling the weapons and blood stains, your mind races about what to do next.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Confront and fight the approachers.`,
          children: [
            {
              kind: 'combat',
              enemies: [sketchyNobleThugJinshu, sketchyNobleThug3, sketchyNobleThug3],
              victory: [
                {
                  kind: 'text',
                  text: `Dispatching the first group of approachers, you quickly move to collect some of their belongings. Whilst stripping them of their spatial rings, you notice the insignia sewn into their robes. It's the same as the attackers after Zi Liang, the same you've had Shi Shu research. <i>'What are they doing here?'</i>`,
                },
                {
                  kind: 'flag',
                  flag: insigniaSpotted,
                  value: '1',
                  global: true,
                },
                {
                  kind: 'addMultipleItem',
                  items: [
                    {
                      item: {
                        name: greaterSpiritGrass.name,
                      },
                      amount: '15',
                    },
                    {
                      item: {
                        name: trueflameOrchid.name,
                      },
                      amount: '5',
                    },
                    {
                      item: {
                        name: jiankangFlower.name,
                      },
                      amount: `10`,
                    },
                  ],
                },
                {
                  kind: 'money',
                  amount: '25000',
                },
                {
                  kind: 'text',
                  text: `The sound of pounding feet becomes deafening, halting your attempts at liberating more of the fallen foes' possessions. Before you can be dragged into further combat you quickly turn and exit the cave.`,
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: `The thugs prove too difficult, so you resort to throwing the surrounding items in their path and running, just barely losing your pursuers in the chaos. You manage to escape with Shi Shu's book, but you can still hear the faint shouts of the pursuers after losing you.`,
                },
              ],
            },
          ],
        },
        {
          text: `Sneak away and escape.`,
          children: [
            {
              kind: 'text',
              text: `Grabbing Shi Shu's book, you attempt to circumvent the approaching people, while heading to the exit. Just before leaving, you bump into a pile of weaponry, and it clatters to the floor soliciting shouts from far behind you.`,
            },
            {
              kind: 'text',
              text: `You abandon any thought of stealth and dash the remaining distance to the cave mouth.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'flag',
      flag: deliveryAcquired,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: `Once out of the cave, you quickly pull out your mount and continue to escape.`,
    },
  ],
};

export const lostDelivery: Quest = {
  name: 'Lost Delivery',
  description:
    'Shi Shu has asked you to find a book she was having delivered to her, that has since gone missing before arriving.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: `Perhaps something happened along the delivery route. Try investigating the Shanlu Foothills for clues.`,
      completionCondition: deliveryAcquired,
      event: bookRetrievalEvent,
    },
    {
      kind: 'speakToCharacter',
      character: shiShu.name,
      hint: `Return to Shi Shu with the book.`,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'text',
          text: `Arriving at the archives, you enter and find Shi Shu waiting.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Toss the book on the table. "This was a lot more trouble to get than just 'checking around.'"`,
              children: [],
            },
            {
              text: `Hand the book over. "Some thugs were holding your book hostage."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'smiling',
          text: `"Thank you for the trouble. I had assumed something happened, but it sounds like you had some difficulties?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"There were a number of Qi Condensation cultivators guarding a cave of books and documents detailing past cultivators, and their exploits."`,
              children: [],
            },
            {
              text: `"The same people who I'm looking into were guarding some guiding texts on the higher realms."`,
              children: [
                {
                  kind: 'text',
                  text: `Shi Shu's face tightens. Her gaze cuts to one side and holds there a moment before she turns back.`,
                },
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'weary',
                  text: `"I see... I should've expected this. Your pursuers and my suppressors may just be one and the same."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'worried',
          text: `"You went through more trouble than I could've predicted, I apologize. I should have expected this, given the contents of the book though."`,
        },
        {
          kind: 'flag',
          flag: deliveryDelivered,
          value: `1`,
          global: true,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What's so special about the book? Causing all this trouble over it."`,
              children: [
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'stern',
                  text: `"It's something of a 'forbidden' text. It details some lesser known methods of breakthroughs, and how they were used in the past. The problem lies with the nobles however, as they're the ones who are suppressing this information."`,
                },
              ],
            },
            {
              text: `"Now that I've retrieved that book, can you explain what that insignia is, or means?"`,
              children: [
                {
                  kind: 'speech',
                  character: shiShu.name,
                  text: `"Ah, that was the point of all this, that's right. You've done your part afterall."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: `Sighing and walking away to put the book down, Shi Shu turns back with a tight smile.`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'worried',
          text: `"Regardless of the consequences or dangers involved, thank you for the book again. As you might've guessed, this should probably be something we keep a secret, so let's move on with that in mind. Let me store this safely, and then I can hold up my part of the deal."`,
        },
      ],
    },
  ],
  rewards: [],
};
