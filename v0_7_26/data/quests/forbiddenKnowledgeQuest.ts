import { Quest } from '../../types/quest';
import { shenTianCourtName } from '../locations/locationNames';
import { forbiddenTextsUnlocked } from './questFlags';
import { GameEvent } from '../../types/event';
import { genericMaleCultivator3 } from '../characters/genericMaleCultivator3';
import { maxRealmAffinity } from '../../util/maxRealmAffinity';
import { weiGian } from '../characters/weiGian';
import { genericFemaleCultivator2 } from '../characters/genericFemaleCultivator';
import { zihanJinshu } from '../characters/zihanJinshu';
import { genericOldMan2 } from '../characters/genericOldMan2';
import { lingzhiScholar } from '../characters/lingzhiScholar';
import { getPartyUpFlag } from '../../util/getPartyUpFlag';
import { lingxiGianName } from '../characters/lingxiGian/lingxiGianFlags';
import { jiaohuaLinName } from '../characters/jiaohuaLin/jiaohuaLinFlags';

// Flag to track individual house fragments
export const gianFragmentObtained = 'gianFragmentObtained';
export const jinshuFragmentObtained = 'jinshuFragmentObtained';
export const linFragmentObtained = 'linFragmentObtained';

const gianFragmentEvent: GameEvent = {
  location: shenTianCourtName,
  steps: [
    {
      kind: 'text',
      text: "You arrive at the Azure Cloud Pavilion, a breathtaking structure that seems to float among actual clouds. Wisps of mist curl around the blue-jade pillars, and the air thrums with cloud-aligned qi so dense it's almost visible.",
    },
    {
      kind: 'text',
      text: 'Cultivators of House Gian move gracefully through the halls, their flowing robes and calm demeanours reflecting their cloud-arts lineage. You notice that most wear jade pendants similar to those you saw in the archives, marking their status and access privileges.',
    },
    {
      kind: 'text',
      text: 'As you enter the main hall, you spot Wei Gian, easily recognizable by the seven cloud patterns embroidered on his sleeves, a signifier of his highly respected status. He sits in meditation near a central fountain that sprays mist in intricate patterns, seemingly unaware of your presence.',
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      text: 'A senior disciple approaches you. "Master Wei is not receiving visitors today. He prepares for the seasonal cloud ceremony. Return another time."',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Ask ${lingxiGianName} to vouch for you.`,
          showCondition: getPartyUpFlag(lingxiGianName),
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: 'Lingxi steps beside you. "Tell Master Wei that Lingxi Gian has brought a guest to consult Diao Gian\'s contribution to the Concordance. I will vouch for them."',
            },
            {
              kind: 'text',
              text: 'The disciple bows and crosses the hall to Wei Gian. After a brief exchange, Wei rises and beckons you and Lingxi into a private study. He takes a scroll from a hidden compartment and unrolls it on the desk before you.',
            },
            {
              kind: 'speech',
              character: weiGian.name,
              text: '"Lingxi\'s word is sufficient. You may study this copy of Diao Gian\'s writings and take notes, but the scroll stays here. She called the cloud arts the upper gateway of a cultivation system whose other parts had been lost."',
            },
            {
              kind: 'text',
              text: "You copy the passages linking cloud arts to other cultivation traditions. Several refer to principles explained elsewhere, leaving gaps in your notes for the other houses' fragments to fill.",
            },
            {
              kind: 'flag',
              flag: gianFragmentObtained,
              value: '1',
              global: true,
            },
          ],
        },
        {
          text: 'Offer to assist with preparations for the cloud ceremony',
          condition: {
            kind: 'affinity',
            element: 'cloud',
            amount: Math.floor(
              maxRealmAffinity.coreFormation +
                (maxRealmAffinity.pillarCreation - maxRealmAffinity.coreFormation) / 2,
            ),
          },
          children: [
            {
              kind: 'speech',
              character: genericMaleCultivator3.name,
              pose: 'startled',
              text: 'The disciple looks surprised by your offer. "You are familiar with the ceremonial procedures? It is not something outsiders typically participate in."',
            },
            {
              kind: 'text',
              text: 'You explain that while you may not know their specific traditions, you have experience with ceremonial qi manipulation and would be honoured to help in whatever capacity they might need.',
            },
            {
              kind: 'speech',
              character: genericMaleCultivator3.name,
              text: 'After a moment\'s hesitation, he nods. "We are short-handed this season. Follow me."',
            },
            {
              kind: 'text',
              text: 'For the next several hours, you assist with various preparations, arranging ceremonial cloud vessels, aligning qi conduits, and transcribing formation patterns. Your willingness to perform even menial tasks earns approving glances from the Gian disciples.',
            },
            {
              kind: 'text',
              text: 'As the ceremony approaches, Wei Gian himself emerges from meditation to inspect the preparations. He pauses when he sees you, an outsider, carefully adjusting a formation array.',
            },
            {
              kind: 'speech',
              character: weiGian.name,
              pose: 'smiling',
              text: '"You have an unexpected talent for cloud alignments," he observes, watching you work. "Most from outside our tradition struggle with the subtlety required. You have trained in the cloud arts?"',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I have some experience, yes."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: weiGian.name,
              text: '"A cultivator who seeks breadth as well as depth. Refreshing." He gestures for you to follow. "Come, I would know more of your perspective. The ceremony preparations can continue without us for a moment."',
            },
            {
              kind: 'speech',
              character: weiGian.name,
              pose: 'pointing',
              text: 'He leads you to a private study filled with scrolls and artifacts. After a brief conversation about your cultivation journey, he asks, "What brings you to the Azure Cloud Pavilion? Few visit without specific purpose."',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Express interest in the philosophical foundations of cloud arts',
                  children: [
                    {
                      kind: 'speech',
                      character: weiGian.name,
                      pose: 'smiling',
                      text: '"Philosophy, yes. The essence of cloud cultivation lies not merely in technique but in understanding." He nods approvingly. "Diao Gian wrote extensively on this, how cloud arts represent not just manipulation of external phenomena but a way of perceiving reality itself."',
                    },
                    {
                      kind: 'speech',
                      character: weiGian.name,
                      text: '"Her most profound insights concerned what she called \'the upper gateway\' to cultivation understanding, the idea that cloud arts access the most refined and ethereal aspects of qi, closest to its primordial state."',
                    },
                  ],
                },
                {
                  text: 'Inquire about theoretical connections between different cultivation traditions',
                  children: [
                    {
                      kind: 'speech',
                      character: weiGian.name,
                      pose: 'smiling',
                      text: '"You touch directly on one of cultivation\'s great mysteries." His voice becomes more animated. "Why do distinct traditions, cloud, blood, weapon, and so forth, show such striking theoretical parallels despite their apparent differences?"',
                    },
                    {
                      kind: 'speech',
                      character: weiGian.name,
                      text: '"Diao Gian believed these traditions were not separate developments but fragments of a unified understanding. She wrote extensively about what she called \'the upper gateway\', how cloud arts access the most refined aspects of a comprehensive cultivation system."',
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: weiGian.name,
              pose: 'smiling',
              text: '"Your assistance today and your thoughtful questions have earned a small privilege. This," he retrieves an ancient scroll from a hidden compartment, "is a copy of Diao Gian\'s contribution to what Lu Bu Lin later called \'The Concordance of Three Origins.\'"',
            },
            {
              kind: 'speech',
              character: weiGian.name,
              pose: 'examining',
              text: '"It proposes that cloud arts represent one aspect, what she termed \'the upper gateway\', of a comprehensive cultivation system that became fragmented in antiquity. Her theories align with similar work by the founders of the other great houses, though such connections are rarely acknowledged publicly."',
            },
            {
              kind: 'speech',
              character: weiGian.name,
              text: '"I must return to the ceremony preparations, but you may remain here for a short time to review this material. It cannot leave this room, but you are welcome to take notes on its contents."',
            },
            {
              kind: 'text',
              text: "After Wei Gian departs, you carefully examine the scroll, documenting Diao Gian's insights on the relationship between cloud arts and other cultivation traditions. It is, however, incomplete. You can only hope the other fragments will provide the missing pieces.",
            },
            {
              kind: 'flag',
              flag: gianFragmentObtained,
              value: '1',
              global: true,
            },
          ],
        },
        {
          text: 'Return at a later time',
          children: [
            {
              kind: 'text',
              text: 'Seeing how busy the pavilion is, you decide to return at a later time.',
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
};

const jinshuFragmentEvent: GameEvent = {
  location: shenTianCourtName,
  steps: [
    {
      kind: 'text',
      text: 'The Forging Grounds of House Jinshu stand in stark contrast to the ethereal elegance of the Gian pavilions. Here, the air thrums with the rhythmic pounding of inscribed hammers and the hiss of metal being quenched in qi-infused waters.',
    },
    {
      kind: 'text',
      text: 'Weapon cultivators move with precise, deliberate motions, their bodies honed to the same perfect balance as the blades they craft. The complex is a harmony of function and form, every surface, every tool designed with both practical purpose and symbolic meaning.',
    },
    {
      kind: 'text',
      text: 'At the center of the largest forge works Zihan Jinshu, distinguished by the intricate weapon-pattern tattoos that spiral up his arms, living diagrams of formation circuits that enhance his crafting abilities. He works intensely, seemingly oblivious to your arrival.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      pose: 'stern',
      text: 'A stern-faced disciple intercepts you. "Master Zihan does not welcome interruptions during his work cycles. State your business or depart."',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Offer to demonstrate an unusual forging technique',
          condition: {
            kind: 'multiple',
            conditions: [
              {
                kind: 'affinity',
                element: 'weapon',
                amount: Math.floor(
                  maxRealmAffinity.coreFormation +
                    (maxRealmAffinity.pillarCreation - maxRealmAffinity.coreFormation) / 2,
                ),
              },
              {
                kind: 'socialStatistic',
                stat: 'craftskill',
                amount: 200,
              },
            ],
          },
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator2.name,
              pose: 'startled',
              text: 'The disciple raises an eyebrow, scepticism evident. "Master Zihan has studied every known forging method in the realm. What could you possibly demonstrate that he hasn\'t seen?"',
            },
            {
              kind: 'text',
              text: "With a gesture, you form a small, intricate weapon formation in the air, its lines glowing with your qi. In the gaps you push touches of the other arts, small discharges of qi lighting up the intricate object in a mesmerizing display. Instantly, the disciple's expression shifts from scepticism to intrigue.",
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator2.name,
              pose: 'bowing',
              text: '"My apologies, it seems you are not all talk. Wait here." She disappears into the forge, returning several minutes later. "Master Zihan will grant you a brief demonstration period when he reaches a suitable stopping point. Prepare your materials."',
            },
            {
              kind: 'text',
              text: 'Nearly an hour passes before Zihan Jinshu emerges, his body radiating residual heat from the forge. He approaches with the calculating gaze of a master craftsman sizing up raw material.',
            },
            {
              kind: 'speech',
              character: zihanJinshu.name,
              pose: 'examining',
              text: '"I\'m told you claim knowledge of an unusual forging technique." His tone is neither dismissive nor encouraging, purely analytical. "You have one chance to demonstrate something of value. Begin."',
            },
            {
              kind: 'text',
              text: "You repeat your demonstration, answering Zihan's curt questions whenever he barks them out. All the while, Zihan watches with intense focus, occasionally nodding or narrowing his eyes at particular details.",
            },
            {
              kind: 'speech',
              character: zihanJinshu.name,
              text: '"Interesting. Your approach shows influences from multiple traditions, not pure weapon arts, yet effective in its own way." He gestures to a nearby forging station. "Show me how it applies to an actual crafting process."',
            },
            {
              kind: 'text',
              text: "For the next hour, you work under Zihan's critical gaze, applying your knowledge to a small crafting project. His questions are precise and penetrating, testing the depth of your understanding rather than merely observing technique.",
            },
            {
              kind: 'speech',
              character: zihanJinshu.name,
              pose: 'stern',
              text: '"You\'ve studied broadly. Unusual for a cultivator in this age of specialization." Something like approval flickers in his expression. "Your method bridges concepts that are typically considered separate domains. That\'s rare."',
            },
            {
              kind: 'speech',
              character: zihanJinshu.name,
              text: '"It reminds me of Te Jinshu\'s writings on the interconnected nature of cultivation paths. Come, there\'s something in my private collection that might interest you."',
            },
            {
              kind: 'text',
              text: 'He leads you to a secured chamber where ancient artifacts and texts are displayed with meticulous care. From a sealed case, he removes a metal scroll case embossed with weapon-formation patterns.',
            },
            {
              kind: 'speech',
              character: zihanJinshu.name,
              pose: 'pointing',
              text: "\"This contains Te Jinshu's theoretical work on what he called 'the middle path', his contribution to a larger treatise later known as 'The Concordance of Three Origins.' It proposes that weapon arts form one aspect of a comprehensive cultivation system that was divided in antiquity.\"",
            },
            {
              kind: 'text',
              text: 'He carefully unrolls the metal scroll, revealing diagrams and text that describe weapon arts as a bridge between the ethereal "upper gateway" and the physical "foundation" of cultivation.',
            },
            {
              kind: 'speech',
              character: zihanJinshu.name,
              text: '"Te Jinshu believed that the separation of cultivation traditions was not natural but deliberate, a shattering of what was once a single style. His diagrams show how weapon techniques were designed to interface with other methods, forming part of an integrated whole."',
            },
            {
              kind: 'text',
              text: 'You study the scroll carefully, noting how Te Jinshu theorized that improper attempts to reintegrate these traditions could result in devastating qi deviations. Qi deviations, you note with a sickening thought, that he had detailed in a number of observations of his own.',
            },
            {
              kind: 'speech',
              character: zihanJinshu.name,
              pose: 'stern',
              text: '"Few outside our house have seen these writings. I show you because your approach demonstrates an intuitive understanding of principles Te Jinshu formalized millennia ago. Perhaps that understanding should be preserved beyond our lineage."',
            },
            {
              kind: 'flag',
              flag: jinshuFragmentObtained,
              value: '1',
              global: true,
            },
          ],
        },
        {
          text: 'Present yourself as a potential customer seeking a custom artifact',
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator2.name,
              pose: 'angry',
              text: 'The disciple\'s demeanour instantly shifts to anger. "This is not the marketplace, this is the house of the Jinshu! Leave, and do not bother us with your petty requests."',
            },
            {
              kind: 'text',
              text: 'With no other choice, you leave the forging grounds.',
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
};

const linFragmentEvent: GameEvent = {
  location: shenTianCourtName,
  steps: [
    {
      kind: 'text',
      text: "The Celestial Peak Residence rises majestically above the other structures of Shen Tian Court, its architecture blending seamlessly with the natural formations of what seems to be a mountain rising from the midst of the court. Unlike the other houses' domains, House Lin's sanctuary feels ancient and primal, as if it grew rather than being built.",
    },
    {
      kind: 'text',
      text: 'Subtle formation arrays shimmer across the surfaces of buildings and pathways, guiding qi currents in intricate patterns that seem to pulse with the rhythm of the world itself. Lin cultivators move through these currents with practised ease, their movements perfectly attuned to the flow.',
    },
    {
      kind: 'text',
      text: 'It takes you no more than a few questions to realise that what Scholar Lingzhi said is true. Li Min Lin, the person you can come to seek, has indeed entered seclusion for breakthrough preparations. The entrance to her meditation chambers is sealed with formation barriers that pulse with warning energy.',
    },
    {
      kind: 'speech',
      character: genericOldMan2.name,
      pose: 'bowing',
      text: 'An elderly steward approaches, his robes bearing the distinctive Lin emblem, a stylized mountain peak encircled by flowing lines representing the cycle of cultivation. "The young mistress sees no visitors during her preparation period. State your business with House Lin."',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Ask ${jiaohuaLinName} to vouch for you.`,
          showCondition: getPartyUpFlag(jiaohuaLinName),
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: 'Jiaohua rests a hand on your shoulder. "My friend wishes to consult the historical archives. I will take responsibility for their visit. Please show us the commentaries on Lu Bu Lin\'s Concordance."',
            },
            {
              kind: 'speech',
              character: genericOldMan2.name,
              pose: 'bowing',
              text: 'The steward bows to Jiaohua, then turns to you. "Of course. You may consult the outer archive under her guarantee. The inner collections remain sealed during Mistress Li Min\'s seclusion."',
            },
            {
              kind: 'text',
              text: "You follow the steward into a circular archive lined with scrolls and jade slips. He lays a commentary on Lu Bu Lin's work before you, opening it to a passage about the foundation of cultivation and its connection to the middle path and upper gateway.",
            },
            {
              kind: 'text',
              text: "With Jiaohua beside you, you copy the relevant passages. The commentary records Lu Bu Lin's conclusion that an attack shattered the unified cultivation system. You gather your notes to bring back to Scholar Lingzhi.",
            },
            {
              kind: 'flag',
              flag: linFragmentObtained,
              value: '1',
              global: true,
            },
          ],
        },
        {
          text: 'Request access to the Lin family historical archives',
          children: [
            {
              kind: 'speech',
              character: genericOldMan2.name,
              pose: 'stern',
              text: '"The archives? Those are not open to outsiders except by special dispensation." He studies you carefully. "What precisely do you seek within our historical records?"',
            },
            {
              kind: 'text',
              text: "You explain your interest in the philosophical foundations of cultivation, particularly Lu Bu Lin's theories on the interconnected nature of different traditions. A brief mention of Wei Gian and Zihan Jinshu seems to seal the deal.",
            },
            {
              kind: 'speech',
              character: genericOldMan2.name,
              pose: 'thoughtful',
              text: '"Hmm. If they have responded to your queries then your interest is genuine, at least." He strokes his beard thoughtfully. "As it happens, Mistress Li Min left instructions that certain historical materials should remain accessible for legitimate scholarly inquiry, even during her seclusion."',
            },
            {
              kind: 'text',
              text: 'He leads you to a building separate from the main complex, a circular structure whose walls are lined with shelves containing scrolls, books, and jade slips. The center of the room features a large formation diagram inlaid in the floor, depicting the cultivation cycles theorized by Lu Bu Lin.',
            },
            {
              kind: 'speech',
              character: genericOldMan2.name,
              text: '"You may consult materials in this outer archive. The inner collections remain sealed, of course." He gestures to the shelves. "I will return in two hours. Please disturb nothing beyond what you directly consult. If you abuse this privilege, you will be punished."',
            },
            {
              kind: 'text',
              text: 'After the steward departs, you begin systematically searching the archives for information about "The Concordance of Three Origins." Though the most sensitive materials are clearly absent, you discover several scholarly commentaries referencing the work.',
            },
            {
              kind: 'text',
              text: "One scroll in particular catches your attention, a theoretical analysis written by a Lin scholar several generations after Lu Bu Lin's time. It discusses how the founder synthesized earlier works by Diao Gian and Te Jinshu into a comprehensive framework describing the relationship between cultivation traditions.",
            },
            {
              kind: 'text',
              text: 'According to this commentary, Lu Bu Lin identified what he called "the foundation" of cultivation, the fundamental principles upon which all other practices are built. He theorized that this foundation was originally integrated with the "middle path" and "upper gateway" approaches in a unified system that predated current traditions.',
            },
            {
              kind: 'text',
              text: 'Most intriguingly, the commentary quotes Lu Bu Lin\'s own words regarding the separation of this knowledge: "The shattering was not accident but attack, a conscious effort by something to disrupt what to my eyes could be the closest thing to perfect the world has known."',
            },
            {
              kind: 'text',
              text: "You carefully copy the most relevant passages you can find into a single treatise. It is not the original work, but it is a valuable insight into Lu Bu Lin's theories. You can only hope that it will prove enough.",
            },
            {
              kind: 'flag',
              flag: linFragmentObtained,
              value: '1',
              global: true,
            },
          ],
        },
      ],
    },
  ],
};

export const forbiddenKnowledgeQuest: Quest = {
  name: 'Seekers of Forbidden Knowledge',
  description:
    'Uncover the secrets of the three noble houses to gain access to the Forbidden Texts in the Upper City Archives.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: 'Retrieve information about the Gian fragment of "The Concordance of Three Origins" from Shen Tian Court.',
      event: gianFragmentEvent,
      completionCondition: gianFragmentObtained,
    },
    {
      kind: 'event',
      hint: 'Retrieve information about the Jinshu fragment of "The Concordance of Three Origins" from Shen Tian Court.',
      event: jinshuFragmentEvent,
      completionCondition: jinshuFragmentObtained,
    },
    {
      kind: 'event',
      hint: 'Retrieve information about the Lin fragment of "The Concordance of Three Origins" from Shen Tian Court.',
      event: linFragmentEvent,
      completionCondition: linFragmentObtained,
    },
    {
      kind: 'event',
      hint: 'Return to Scholar Lingzhi with all three fragments.',
      event: {
        location: shenTianCourtName,
        steps: [
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'examining',
            text: "\"You've done it!\" Scholar Lingzhi's eyes gleam with excitement as he examines the information you've gathered. \"All three fragments of 'The Concordance of Three Origins.' This is unprecedented, no single individual has had access to all three parts in centuries.\"",
          },
          {
            kind: 'text',
            text: 'He carefully arranges the materials before him, his fingers trembling slightly with anticipation. For a moment, you glimpse not the careful archivist but a true seeker of knowledge, driven by something beyond mere academic curiosity.',
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'thoughtful',
            text: "\"The pattern becomes clear when all three are viewed together. See how the Gian fragment speaks of 'the upper gateway,' while the Jinshu text references 'the middle path,' and the Lin section details 'the foundation.' They're describing a single cultivation system, artificially divided.\"",
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Why would anyone deliberately fragment knowledge this way?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            text: `He holds up a finger. "Now that is the true question. I suspect, as it seems Lu Bu Lin did too, that the separation is not a deliberate act of the founders. In fact if these writings are to be believed, the cultivation system described predates them all."`,
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'thoughtful',
            text: `"I have my theories, as I'm sure all who read the Forbidden Texts do. The more I learn, the more I research, the more certain I am that my conclusions are correct. As horrifying as that conclusion is. I will however not taint your mind with my own. Go, read the texts for yourself. Form your own unbiased conclusions."`,
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'offering',
            text: '"As promised, I will grant you access to the Forbidden Texts. This token," he hands you a jade pendant inscribed with intricate formations, "will allow you to pass the barriers and the guards. None will bother you as you study."',
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'stern',
            text: 'As you go to step away his hand flicks out to grab yours, holding you still. "Use this privilege wisely and carefully. The knowledge contained within those texts is profound, insights into the nature of reality that few are prepared to comprehend. I recommend starting with \'The Firmament: What Lies Beyond\' for a framework to understand the rest."',
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'smiling',
            text: 'Letting you go, he steps away and smiled. "And perhaps, when you\'ve had time to digest what you find there, we might discuss your insights. Fresh perspectives are... valuable in my line of work."',
          },
          {
            kind: 'flag',
            flag: forbiddenTextsUnlocked,
            value: '1',
            global: true,
          },
          {
            kind: 'reputation',
            amount: '3',
            name: shenTianCourtName,
            max: 'revered',
          },
        ],
      },
    },
  ],
  rewards: [
    {
      kind: 'reputation',
      amount: 3,
      name: shenTianCourtName,
      max: 20,
    },
  ],
};
