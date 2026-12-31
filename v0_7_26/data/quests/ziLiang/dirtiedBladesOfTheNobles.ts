import { Quest } from '../../../types/quest';
import { shiShu } from '../../characters/shiShu';
import { sketchyJinshuNobleThug } from '../../characters/sketchyJinshuNobleThug';
import {
  ziLiangName,
  ziLiangRefuseCleared,
  ziLiangRefuseClearedMonth,
} from '../../characters/ziLiang/ziLiangFlags';
import { craftCritRoomMap } from '../../house/craftCritRoom';
import { blueprintMap } from '../../items/blueprints/blueprints';
import { discardedRemnant } from '../../items/material/discardedRemnant';
import { mysticalEcho } from '../../items/material/mysticalEcho';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { greaterSpiritGrass } from '../../items/material/spiritGrass';
import { healingPillMap, healingPillPlusMap } from '../../items/pills/combatPills/healingPill';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import {
  refuseShowerHiddenBaseName,
  refuseShowerName,
  shenHendaLibraryName,
} from '../../locations/locationNames';
import { shenHendaCity } from '../../locations/qiCondensation/shenHendaCity';
import { sketchyNobleThugJinshu } from '../../monsters/ziLiang/nobleThugManJinshu';
import { sketchyNobleThug3 } from '../../monsters/ziLiang/nobleThugWomanJinshu';
import { deliveryDelivered, insigniaSpotted } from '../questFlags';
import { lostDelivery } from './lostDelivery';
import { getRelPathFlag } from '../../../util/getRelPathFlag';

const ziLiangLoversPath = `${getRelPathFlag(ziLiangName, 'lovers')} == 1`;
const ziLiangSwornPath = `${getRelPathFlag(ziLiangName, 'sworn')} == 1`;
const ziLiangPastSwornSibling = `(${ziLiangLoversPath}) || (${ziLiangSwornPath})`;

export const dirtiedBladesOfTheNobles: Quest = {
  name: 'Dirtied Blades',
  description:
    'Zi Liang was attacked by some cultivators bearing a strange insignia, and has asked you to investigate.',
  category: 'side',
  steps: [
    {
      kind: 'speakToCharacter',
      character: shiShu.name,
      hint: `Go to the librarian in ${shenHendaCity.name} and speak to her.`,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'text',
          text: `You approach Shi Shu while she's sorting through a pile of records.`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          text: `Shi Shu looks up at you as you near, placing the papers she is holding to the side atop a stack of similar ones. "Oh welcome, did you need help finding something?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I want to learn about the group this marking belongs to"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'examining',
          text: `She receives the insignia and takes a closer look. "Where did you find this?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"On some people who attacked my friend"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'thoughtful',
          text: `"I seem to recall something about this, it's vaguely familiar..." Shi Shu mutters. "For it to be taken... No, but their operations almost never fail."`,
        },
        {
          kind: 'text',
          text: `"Can you show me to some reference books for common symbols or insignias, so I can find out more?"`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          text: `Ending her train of thought, Shi Shu looks back at you. "If it's what I think it is, I'll doubt you'll find much by just looking around. How about you leave it with me, and I'll see if I can find out where I've seen this before?"`,
        },
      ],
    },
    {
      kind: 'wait',
      months: 2,
      hint: `Shi Shu asked for some time to research the insignia.`,
    },
    {
      kind: 'speakToCharacter',
      character: shiShu.name,
      hint: `Return to Shi Shu to hear what she has discovered.`,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'text',
          text: `You walk in and see Shi Shu smiling with a leaflet of papers in her hands.`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'smiling',
          text: `"Welcome back, you've come right on time. This is what I've discovered from my research, and it was just what I thought it was."`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          text: `"<i>But</i>, I'll need you to do something for me before I offer my hard work just like that. A caravan carrying a book I ordered was meant to arrive recently, but it seems something has happened to it. And on top of it all, the caravan group at the rest stop claims it was sent and will offer no further assistance."`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'worried',
          text: `"My duties here in the archive, and my studies on the materials that do arrive, leave me indisposed and I can't resolve this problem myself. That's where you come in. Check around and find that book for me, and I'll give you these documents."`,
        },
        {
          kind: 'quest',
          quest: lostDelivery.name,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'smiling',
          text: `"So I'll be seeing you later, hopefully with that book."`,
        },
      ],
    },
    {
      kind: 'condition',
      completionCondition: deliveryDelivered,
      hint: `Shi Shu asked you to retrieve her book before revealing the information she uncovered. Explore the foothills for clues.`,
    },
    {
      kind: 'speakToCharacter',
      character: shiShu.name,
      hint: `You've returned Shi Shu's book, and she's ready to explain those insignias to you.`,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'text',
          text: `You return finding Shi Shu waiting in the archive, waiting for you.`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          text: `"Follow me, what I've learned should be heard by us and us alone."`,
        },
        {
          kind: 'text',
          text: `Shi Shu leads you deep into the archives, into dusty corriders filled with fewer and fewer people, until eventually you are both alone.`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'stern',
          text: `"Here we can have a bit of privacy, as what I'll reveal is a dangerous subject. If the wrong people overheard this, and that <i>I</i> was the one who told you, we will both become targets."`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'thoughtful',
          text: `"As I had suspected, the insignia you brought me matches the one utilized by the Andao of the ancient Azurite Empire. The empire has long since fallen, though some of its descendants remain. The House of Jinshu. I'm sure you can now see the threat."`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          text: `"The Andao were a military unit responsible for exercising regular control on the unrulier parts of the empire, but they had another darker use. Eliminating those who were deemed a threat to the power or stability of the nation."`,
        },
        {
          kind: 'label',
          label: 'noblesAssociation',
        },
        {
          kind: 'label',
          label: 'noblesAssociation',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What's the benefit of these thugs carrying that insignia then?"`,
              showCondition: `justThugs == 0`,
              children: [
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'smug',
                  text: `Shi Shu smirks "That's assuming they're still just thugs."`,
                },
                {
                  kind: 'flag',
                  flag: 'justThugs',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'thoughtful',
                  text: `"I suspect they are simply disguised to avoid widespread anger against the noble houses from the result of their orders."`,
                },
                {
                  kind: 'gotoLabel',
                  label: 'noblesAssociation',
                },
              ],
            },
            {
              text: `"Are you saying this 'ancient military unit' is still around, targeting my friend?"`,
              showCondition: 'stillAround == 0',
              children: [
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'stern',
                  text: `"I'm saying the fall of an empire doesn't necessarily mean the rulers disappeared. The House of Jinshu, like the other noble houses, fell from their once unrivaled supremacy. Their forces and connections they built similarly haven't totally vanished."`,
                },
                {
                  kind: 'flag',
                  flag: 'stillAround',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'speech',
                  character: shiShu.name,
                  text: `"They've depreciated from their prime, but if you were once at the top, would you be happy having fallen? This is likely just one of their many methods to maintain their reign."`,
                },
                {
                  kind: 'gotoLabel',
                  label: 'noblesAssociation',
                },
              ],
            },
            {
              text: `"I noticed the thugs who pursued me were also wearing this same insignia"`,
              showCondition: `${insigniaSpotted} && sameInsignia == 0`,
              children: [
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'thoughtful',
                  text: `"If the Andao's purpose remains the same, it'd make sense, given the contents of the book you retrieved."`,
                },
                {
                  kind: 'flag',
                  flag: 'sameInsignia',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'worried',
                  text: `"If it were given any more time, that book would've been destroyed like many other similar research journals."`,
                },
                {
                  kind: 'gotoLabel',
                  label: 'noblesAssociation',
                },
              ],
            },
            {
              text: `"So this is the handiwork of the House of Jinshu?"`,
              showCondition: `stillAround == 1 && justThugs == 1`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'worried',
          text: `"Given the encounters you've had, they do match the description <i>suspiciously</i> closely. The reason behind the Andao's movements are unknown. But the end result is always the same. They go to great lengths to eliminate the cultivation methods spread amongst the people, recounts of great cultivators of the past, and target anyone who is crossing their line."`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'thoughtful',
          text: `"Of course it's partially speculative, but I'm sure you've experienced first hand what I mean. Many of the noble scions aren't exactly advocates of equality or unsolicited kindness."`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'stern',
          text: `"The only other information I can give is that the House of Jinshu have started a sudden operation that involves 'cleansing' the refuse shower. Perhaps you can investigate and find out if they truly are the ones who targeted your friend."`,
        },
        {
          kind: 'label',
          label: 'shiShuLore',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Why are you helping me go against the nobles?"`,
              showCondition: `shiShuQuestion == 0`,
              children: [
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'thoughtful',
                  text: `"The only reason I took this role was to acquire all the knowledge I could. It's my ambition to find out the histories of this world. But my duties have become ever so frivolous."`,
                },
                {
                  kind: 'speech',
                  character: shiShu.name,
                  text: `"This is all thanks to the suppression of those same nobles. Any information is suppressed, books are collected and destroyed, and anyone who knows too much and who can't be controlled, will be handled. <i>That's</i> why we had to be careful with this meeting, this is directly against their interests."`,
                },
                {
                  kind: 'flag',
                  flag: `shiShuQuestion`,
                  value: `1`,
                  global: false,
                },
                {
                  kind: 'speech',
                  character: shiShu.name,
                  pose: 'smiling',
                  text: `"With my level, I can be respected and let be, but my power isn't unparalleled. I've become a thorn in their side, all because I've been searching for remnants of documents that they haven't found yet."`,
                },
                {
                  kind: 'gotoLabel',
                  label: 'shiShuLore',
                },
              ],
            },
            {
              text: `"Thank you for all of your help."`,
              children: [
                {
                  kind: 'speech',
                  character: shiShu.name,
                  text: `"I just held up my side of the bargain. It was a plus to get a little bit of payback against the noble houses with this. But like I said earlier, be careful with this knowledge. Their control and reach is vastly widespread, and only they know their limits. So be careful."`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'speakToCharacter',
      character: ziLiangName,
      hint: `Zi Liang will be interested in knowing about the lead you've discovered. Return to him and discuss what to do next.`,
      event: [
        {
          kind: 'speech',
          character: ziLiangName,
          pose: 'smiling',
          text: `"Oh {forename}, good to see you. Haven't had any trouble since we escaped together, I hope?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"None I haven't walked myself into"`,
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'worried',
                  text: `"Sounds like you've been through a bit yourself, huh."`,
                },
              ],
            },
            {
              text: `"Luckily not, no"`,
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'smiling',
                  text: `"That's good to hear at least."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: ziLiangName,
          pose: 'shrugging',
          text: `"I had one more encounter within the city, but I handled it. Luckily the city does seem to be much safer, especially near the main streets."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Glad you're fine then. I come bearing some new information regarding your attackers too"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: ziLiangName,
          text: `"What have you found out?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"It seems likely that your pursuers are either the Jinshu themselves, or acting on their orders"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: ziLiangName,
          pose: 'thoughtful',
          text: `"That lines up with the little I could find out in this time too. The one who attacked me in the city had an insignia as well, so I was asking around myself."`,
        },
        {
          kind: 'speech',
          character: ziLiangName,
          pose: 'thoughtful',
          text: `"So it really is the nobles... What do they want from me, and why are they so persistent with it?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I was also suggested to investigate their recent actions in the Refuse Shower. Maybe we can force some information out of them there, go on the offensive"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: ziLiangName,
          pose: 'smiling',
          text: `"Well that's much more of a lead than I could find, so it's a place to start. I'll meet you there {forename}."`,
        },
      ],
    },
    {
      kind: 'event',
      hint: `Head to the Refuse Shower to meet up with Zi Liang.`,
      event: {
        location: refuseShowerName,
        steps: [
          {
            kind: 'text',
            text: `Arriving in the Refuse Shower you find Zi Liang waiting, watching a group eliminate a corrupted cultivator.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'worried',
            text: `"You're here {forename}. This place is disgusting, the qi is in constant chaos, and it even has a corrupting effect. Look down over there, it sure looks like nothing is wrong with them so far. I can't say wiping out those corrupted cultivators is noble, but to get to a state that far gone nothing can be done for them."`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'thoughtful',
            text: `"The only question is what else are they doing down here. Is this really it?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Have you seen any patterns?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: ziLiangName,
            text: `"Nothing substantial yet, the times they patrol, the paths they take, and who makes up each patrol party seems to be random. Even their ending location is different every time. They're all over, but have no set presence at the same time. All I've gathered so far is they always have at least one late stage Qi Condensation with them when they go out."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"It would've long been discovered by others if it were easy"`,
                children: [],
              },
              {
                text: `"Shi Shu seemed confident the Jinshu and your attackers are connected, so let's keep at it"`,
                showCondition: insigniaSpotted,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'thoughtful',
            text: `"I'm going to camp out here for a while and see if I can learn more of their habits, maybe discover where they gather. Meet me back here in a couple months, hopefully by then I'll have some more substantial information."`,
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 2,
      hint: `Zi Liang is staking out the Refuse Shower. Give him some time to gather information.`,
    },
    {
      kind: 'event',
      hint: `Zi Liang has gathered some information and is ready to execute a plan. Meet up with him at the Refuse Shower to hear what he has discovered.`,
      completionCondition: `baseCleared == 1`,
      event: {
        location: refuseShowerName,
        steps: [
          {
            kind: 'text',
            text: `You arrive to see an exhausted looking Zi Liang.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'pointing',
            text: `"{forename}, come over and look at this."`,
          },
          {
            kind: 'text',
            text: `In an area below the two of you, within a nearly totally collapsed ruin, you spot a pair of cultivators seemingly guarding nothing.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            text: `"Those two down there will be swapped out in just a moment... There!"`,
          },
          {
            kind: 'text',
            text: `In the moment Zi Liang exclaims, you barely notice that the two cultivators are now different people, with the same clothes and the same stance.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'thoughtful',
            text: `"Through sheer luck I followed a party that was gravely injured while patrolling, and they rushed to this spot. As soon as they got to this ruin, they vanished. There must be some sort of formation placed that hides away the entrance or area. I've managed to determine exactly when the swap happens as I showed, so if we wait for the next swap I think we can surprise them and then work together to destroy the formation. What do you say?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Let's do it"`,
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'smiling',
                    text: `"Excellent, then we just have to wait for the next shift change."`,
                  },
                ],
              },
              {
                text: `"I'm not ready yet"`,
                children: [
                  {
                    kind: 'exit',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: `You wait in the shadows until the sun falls into dusk. Then, Zi Liang stands up and motions you to get up.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'shouting',
            text: `"It's time, let's move, the window is short!"`,
          },
          {
            kind: 'teamUp',
            character: 'Zi Liang',
          },
          {
            kind: 'text',
            text: `Together, you leap from your hiding spot and land in front of the pair. As you do, you notice their lower jaws become more aged and masculine as the swap happens.`,
          },
          {
            kind: 'combat',
            enemies: [sketchyNobleThugJinshu],
            numEnemies: 2,
            victory: [
              {
                kind: 'money',
                amount: `25000`,
              },
              {
                kind: 'addMultipleItem',
                items: [
                  {
                    item: {
                      name: spiritCoreMap.qiCondensation.name,
                    },
                    amount: '1',
                  },
                  {
                    item: {
                      name: discardedRemnant.name,
                    },
                    amount: '2',
                  },
                  {
                    item: {
                      name: healingPillMap.qiCondensation.name,
                    },
                    amount: '5',
                  },
                ],
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'serious',
                text: `"Great, now let's get to work on the array, before any backup arrives."`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `Getting thrown back, you tumble behind a ruined half-wall.`,
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'shouting',
                text: `"{forename}!"`,
              },
              {
                kind: 'text',
                text: `Zi Liang throws down an orb that explodes into a thick mist, obscuring all vision. Hauling you to your feet, the pair of you flee before the enemy can press their advantage.`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          { kind: 'pose', character: ziLiangName, pose: 'weary' },
          {
            kind: 'text',
            text: `Finishing the battle, Zi Liang and you move to the spot the guards were at.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'thoughtful',
            text: `"How do we get in, can we force it open?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                showCondition: `craftskill >= 150`,
                text: `Attempt to dismantle the formation`,
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'startled',
                    text: `"I didn't realize you were so skilled in this regard, {forename}."`,
                  },
                  {
                    kind: 'text',
                    text: `After some short calculations, you lay a conflicting array that opens a gap revealing an entrance deeper into the ruins.`,
                  },
                ],
              },
              {
                text: `Attempt to break the formation by force`,
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'stern',
                    text: `"Let's try hitting it together, I refuse to believe a shrouding formation can stop our combined might."`,
                  },
                  {
                    kind: 'text',
                    text: `Sending a joint attack at the same point, the formation shudders and begins to crack. Just before breaking a reflective force rushes back at the both of you.`,
                  },
                  {
                    kind: 'changeHp',
                    amount: '-0.5 * maxhp',
                  },
                  { kind: 'pose', character: ziLiangName, pose: 'weary' },
                  {
                    kind: 'text',
                    text: `Both you and Zi Liang are knocked back and cough up a small amount of blood. Your combined efforts however, have shattered the formation revealing an entrance hidden within the ruins.`,
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'worried',
                    text: `"Are you okay {forename}? I didn't expect there to be a hidden defensive aspect to the formation. We should be careful of similar traps as we move inside."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'stern',
            text: `"We should hurry. Defeating the guards and opening the array will have certainly alerted them."`,
          },
          {
            kind: 'location',
            location: refuseShowerHiddenBaseName,
          },
          {
            kind: 'text',
            text: `Entering the formation you find yourself in a massive cave chamber. Looking around, you see a few paths dotting the walls around the chamber.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'thoughtful',
            text: `"They went to a lot of effort to conceal something this big, what's the point of it all?"`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'thoughtful',
            text: `"Where do you think we should begin {forename}? If you need to rest try to be quick. I can protect you until you're ready."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Use a recuperation pill`,
                condition: {
                  kind: 'item',
                  item: { name: recuperationPillMap.qiCondensation.name },
                  amount: 1,
                },
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'worried',
                    text: `"I've got your back, so quickly fix yourself up. We don't know how long it'll be until backup arrives."`,
                  },
                  {
                    kind: 'text',
                    text: `Taking the pill, you work the energy through you as quickly as you can.`,
                  },
                  {
                    kind: 'removeItem',
                    item: {
                      name: recuperationPillMap.qiCondensation.name,
                    },
                    amount: `1`,
                  },
                  {
                    kind: 'changeHp',
                    amount: 'maxhp - hp',
                  },
                ],
              },
              {
                text: `"There's no time, we need to keep moving"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'serious',
            text: `"Alright, let's get moving then. Let's start by heading deeper, maybe we can find some people or records explaining the purpose of this place."`,
          },
          {
            kind: 'text',
            text: `Following a tunnel opposite the entrance, you and Zi Liang find yourselves heading deeper and deeper until finally reaching another chamber. Shimmerstones line the walls, providing enough light for you to see a number of cave abodes dug in every space available.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            text: `"These look like living quarters, but look how empty it is. With how many patrols I saw, there should be plenty of people resting and waiting here."`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'serious',
            text: `"For now, let's split up and search the rooms. Hopefully something here can explain what's going on."`,
          },
          {
            kind: 'text',
            text: `Nodding and moving further into the chamber, you start your search.`,
          },
          {
            kind: 'label',
            label: `choices`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Check the closest room`,
                showCondition: `closestChecked == 0`,
                children: [
                  {
                    kind: 'text',
                    text: `Entering the closest of the cave abodes, you see a standard but messy looking rest space. There is a cultivation mat and a crafting station. Next to the crafting station you find a spatial ring, which you take.`,
                  },
                  {
                    kind: 'addMultipleItem',
                    items: [
                      {
                        item: {
                          name: healingPillPlusMap.qiCondensation.name,
                        },
                        amount: `5`,
                      },
                      {
                        item: {
                          name: spiritCoreMap.qiCondensation.name,
                        },
                        amount: `1`,
                      },
                    ],
                  },
                  {
                    kind: 'flag',
                    flag: 'closestChecked',
                    global: false,
                    value: '1',
                  },
                  {
                    kind: 'text',
                    text: `After removing the items from the ring, you turn to leave.`,
                  },
                  {
                    kind: 'gotoLabel',
                    label: `choices`,
                  },
                ],
              },
              {
                text: `Investigate the chamber`,
                showCondition: `refuseShowerChamberChecked == 0`,
                children: [
                  {
                    kind: 'text',
                    text: `You get close to the wall only to come to an abrupt halt. You suddenly notice that aside from Zi Liang's search, you can't hear any other noises. The previous rooms still had the sounds of wind and the rock settling occasionally.`,
                  },
                  {
                    kind: 'flag',
                    flag: `refuseShowerChamberChecked`,
                    global: true,
                    value: `1`,
                  },
                  {
                    kind: 'text',
                    text: `With an extra layer of caution, you return to where you started to continue your search.`,
                  },
                  {
                    kind: 'gotoLabel',
                    label: `choices`,
                  },
                ],
              },
              {
                text: `Check the furthest room`,
                children: [
                  {
                    kind: 'text',
                    text: `Entering this abode, you can immediately tell a higher ranked member resided here. The qi is thicker here, the cultivation mat is crafted from finer materials, and there is a large array of items stored at the crafting station.`,
                  },
                  {
                    kind: 'text',
                    text: `Lastly, in the back of the room you notice a table with a leaflet of papers spread out on it. Reading through the documents, you find and read through the most recent correspondence the cultivators here had.`,
                  },
                  {
                    kind: 'text',
                    text: `<i>"Our recent battles are working well to improve the combat prowess of our family members. Personally, I still think granting them the protection of a late stage Qi Condensation member is ruining their growth however. Not to mention I'm constantly getting complaints from them wondering why they must waste their time. They all just want to work on their breakthrough, they're unable to recognize the benefit they're receiving learning to lead."</i>`,
                  },
                  {
                    kind: 'text',
                    text: `The correspondence continues on the next page, <i>"Responding to your last letter, your worries are still baseless. I've had our family members patrolling to check for suspicious individuals, and have had no reports back yet. We are still working <b>well</b> under the radar. With the efforts of the Lin, the common people are easier than ever to manipulate and control. Even the dirtiest operations like ours are easily covered up. All these foolish free cultivators think they can excel like us nobles, little do they know that they can't and aren't permitted to exist beyond our bottom line."</i>`,
                  },
                  {
                    kind: 'text',
                    text: `The letter ends, but there are still a couple of pages left behind it. Flipping through you can see lists of names, each with a realm, advancement speed, estimated plateau level, and a threat level. Beside every name, is a small note indicating the action taken. Many have either a simple <i>ignore</i> or <i>hire</i> written, or even the more benign <i>observe</i>. But it is what is written beside any that have a plateau at or beyond pillar creation that turns your blood to ice.
                    <br /><br />
                    Beside those names is written <b><i>eliminate</i></b>.
                    <br /><br />
                    And Zi Liang's is among this group.`,
                  },
                  {
                    kind: 'text',
                    text: `Sucking in a cold breath, you turn to tell Zi Liang of what you just found.`,
                  },
                ],
              },
            ],
          },
          { kind: 'pose', character: ziLiangName, pose: 'thoughtful' },
          {
            kind: 'text',
            text: `Meeting up with Zi Liang you quickly detail what you read in the reports.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'startled',
            text: `"This... After the attacks I knew something must be happening, but for it to be to this extent..." Zi Liang sits with a look of shock and anger on his face.`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'angry',
            text: `"We have to expose this, we have to stop this, we have to do <i>something</i>. They're just flaunting their power and killing people, for <b>WHAT</b>?"`,
          },
          {
            kind: 'text',
            text: `Sitting next to Zi Liang you tap his shoulder and he takes a breath to slowly calm down.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"We will, but first we need to get out of here"`,
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'serious',
                    text: `"Then let's hurry and leave, I might have someone who can help with this."`,
                  },
                  {
                    kind: 'text',
                    text: `As you move to the exit with Zi Liang, an elder man's voice rings out interrupting you.`,
                  },
                ],
              },
              {
                text: `"We should leave quickly, I have a bad feeling about this"`,
                showCondition: `refuseShowerChamberChecked == 1`,
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'stern',
                    text: `"What, the reports of targeted murders wasn't enough to tip the scale?"`,
                  },
                  {
                    kind: 'text',
                    text: `Shaking your head, you gesture around at the room.`,
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: `"Everything is too quiet, not even the sounds of nature are present here. I think this may all have been a trap. Even the reports seem too straight forward and telling"`,
                        children: [],
                      },
                    ],
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'thoughtful',
                    text: `Zi Liang frowns. "With all the patrols this place had, it <i>is</i> strange we have yet to be confronted."`,
                  },
                  {
                    kind: 'text',
                    text: `The moment Zi Liang's voice dies out, an elderly man's voice echoes throughout the entire chamber.`,
                  },
                  {
                    kind: 'speech',
                    character: sketchyJinshuNobleThug.name,
                    text: `"To be able to deduce so much from just this, you're an impressive one. I thought we had left so few clues that you low-lifes would be totally unaware all the way until your demise."`,
                  },
                ],
              },
              {
                text: `"What can we do? If we try to expose this the nobles will double, maybe triple their efforts to silence us"`,
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'stern',
                    text: `"Even so, keeping quiet is just allowing these evil acts to continue. It's disgusting, and the people targeted have done no wrongs. They just cultivated better than some noble scions?"`,
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    text: `"Furthermore, we aren't powerless here. You are a disciple of <b>THE</b> Nine Mountains Sect, and I just so happen to know somebody who holds some weight too. We can flip their ship if you cooperate."`,
                  },
                  {
                    kind: 'text',
                    text: `You nod and gesture to the exit.`,
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: `"We can discuss it more after we leave, we still don't know when more members will return"`,
                        children: [],
                      },
                    ],
                  },
                  { kind: 'pose', character: ziLiangName, pose: 'startled' },
                  {
                    kind: 'text',
                    text: `Right as you turn around you hear an elder voice call out, stopping you in your tracks.`,
                  },
                ],
              },
            ],
          },
          { kind: 'setMultiCharacter', left: [ziLiangName], right: [sketchyJinshuNobleThug.name] },
          {
            kind: 'speech',
            character: sketchyJinshuNobleThug.name,
            pose: 'angry',
            text: `"After all that snooping around, you think you can just walk out? Although we basically allowed you two in here, that doesn't mean we'll allow you to leave."`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'angry',
            text: `"How dare you abuse your power like this? Perfect of you to show yourself, you'll be the first to receive retribution."`,
          },
          {
            kind: 'speech',
            character: sketchyJinshuNobleThug.name,
            text: `"Ah, so you're the one we're supposed to deal with. Quite hot-headed, aren't you? Curious how we haven't handled someone like you yet. Well no matter. My associates here will handle you, so while I'd normally say until next time, we won't be having one. Farewell."`,
          },
          { kind: 'setCharacter', character: ziLiangName },
          {
            kind: 'teamUp',
            character: ziLiangName,
          },
          {
            kind: 'combat',
            enemies: [
              sketchyNobleThugJinshu,
              sketchyNobleThugJinshu,
              sketchyNobleThug3,
              sketchyNobleThugJinshu,
              sketchyNobleThug3,
            ],
            victory: [
              {
                kind: 'text',
                text: `Defeating the foes, you stumble back and regroup with Zi Liang.`,
              },
              {
                kind: 'flag',
                flag: `baseCleared`,
                global: true,
                value: `1`,
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'serious',
                text: `"Let's get out of here. But grab their things, they may have more dirt we can use on them. Hurry though, if they sent this many, they can send more."`,
              },
              {
                kind: 'addMultipleItem',
                items: [
                  {
                    item: {
                      name: blueprintMap[craftCritRoomMap.qiCondensation.name].name,
                    },
                    amount: `1`,
                  },
                  {
                    item: {
                      name: spiritCoreMap.qiCondensation.name,
                    },
                    amount: `3`,
                  },
                  {
                    item: {
                      name: mysticalEcho.name,
                    },
                    amount: `10`,
                  },
                  {
                    item: {
                      name: greaterSpiritGrass.name,
                    },
                    amount: `10`,
                  },
                ],
              },
              {
                kind: `money`,
                amount: `25000`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'Getting knocked to the ground by a puppet and a flying spear swipe, you roll a few times before stopping.',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'shouting',
                text: `"{forename}!"`,
              },
              {
                kind: 'text',
                text: `Zi Liang fends of a few more attacks from the cloaked figures, and rushes over to you. Scooping you up, he executes a few techniques to push the attackers back once again, before jumping on his mount and rushing out of the ruins.`,
              },
              {
                kind: 'flag',
                flag: `baseCleared`,
                global: true,
                value: `1`,
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'weary',
                text: `"Any more of them and we both would've been buried there {forename}. We should be safer again in the city, I'm taking you to a healer."`,
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      hint: `Zi Liang wants to talk to you about what happened in the ruins.`,
      character: ziLiangName,
      completionCondition: ziLiangRefuseCleared,
      event: [
        {
          kind: 'text',
          text: 'You approach Zi Liang, and you can see him scrawling a long message onto some paper.',
        },
        {
          kind: 'speech',
          character: ziLiangName,
          pose: 'smiling',
          text: `"Ah, {forename}, you're here. I was just writing to that helper I mentioned. She's controlling a minor power in the grand scheme of things, but the degree of influence she holds is unquestionable."`,
        },
        {
          kind: 'speech',
          character: ziLiangName,
          pose: 'thoughtful',
          text: `"Oh, on top of that, she did me a favor by sweeping those ruins again. Not a soul around, formations gone, chambers completely empty. I'm betting we can make use of the framework they left behind, and start some sort of safe haven within the Refuse Shower."`,
        },
        {
          kind: 'label',
          label: `finalChoices`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Do you trust this person? No favor is done without a goal behind it in this world"`,
              showCondition: `trustAsked == 0`,
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'serious',
                  text: `"I know, but she's shown me enough sincerity. Part of why I've been safe within the city is due to her after all. If she has ulterior motives, at this point I'm willing to do my part."`,
                },
                {
                  kind: 'flag',
                  flag: `trustAsked`,
                  global: false,
                  value: `1`,
                },
                {
                  kind: 'gotoLabel',
                  label: `finalChoices`,
                },
              ],
            },
            {
              text: `"Do you think it's safe to create something there? This is a noble family after all"`,
              showCondition: `safeAsked == 0`,
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'stern',
                  text: `"It is known by them, but it has been wiped away and abandoned. They are breaking all connections to it, so I think it's safe to reuse. Besides, with the help of some formations and arrays, we can also hide and protect the place ourselves."`,
                },
                {
                  kind: 'flag',
                  flag: `safeAsked`,
                  global: false,
                  value: `1`,
                },
                {
                  kind: 'gotoLabel',
                  label: `finalChoices`,
                },
              ],
            },
            {
              text: `"What are you going to do now? This will cause the nobles' anger to boil over completely"`,
              showCondition: `trustAsked == 1 && safeAsked == 1`,
              children: [
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'thoughtful',
                  text: `"That's what this letter is for. I've finally made up my mind, so I'm going to meet with her again. She said there are tasks only I can do, and it's about time I pay her back. As a plus, she's a powerful backer, so I will be safer than I was before."`,
                },
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'smiling',
                  text: `"Anyway, thank you for helping. After being chased back there, I was furious and wanted to find out who dared to do that so openly. I never would've thought we'd find something like this though. I've pulled you into a real mess."`,
                },
                {
                  kind: 'speech',
                  character: ziLiangName,
                  pose: 'thoughtful',
                  text: `"In the meantime I'll also see if I can get that base refurbished for use. It should take a few months to set everything up and get it checked for security."`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: `"Thank you"`,
                      children: [],
                    },
                  ],
                },
                {
                  kind: 'flag',
                  flag: ziLiangRefuseCleared,
                  global: true,
                  value: `1`,
                },
                {
                  kind: 'flag',
                  flag: ziLiangRefuseClearedMonth,
                  global: true,
                  value: `month`,
                },
                {
                  kind: 'approval',
                  character: ziLiangName,
                  amount: '5',
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: ziLiangPastSwornSibling,
                      children: [
                        {
                          kind: 'speech',
                          character: ziLiangName,
                          pose: 'smiling',
                          text: `"No, again, thank <i>you</i>. Without your help we never would've gotten this far. Take care, {brother/sister}, I'll see you soon."`,
                        },
                      ],
                    },
                    {
                      condition: '1',
                      children: [
                        {
                          kind: 'speech',
                          character: ziLiangName,
                          pose: 'smiling',
                          text: `"No, again, thank <i>you</i>. Without your help we never would've gotten this far. Take care {forename}, until we next meet."`,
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
    },
  ],
  rewards: [],
};
