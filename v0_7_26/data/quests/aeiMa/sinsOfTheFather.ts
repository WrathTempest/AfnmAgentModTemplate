import { Quest } from '../../../types/quest';
import { createQuestionAnswerList } from '../../../util/createQuestionAnswerList';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { baotuMaName } from '../../characters/characterNames';
import { suspiciousMan } from '../../characters/suspiciousMan';
import { thug } from '../../characters/thug';
import { healthIncreaseRoomBlueprintIIIRecipe } from '../../items/recipes/misc/healthIncreaseRoomBlueprintRecipe';
import {
  shenHendaCityName,
  shenHendaCityStreetName,
  shenHendaCityTunnelsName,
  shenHendaSectBranchName,
} from '../../locations/locationNames';
import { heitenThugs } from '../../monsters/aeiMa/heitenThug';
import { cloakOfShadows2 } from '../questFlags';

export const sinsOfTheFatherRescueComplete = 'sinsOfTheFatherRescueComplete';

export const sinsOfTheFather: Quest = {
  name: 'Sins of the Father',
  description:
    'Aei Ma has returned home only to find her father gone. She needs your help to find him.',
  category: 'side',
  steps: [
    {
      kind: 'wait',
      hint: 'Wait for Aei Ma to investigate the disappearance of her father.',
      months: 2,
    },
    {
      kind: 'event',
      hint: 'Meet with Aei Ma in Shen Henda.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaCityStreetName,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'serious',
            text: `Aei Ma waves you over as you approach, her face serious. "Hey there, {forename}. It's good to see a friendly face."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"How goes the search for your father?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'worried',
            text: `"Terribly. From what I've gathered, there is a new group that has taken over the <i>business</i> in the city. The Heiten. Apparently, they crushed the Lianjin Shu a couple years ago, and have since been ruling the underworld with an iron fist. As for my father? Nothing. Not even a whisper."`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'startled',
            text: `"Honestly, I haven't a clue where to even- Hey!" Aei Ma exclaims as a man bumps into the pair of you. "Watch where you're going, you oaf!"`,
          },
          {
            kind: 'speech',
            character: suspiciousMan.name,
            pose: 'smug',
            text: `The man turns around, his eyes hidden beneath the brim of his hat, and smiles coldly. "The cloak sends their regards, Aei Ma. Your pocket contains the answers you seek."`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'shouting',
            text: `"Hey, what does that mean!?" Aei Ma calls, but the man turns and slips into the crowd, and is suddenly just gone. "My pocket? What?"`,
          },
          {
            kind: 'text',
            text: 'Her expression turns from annoyance to surprise as she pats her side, and pulls out a small, folded piece of paper.',
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'thoughtful',
            text: `"How did this... that man. Who...?" She murmurs as she unfolds it. Scanning over the contents, her eyes widen, then she hands it to you.`,
          },
          {
            kind: 'text',
            text: `It simply reads:
            <br />
            '<b><i>Your father is being held in the ancient tunnels beneath the southern wall of the Nine Mountain Sect Branch.</i></b>'`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"This seems a bit suspicious."`,
                children: [
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'worried',
                    text: `"I couldn't agree more. But... what choice do we have? It's not like I have any other leads."`,
                  },
                ],
              },
              {
                text: `"We should go check it out."`,
                children: [
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'serious',
                    text: `"Yes, but not carelessly. If the Heiten really do have my father captive, then we need to be smart about this. Careful."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'serious',
            text: `"Leave it with me, I'll go check out if this information is true. If it is, and if I can confirm it, then I'll need your help. I can't do this alone."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I've got your back."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'smiling',
            text: `"I know, and thank you. See you soon, {forename}."`,
          },
        ],
      },
    },
    {
      kind: 'wait',
      hint: 'Wait for Aei Ma to finish her investigation.',
      months: 2,
    },
    {
      kind: 'event',
      hint: 'Meet with Aei Ma in Shen Henda.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaCityStreetName,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'serious',
            text: `Aei Ma waves you over as you approach, her face serious. "Hey there, {forename}. I've been waiting for you, and I've got news. That note was right, the Heiten are set up below the sect. My father is there, I'm sure of it, and I'm going to need your help to get him out."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I'm in. What's the plan?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'stern',
            text: `"I think we need to hit the base hard and fast. The Heiten are no pushovers, and they have multiple members in <rlm>Core Formation</rlm>. We need to be in and out before they can react and shut us down. Once we have my father, we can barricade ourselves in for long enough that these Transport Seals can activate and teleport us away."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Sounds simple enough."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'serious',
            text: `"Hopefully simple enough that there's little to go wrong. I'll meet you at the entrance to the tunnels at midnight. Be ready, {forename}. This is going to be dangerous."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Meet with Aei Ma at the entrance to the tunnels.',
      completionCondition: sinsOfTheFatherRescueComplete,
      event: {
        location: shenHendaSectBranchName,
        steps: [
          {
            kind: 'location',
            location: shenHendaCityTunnelsName,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'serious',
            text: `"Hey, {forename}. You ready for this?" Aei Ma asks, her voice low.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"As I'll ever be."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: aeiMaName,
            text: `"Good. I think there's about a dozen Heiten thugs on our route in there, and they're all armed. We need to be quick, and we need to be careful. Let's go."`,
          },
          {
            kind: 'teamUp',
            character: aeiMaName,
          },
          {
            kind: 'text',
            text: 'Like an arrow from a bow, the pair of you explode into a sprint down the tunnel, slamming through the door and into the room beyond. The men within surge to their feet with surprised shouts, cards and drinks flying to the floor as they reach for their weapons.',
          },
          {
            kind: 'combat',
            enemies: heitenThugs,
            numEnemies: 3,
            victory: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'shouting',
                text: `"{forename}, nice work!" Aei Ma shouts as the last thug falls. "Quick, onto the next room before they can regroup!"`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You stumble and fall beneath the assault, only barely saved by Aei Ma hauling you to your feet. Beating a running retreat, the pair of you escape into the tunnels.',
              },
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'stern',
                text: `"{forename}, what the hell. You need to be more careful. They are going to be on high alert now, so lets try this again some other time."`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            kind: 'text',
            text: 'You kick open the next door, this time entering what seems to be an alchemy workshop. A row of cauldrons stands along the far wall, with neat crates of ingredients stacked beside them. A crowd of Heiten thugs surround the cauldrons, a crowd that turns to face you, their expressions dark and angry.',
          },
          {
            kind: 'speech',
            character: thug.name,
            pose: 'stern',
            text: `"Hey, what are you doing here? You'll pay for this!"`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'shouting',
            text: `"{forename}, let's crush these scum too!"`,
          },
          {
            kind: 'combat',
            enemies: heitenThugs,
            numEnemies: 4,
            victory: [
              {
                kind: 'speech',
                character: aeiMaName,
                text: `"Excellent! The plans say the prison cells are just beyond this room. Lets go!"`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You stumble and fall beneath the assault, only barely saved by Aei Ma hauling you to your feet. Beating a running retreat, the pair of you escape into the tunnels.',
              },
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'stern',
                text: `"{forename}, what the hell. You need to be more careful. They are going to be on high alert now, so lets try this again some other time."`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            kind: 'text',
            text: 'Bursting through the next door lands you in a circular chamber, with small, barricaded doors lining its walls. Even more thugs fill this room, standing around a specific door against the far wall, weapons drawn and ready for a battle.',
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'shouting',
            text: `"Where is Baotu!?" Aei Ma demands, her voice echoing through the chamber.`,
          },
          {
            kind: 'speech',
            character: thug.name,
            pose: 'stern',
            text: `"The Lianjin Shu are done. You won't get away with defying the Heiten!"`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'stern',
            text: `"Fine, I guess we do this the hard way. {forename}, let's destroy them."`,
          },
          {
            kind: 'combat',
            enemies: heitenThugs,
            numEnemies: 5,
            victory: [],
            defeat: [
              {
                kind: 'text',
                text: 'You stumble and fall beneath the assault, only barely saved by Aei Ma hauling you to your feet. Beating a running retreat, the pair of you escape into the tunnels.',
              },
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'stern',
                text: `"{forename}, what the hell. You need to be more careful. They are going to be on high alert now, so lets try this again some other time."`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            kind: 'text',
            text: 'The sound of pounding feet from elsewhere in the complex fills your ears.',
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'shouting',
            text: `"Quick, we need to move before reinforcements arrive! My guess is that he's in that room." Aei Ma says, pointing to the door the thugs had been guarding.`,
          },
          {
            kind: 'text',
            text: "It takes the pair of you two kicks to break the door open, and reveal the room within. It's tiny, barely large enough for the stone slab-bed that fills its far end. On it sits a red haired man, legs crossed and eyes closed, evidently meditating. Slowly, he opens his eyes and looks up at the pair of you, his expression unreadable.",
          },
          {
            kind: 'speech',
            character: baotuMaName,
            text: `"Look who came back. You're looking well, Aei Ma."`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'angry',
            text: `"Shut up. {forename}, get us out of here. I'll hold them off." Aei Ma snarls, before slamming the door shut and wedging a chair beneath the handle.`,
          },
          {
            kind: 'text',
            text: "You pull three Transport Seals from your spatial ring, and start their activation with a pulse of qi. One you press to Baotu's chest, one to your own, and the last you place against Aei Ma's back. Qi builds in the room as the seals fill the arrays inscribed into their surface, just as a heavy thud against the door shakes the room.",
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'startled',
            text: `"Shit, they got here faster than I thought!" Aei Ma says, throwing her weight against the door. "{forename}, where are those seals at!? We need to get out, now!"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Almost there!"`,
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'Aei Ma staggers back a step as the door bucks, splintering under the impact of a powerful technique. But, the Heiten are too late. The seals finally complete their work, a pale cyan glow enveloping the three of you, and then suddenly you are <i>somewhere else</i>.',
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'laughing',
            text: `"Yes! We did it!" Aei Ma shouts, punching the air in glee. "They didn't stand a chance... Hey!" Turning, she sees Baotu striding out of the seal arrival chamber. "Where are you going!?"`,
          },
          {
            kind: 'speech',
            character: baotuMaName,
            text: `"Things need to be sorted."`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'startled',
            text: `"But, I just saved you. You owe me answers!"`,
          },
          {
            kind: 'speech',
            character: baotuMaName,
            text: `"Well, you'd best stop yammering and start walking then. Time waits for no man."`,
          },
          {
            kind: 'flag',
            flag: sinsOfTheFatherRescueComplete,
            value: '1',
            global: true,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'weary',
            text: `"I, uh... Argh!" Aei Ma growls, before turning to you. "Thanks, {forename}. I'll catch up with you later." Turning back to the disappearing back of her father, she launches into a jog. "Don't you walk away from me!"`,
          },
        ],
      },
    },
    {
      kind: 'wait',
      hint: 'Let Aei Ma catch up with her father.',
      months: 2,
    },
    {
      kind: 'event',
      hint: 'Meet Aei Ma in Shen Henda City.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaCityStreetName,
          },
          {
            kind: 'text',
            text: 'You head to Aei Ma in one of the upper floor rooms of the Swallow and the Sparrow, a small tea house in the city. As you approach the door, muffled voices slowly become audible.',
          },
          { kind: 'setMultiCharacter', left: [aeiMaName], right: [baotuMaName] },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'stern',
            text: `"...you serious? You think I'm just going to let you set the Lianjin Shu back up? Your old age must be making you senile, father."`,
          },
          {
            kind: 'speech',
            character: baotuMaName,
            text: `"So you think the Heiten are better, is that it? You think the abuses, the corrupted pills, the extortion that they inflict is better than our guardianship?" Baotu Ma says, his voice deep and raspy. As you enter the room, he nods to you, gesturing at a cushion beside Aei Ma.`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'stern',
            text: `Aei Ma completely ignores you as you sit, focused purely on her father. "Better? No. The same? Yes. What's the point in bringing them down if you are just going to move in and do the same thing?"`,
          },
          {
            kind: 'speech',
            character: baotuMaName,
            text: `"This city needs stability, girl. The people need what my organisation can provide. The Heiten are nothing but thugs, and you know it."`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'angry',
            text: `"I can't believe this! Mother would be disgusted if she could see you-"`,
          },
          {
            kind: 'speech',
            character: baotuMaName,
            pose: 'angry',
            text: `Baotu's eyes flash, and he slaps a hand down onto the table. "Your mother? Your <i>mother</i>!? Girl, have you thought all this time that..." He trails off, rubbing his face with one hand. When he speaks again, his voice is even deeper. "Heavens above, the Lianjin Shu is <i>her</i> organisation, not mine."`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'startled',
            text: `"W-what?"`,
          },
          {
            kind: 'speech',
            character: baotuMaName,
            pose: 'angry',
            text: `"You think that I could hide anything from her? She was a <rlm>Life Flourishing</rlm> cultivator, Aei Ma. The Lianjin Shu was her idea, her plan to help keep the city safe. To keep the people safe. The lesser of two evils."`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'worried',
            text: `"No. That doesn't make any sense. You're lying, the Lianjin Shu does nothing but harm people, get them addicted and exploit them!"`,
          },
          {
            kind: 'speech',
            character: baotuMaName,
            pose: 'angry',
            text: `"Exploit them? The people come to us, to have a way to break through. Do you know how many mundane people die every day from qi-poisoning, from a careless swipe of a cultivator, from a rampaging spirit beast? Too many. Without power, the people are nothing. The Lianjin Shu gives them power."`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'worried',
            text: `"B-but, the enforcement. What you had me do..."`,
          },
          {
            kind: 'speech',
            character: baotuMaName,
            pose: 'shrugging',
            text: `"Oh, you think spirit stones grow on trees, do they? That I have an infinite pool of wealth with which to produce these products? No, it is only fair that those who use our heavily discounted services pay a small fee for the privilege. Without some force, we would grind to a halt and collapse."`,
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'angry',
            text: `"This... No, I just can't. I just CAN'T!" Aei Ma says, before springing to her feet and storming from the room.`,
          },
          { kind: 'setCharacter', character: baotuMaName },
          {
            kind: 'speech',
            character: baotuMaName,
            pose: 'weary',
            text: `Baotu watches her go, before turning to you. "{forename}, is it? I wanted to thank you, for helping me, and for helping my daughter. I feel she will need an ally, especially now. She's always put her mother on a pedestal, but she can't hide from the truth forever."`,
          },
          {
            kind: 'speech',
            character: baotuMaName,
            pose: 'shrugging',
            text: `"I, also, always pay my debts. From what I hear, you are quite the impressive cultivator and crafter. Here, you might find this to be of use to you." He says, before sliding a small recipe book across the table to you.`,
          },
          {
            kind: 'addItem',
            item: {
              name: healthIncreaseRoomBlueprintIIIRecipe.name,
            },
            amount: '1',
          },
          {
            kind: 'speech',
            character: baotuMaName,
            pose: 'shrugging',
            text: `"Now, do you have any questions?"`,
          },
          ...createQuestionAnswerList(
            'questions',
            [
              {
                question: `"In your eyes, how much truth is there in Aei Ma's accusations?"`,
                answer: [
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    text: `"The girl has a rather warped view of what we do." Baotu says, holding up a hand. "But there is some truth in what she says. The people we work with, that we help, they are not the lucky few born to cultivate like you. That makes them desperate, bitter, and sometimes dangerous. Force is needed to keep order, and to stop those who would take advantage of our kindness."`,
                  },
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    pose: 'weary',
                    text: `"Those who cannot pay, or who borrow beyond their means, simply have to help the organisation in other ways. Be that through labour, materials, influence, or simply as trial subjects for the latest alchemical developments. This simple system has allowed us to keep going all this time."`,
                  },
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    text: `"Now, did you have any other questions?"`,
                  },
                ],
              },
              {
                question: `"How did you get captured?"`,
                answer: [
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    pose: 'angry',
                    text: `Baotu's face darkens. "Treachery, the most classic downfall of any organisation. I should have expected as much to happen, once the Heiten started to move against us in earnest. A lieutenant of mine evidently was more purchasable than I had thought, and he led them right to me. Poisoned the wine in the middle of a meeting, almost right before our noses. Before I knew it, the Heiten were on us and I was being dragged away."`,
                  },
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    pose: 'weary',
                    text: `"Luckily, they knew little of our alchemical secrets, those that gave us the power in the city we held. As a result, they needed to keep me alive and fed, hoping to extract my secrets so they could fully take our place. I, obviously, divulged nothing, but I appreciated the save from that place nonetheless."`,
                  },
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    text: `"Now, did you have any other questions?"`,
                  },
                ],
              },
              {
                question: `"What are you going to do now?"`,
                answer: [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: `${cloakOfShadows2} == 1`,
                        children: [
                          {
                            kind: 'speech',
                            character: baotuMaName,
                            pose: 'weary',
                            text: `"I need to regroup, take stock of my remaining forces, and reconnect with my old allies. I hear you may have already met one, Mei Chenmai. Only once I know where I stand can I make a move against the Heiten."`,
                          },
                        ],
                      },
                      {
                        condition: `1`,
                        children: [
                          {
                            kind: 'speech',
                            character: baotuMaName,
                            pose: 'weary',
                            text: `"I need to regroup, take stock of my remaining forces, and reconnect with my old allies. Only then can I make a move against the Heiten."`,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    text: `"Now, did you have any other questions?"`,
                  },
                ],
              },
              {
                question: `"What happened between you an Aei Ma to make her so angry at you?"`,
                answer: [
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    pose: 'shrugging',
                    text: `Baotu shrugs. "Where do I even begin? Her mother maybe. Keiai was many things, but easy to live with was not one of them. We fought constantly. But she was a <rlm>Life Flourishing</rlm> cultivator, and I a <rlm>Core Formation</rlm>. She won every time. Aei Ma was therefore always presented with one side of the story, <i>her</i> side."`,
                  },
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    pose: 'weary',
                    text: `"When Keiai vanished, and Aei came to live with me, she was already bitter. She'd been sheltered from our work in the city, and the sudden shock of that at such a point of her life was too much. She saw only the bad." He lets out a long sigh. "Not much I could do, at that point. The arguments got louder and louder. Then, one day, she was gone. Reports placed her at the Nine Mountain Sect entrance examination, and then shortly after on the caravan heading south. I knew she would be safe there, so I let her go."`,
                  },
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    pose: 'weary',
                    text: `"Looking at her now, it seems we both made the right decision on that day."`,
                  },
                  {
                    kind: 'speech',
                    character: baotuMaName,
                    text: `"Now, did you have any other questions?"`,
                  },
                ],
              },
            ],
            { question: `"No, I think I'm good."`, answer: [] },
          ),
          {
            kind: 'speech',
            character: baotuMaName,
            text: `"Well then, I think it is time for me to be off. Look after my daughter, {forename}. She's going to need you."`,
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      hint: 'Speak to Aei Ma.',
      character: aeiMaName,
      event: [
        {
          kind: 'text',
          text: 'You find Aei Ma sitting on a patch of grass, staring up at the clouds slowly rolling across the sky.',
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'worried',
          text: `"{forename}, hey." She says as you approach.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"How are you holding up?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'worried',
          text: `"I've been better. I just... I don't know what to think. I thought I was doing the right thing, but now... I just don't know." She lets out a long sigh. "I'm glad you're here, though. I don't think I could have done any of this without you."`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'thoughtful',
          text: `"I just think that I'll give it a while. To get it all straight in my head. My father seems to be content to just gather his strength and regroup for now, so there is no pressure to deal with all... this." She makes a vague gesture with one hand.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Well, when you are ready, I'm there."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'smiling',
          text: `"Thank you, {forename}. I'll see you around."`,
        },
        {
          kind: 'approval',
          character: aeiMaName,
          amount: '5',
        },
      ],
    },
  ],
  rewards: [],
};
