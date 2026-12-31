import { flag } from '../../util/flag';
import { jadeSerpentInnerDiscipleName } from '../characters/jadeSerpent/jadeSerpentInnerDisciple';
import { wuCuihua, wuCuihuaMet } from '../characters/jadeSerpent/wuCuihua';
import { Quest } from '../../types/quest';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { traderIII } from '../characters/traders/traderIII';
import { zuangFu } from '../characters/zuangFu';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { copperedgePillPlusMap } from '../items/pills/combatPills/copperedgePill';
import { poolPillMap } from '../items/pills/craftingPills/poolPill';
import { regenPillSMap } from '../items/pills/combatPills/regenPill';
import {
  demonicStrongholdName,
  jadeSerpentSectName,
  jiaoRestStopName,
  jingdiRiseName,
  plateauCliffBaseName,
} from '../locations/locationNames';
import { demonicDisciple } from '../monsters/coreFormation/demonicDisciple';
import {
  plateauFormationDestroyed,
  riseFormationDestroyed,
  theOldWayRitualGroundCleared,
} from './questFlags';
import { battleInstructionComplete } from '../../battle/progressionFlags';
import { strongholdBattles } from '../battles/demonicStronghold';
import { restoringRavineStronghold } from './restoringRavineStronghold';
import { curator } from '../characters/curator';
import { earthveinPill } from '../items/pills/consumablePills/earthveinPill';
import { breathEssence } from '../life/essence/breathEssence';
import { devotionEssence } from '../life/essence/devotionEssence';
import { elationEssence } from '../life/essence/elationEssence';
import { growthEssence } from '../life/essence/growthEssence';
import { marrowEssence } from '../life/essence/marrowEssence';
import { prideEssence } from '../life/essence/prideEssence';
import { pulseEssence } from '../life/essence/pulseEssence';
import { scarEssence } from '../life/essence/scarEssence';
import { sorrowEssence } from '../life/essence/sorrowEssence';
import { firstElder } from '../characters/firstElder';
import { diaoShuName } from '../characters/characterNames';
import { qiaoSuyin } from '../characters/demonic/qiaoSuyin';
import {
  battlePartyDiscipleActor,
  coreMaleSectDiscipleActor,
} from '../sect/sectEventDiscipleActors';
import {
  strongholdDiscovered,
  strongholdScouted,
  strongholdExpeditionReady,
  strongholdApproachTaken,
  strongholdBreachTaken,
  demonicStrongholdCaptured,
} from './demonicStrongholdFlags';

export const theDefilersPath: Quest = {
  name: "The Defiler's Path",
  description:
    'You uncovered a formation that can be used to pinpoint the source of the demonic cultivators. Find more, and eliminate the threat once and for all.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: `Ask about any rumours of demonic cultivators around the ${jiaoRestStopName}.`,
      event: {
        location: jiaoRestStopName,
        steps: [
          {
            kind: 'text',
            text: 'Entering the Jiao Rest Stop, you begin to ask around the travellers there to see if any have heard of demonic cultivator activity in the area. Person after person shakes their head or makes a quick excuse to leave, until finally you find someone who is willing to speak with you.',
          },
          {
            kind: 'speech',
            character: traderIII.name,
            pose: 'smiling',
            text: `"Ho-ho, finally someone with a bit of <i>spine</i>! Yes, I've heard of them. Been causing trouble around the Jingdi Rise, I think you'll find. Some dozen caravans have been wiped out in the past year alone. If you're looking to do something about it, I'd suggest you start there."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Find and destroy the teleportation formation in the Jingdi Rise.',
      completionCondition: riseFormationDestroyed,
      event: {
        location: jingdiRiseName,
        steps: [
          {
            kind: 'text',
            text: "Arriving in the Jingdi Rise, you immediately begin searching for the teleportation formation. How many hundreds, or thousands, have come before you to try to stamp out this nuisance? You can only hope that you will be the last. Anyway, you have something none of them did, and that's first-hand experience of what the qi the formation channels feels like.",
          },
          {
            kind: 'text',
            text: 'Closing your eyes, you let your senses spread out. Slowly, you become less and less aware of your surroundings, until finally all you can sense is the ebb and flow of qi that makes up the world.',
          },
          {
            kind: 'text',
            text: '<b><i>Thump.</i></b>',
          },
          {
            kind: 'text',
            text: 'There it is. The formation. You can feel it now, sequestered away in a cavern under the hillside. Hidden, but not hidden enough. A feral grin spreads across your face as you make your way towards it. Finally, these demonic cultivators will be stopped.',
          },
          {
            kind: 'text',
            text: 'A tight passage between two boulders leads to a dank tunnel that slopes sharply downwards, to come out in a dimly-lit cavern. On its floor is inscribed another teleportation formation, to your eyes identical to that in the ruins you found in the Northern Wastes. To its side, four cultivators are sat around a table, playing some dice game and laughing raucously.',
          },
          {
            kind: 'text',
            text: 'Before they can even stand, you are on them.',
          },
          {
            kind: 'combat',
            enemies: [demonicDisciple],
            numEnemies: 4,
            victory: [
              {
                kind: 'text',
                text: 'The last demonic cultivator falls before you with strangled yell, a shout that turns into a scream as their chaotic qi shreds their body into bloody tatters. Kicking the corpse away, you turn your attention to the formation, and with a few well-placed strikes, it crumbles to dust.',
              },
              {
                kind: 'text',
                text: "Once again, the qi of the formation shoots suddenly away, like a tether drawn taught, before it snaps with a echoing retort. Yet, it lasted long enough for you to follow it with your senses. East, and slightly north this time. One more, and you'll have them.",
              },
              {
                kind: 'flag',
                flag: riseFormationDestroyed,
                value: '1',
                global: true,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The demonic cultivators prove too strong for you, and you barely escape with your life.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: zuangFu.name,
      hint: 'Speak to Zuang Fu in Liang Tiao Village about demonic cultivator sightings.',
      event: [
        {
          kind: 'speech',
          character: zuangFu.name,
          pose: 'bowing',
          text: `"{forename}, to what does the village owe the pleasure of your company today?" Zuang Fu says, bowing his head to you in respect.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Hunting demonic cultivators."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: zuangFu.name,
          pose: 'smiling',
          text: `"A noble goal indeed. They have sure been overly aggressive as of late. I've heard of a few sightings around the base of the plateau. If you're looking to track them down, I'd suggest you start there."`,
        },
        {
          kind: 'text',
          text: 'Bowing your head in thanks, you turn and leave the village elder to his own devices.',
        },
      ],
    },
    {
      kind: 'event',
      hint: `Find and destroy the teleportation formation in the ${plateauCliffBaseName}.`,
      completionCondition: plateauFormationDestroyed,
      event: {
        location: plateauCliffBaseName,
        steps: [
          {
            kind: 'text',
            text: 'Arriving at the Plateau Cliff Base, you immediately close your eyes and let your senses spread out. Sensing the formation becomes easier with each one you destroy.',
          },
          {
            kind: 'text',
            text: '<b><i>Thump.</i></b>',
          },
          {
            kind: 'text',
            text: "And there it is. Once again, tucked away in a hidden alcove that would be almost impossible to find if it wasn't for the qi pulling you directly towards it. As you slip quietly through the shadows, you can hear the demonic cultivators laughing and joking amongst themselves. They have no idea what is about to happen to them, the justice stealing towards them in the dark.",
          },
          {
            kind: 'text',
            text: 'A tight passage opens to a large room, this one has actually been furnished, with a row of cabinets haphazardly placed against all the walls. Four cultivators languish within, laughing at a fifth who is fiddling with the formation. They all turn to look at you as you enter, and the laughter dies on their lips.',
          },
          {
            kind: 'combat',
            enemies: [demonicDisciple],
            numEnemies: 5,
            victory: [
              {
                kind: 'text',
                text: 'The last demonic cultivator falls before you with strangled yell, a shout that turns into a scream as their chaotic qi shreds their body into bloody tatters. Kicking the corpse away, you turn your attention to the formation, and with a few well-placed strikes, it crumbles to dust.',
              },
              {
                kind: 'text',
                text: 'Once again, the qi of the formation shoots suddenly away, like a tether drawn taught, before it snaps with a echoing retort. Slightly east, but far more north this time. That, surely is enough. A map in your mind, you turn to searching the rest of the room for anything of interest.',
              },
              {
                kind: 'addMultipleItem',
                items: [
                  {
                    item: {
                      name: regenPillSMap.coreFormation.name,
                    },
                    amount: '5',
                  },
                  {
                    item: {
                      name: copperedgePillPlusMap.coreFormation.name,
                    },
                    amount: '5',
                  },
                  {
                    item: {
                      name: condensedQiElixirMap.coreFormation.name,
                    },
                    amount: '5',
                  },
                  {
                    item: {
                      name: poolPillMap.coreFormation.name,
                    },
                    amount: '5',
                  },
                ],
              },
              {
                kind: 'flag',
                flag: plateauFormationDestroyed,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'plateauFormationDestroyed',
              },
              {
                kind: 'text',
                text: 'You take the medicines and leave the cavern. You remember roughly which way the qi flowed from each of the three formations. Diao Shu has maps of the surrounding country. She may be able to help you narrow the search.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The demonic cultivators prove too strong for you, and you barely escape with your life.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: diaoShuName,
      hint: 'Ask Diao Shu to help locate the source of the three transport routes.',
      event: [
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"Ah, {forename}! Come in, come in." Diao Shu lifts a stack of papers off a stool for you. "Anything interesting out there? I could use an excuse to put these down."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"More demonic cultivators. I have broken three of their transport formations now, but someone keeps sending them out. Can you help me find where they are coming from?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'startled',
          text: `"Three! You have been busy. Were they built alike? The channels, the arrangement of the stones?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"As far as I could tell. When they broke, I felt the qi pulling away. I could show you roughly which way."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"Oh, now that we can try." Diao Shu reaches beneath the papers and pulls out a rolled map. "Hold that end for me. Where were you standing?"`,
        },
        {
          kind: 'text',
          text: 'You hold the curling edge flat and find the first site. Tracing the direction you remember takes your finger east, towards the hills beyond the Jade Forest. You try again from the second site, a little further north this time.',
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'examining',
          text: `"Somewhere up here, then?" She follows your finger across the hills. "What about the third one?"`,
        },
        {
          kind: 'text',
          text: 'You find the cavern on the map and turn it to match the direction you were facing. The pull could have come from those hills too. Beyond that, the memory gives you little to work with.',
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'thoughtful',
          text: `"North of Jade Serpent. Well, that narrows it down to... Northeast. Probably still too large of an area to search by hand." Diao Shu taps the road below the hills. "Go to the Jade Serpent, ask their patrols. Someone has to be feeding all these cultivators, and despite common belief even demonic cultivators eat food. Grain carts leave rather better tracks than qi. Someone has surely seen something."`,
        },
      ],
    },
    {
      kind: 'condition',
      hint: 'Earn the trust of the Jade Serpent Sect so their disciples will speak openly with you.',
      completionCondition: `${flag(jadeSerpentSectName)} >= friendly`,
    },
    {
      kind: 'event',
      hint: 'Ask the Jade Serpent disciples about travellers in the hills to their north.',
      event: {
        location: jadeSerpentSectName,
        steps: [
          {
            kind: 'text',
            text: 'You wait by the gate for a patrol to return. One of the two disciples recognises you and stops while his companion carries their equipment inside. You ask about the road north, describing the cultivators you have been hunting.',
          },
          {
            kind: 'speech',
            character: jadeSerpentInnerDiscipleName,
            pose: 'pointing',
            text: `"The northern estate buys grain when they take in students. Grey robes, covered carts?" The disciple steps aside with you as a cart comes through the gate. "They sell medicinal herbs down here. I have never heard of them leaving the valley to fight anyone."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Have you seen where they go?"`,
                children: [
                  {
                    kind: 'speech',
                    character: jadeSerpentInnerDiscipleName,
                    text: `"Past the granaries, up the valley. Traders unload at the lower gate. I went with a merchant once, but they would not let us take the cart any further. Their own servants carried everything in."`,
                  },
                ],
              },
              {
                text: `"Did they have any prisoners with them?"`,
                children: [
                  {
                    kind: 'speech',
                    character: jadeSerpentInnerDiscipleName,
                    text: `"Not prisoners, but new students. Some with their parents, some brought in by recruiters. They promise food and teaching in exchange for work on the estate. I have never seen anyone taken through the gate in chains."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You unfold your map. The disciple marks the road to the granaries, then the ridge above them. Beyond it, he draws the valley where the estate lies.',
          },
          {
            kind: 'speech',
            character: jadeSerpentInnerDiscipleName,
            pose: 'pointing',
            text: `"Keep the stream on your left until you reach the granaries. You can see the fields from the ridge, though their cultivation halls are further in. Find out what you can before you act. There are families working that land."`,
          },
          { kind: 'flag', flag: strongholdDiscovered, value: '1', global: true },
          { kind: 'unlockLocation', location: demonicStrongholdName },
        ],
      },
    },
    {
      kind: 'event',
      hint: "Follow the Jade Serpent disciple's directions and investigate the northern estate.",
      completionCondition: strongholdScouted,
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'As you journey north the barren land changes to an expanse of tilled farmland. Workers carry baskets down from herb gardens to long drying sheds, passing houses with washing hung beneath their eaves. That land then turns to bare rock, before ending at a long ravine. A high wall spans its far end. You can see guards on its towers and lines of formation script cut into the cliffs above them. The lines join overhead, enclosing the upper valley beneath a faintly shimmering barrier.',
          },
          {
            kind: 'text',
            text: 'You follow the road to a receiving office outside the wall. It is eerily quiet, with only the ghostly howl of wind cutting through the silence. Outside the gate, an old man stands before a guard, bowing profusely and holding a folded coat in his arms.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'startled',
            nameOverride: 'Visiting Father',
            text: `The old man turns to you as you stop beside him, eyes going wide as he takes in your qi. "{Lord/Lady} cultivator, please, go ahead."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Are you waiting to see someone?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Visiting Father',
            text: `"My son, senior. He came here two years ago. His mother made him this." He lifts the coat a little. "I was asking if I could give it to him. They told me to wait while they found his name."`,
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Gate Official',
            text: `A woman appears in the office doorway with a register open in her hands. "His name is here. Leave the coat with me and I will have it sent in. He cannot receive you."`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Visiting Father',
            text: `"I know he cannot come home. I thought, since I had brought the coat myself, he might be allowed to meet me here."`,
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'stern',
            nameOverride: 'Gate Official',
            text: `"Your son has given himself to the work of this household. He has brothers and sisters here who share his devotion. He wishes to put his old attachments behind him, and we must help him do that."`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Visiting Father',
            text: `"Could you ask him? Tell him his father is here. If he is busy with his lessons, I can wait until he has finished."`,
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'offering',
            nameOverride: 'Gate Official',
            text: `"He knows you love him. Let him continue without calling him back to the life he has left. Write to tell him you are proud of him. I will send it with the coat." She sets the register on a desk just inside the doorway and holds out her hand. Beside you, the father tightens his grip on the coat.`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Visiting Father',
            text: `"His mother will ask me how he looks. Whether he has grown. I told her I would try to see him." The guard shifts closer, and the father lowers his voice. "Have you seen him yourself? Is he well?"`,
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Gate Official',
            text: `"He's being looked after. I'll ask his teacher to write to you."`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Visiting Father',
            text: `"Let him write it himself. Please. We would like to hear from him."`,
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'offering',
            nameOverride: 'Gate Official',
            text: `"Put that in your letter." She places paper and a brush at the edge of the desk. "Here."`,
          },
          {
            kind: 'text',
            text: 'The father steps into the doorway and lays the coat beside the paper. You draw closer as he takes the brush. The guard remains at your back while the official closes the register and turns to you.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'stern',
            nameOverride: 'Gate Official',
            text: `"And your business here, senior?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"His son cannot even meet him at the gate?"`,
                children: [
                  {
                    kind: 'speech',
                    character: genericFemaleCultivator.name,
                    nameOverride: 'Gate Official',
                    text: `"His father still sees a child to bring home. Here, he has become someone his brothers and sisters can depend upon. We care for his parents so he can devote himself fully to that calling. Letting them draw him back would be a poor way to honour his choice."`,
                  },
                ],
              },
              {
                text: `"What does joining the household involve?"`,
                children: [
                  {
                    kind: 'speech',
                    character: genericFemaleCultivator.name,
                    nameOverride: 'Gate Official',
                    text: `"A lifetime of service to our common purpose. The disciples entrust themselves to their teachers, in cultivation and in all other things. They go out to serve the household, then return to their brothers and sisters. Their teachers help them set aside whatever might draw them away."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'The brush scratches across the paper beside you. When the father finishes, the official reads the sheet before folding it into the coat. She beckons to the guard, who takes both to the gate. You watch him press a token into a recess in the wall. The barrier opens around him, revealing a narrow passage ending at a second gate. Armed cultivators wait inside. Through the opening, you feel blood qi far denser than anything carried by the guards. It reaches you from further up the valley, beyond the buildings you can see.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I would like to speak with one of your instructors. May I go in?"`,
                children: [
                  {
                    kind: 'speech',
                    character: genericFemaleCultivator.name,
                    pose: 'stern',
                    nameOverride: 'Gate Official',
                    text: `"The instructors do not receive visitors. You will have to leave."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'As the gate closes, the blood qi fades from your senses. You can still feel the wards pressing against you, but almost nothing of what lies behind them. Above the arch, a guard leans over the parapet to look down at you. To reach the buildings beyond, you would have to break through the wards and fight past both gates beneath the occupied towers.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I will return another time."`,
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You turn back down the ravine. The father follows you, looking over his shoulder when footsteps sound at the gate. The guard has returned to his post. Further down the road, you glance back and find the man on the parapet still watching you. Blood cultivation alone proves nothing, but the strength concealed behind those wards gives you more reason to question what the household is teaching. You still need to find out whether this estate is connected to the demonic cultivators you have been hunting.',
          },
          { kind: 'flag', flag: strongholdScouted, value: '1', global: true },
        ],
      },
    },
    {
      kind: 'condition',
      hint: 'Find evidence connecting the northern estate to demonic cultivation.',
      completionCondition: theOldWayRitualGroundCleared,
    },
    {
      kind: 'event',
      hint: "Seek an audience with Jade Serpent's leadership about Yan Mu's connection to the estate.",
      event: {
        location: jadeSerpentSectName,
        steps: [
          {
            kind: 'text',
            text: 'At the Jade Serpent gate, you ask the disciples on duty how to arrange an audience with their sect leader.',
          },
          {
            kind: 'speech',
            character: jadeSerpentInnerDiscipleName,
            text: `"What is it concerning? I will need to send word ahead."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I have evidence that Yan Mu learned his demonic arts at an estate near your borders. I need to discuss it with someone who can act on it."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: jadeSerpentInnerDiscipleName,
            pose: 'pointing',
            text: `"Give me your name and sect. I will take your request to Sect Leader Wu."`,
          },
          {
            kind: 'text',
            text: 'You give your name and wait while the disciple carries your message inside. Some time later, he returns to escort you to the audience hall.',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${wuCuihuaMet} == 0`,
                children: [
                  {
                    kind: 'text',
                    text: 'The disciple leads you to the woman seated at the far end of the hall and bows beside you.',
                  },
                  {
                    kind: 'speech',
                    character: jadeSerpentInnerDiscipleName,
                    text: `"Sect Leader Wu Cuihua, this is {forename} of the Nine Mountain Sect, who requested an audience about Yan Mu."`,
                  },
                  {
                    kind: 'speech',
                    character: wuCuihua.name,
                    text: `"You have evidence about his teachers? Come forward. Let me see what you have brought."`,
                  },
                  { kind: 'flag', flag: wuCuihuaMet, value: '1', global: true },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: wuCuihua.name,
                    text: `Wu Cuihua beckons you forward from her seat. "{forename}. My disciple says you have found something about Yan Mu's teachers. Let me see."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: "You pass her Yan Mu's notebook, open at the account of his visit. She reads while you describe the ritual chamber. At the mention of the victims, she looks up from the page and keeps her eyes on you until you finish.",
          },
          {
            kind: 'speech',
            character: wuCuihua.name,
            pose: 'pointing',
            text: `"I know the estate. It was ancient when I first came to Jade Serpent. Even my teachers could not tell me who built it." Wu Cuihua looks down at the passage naming it. "We have dealt with that household for centuries. Did you get inside?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Only as far as the gate. I asked to see an instructor, but they ordered me to leave."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: wuCuihua.name,
            pose: 'stern',
            text: `"Their stewards have always come here to conduct business. We have had little cause to ask what they teach behind those walls." She turns back to Yan Mu's drawing. "I will have our dealings with them examined. What help have you come to ask for?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Help me get inside. There are guards and formations around the inner estate. I need a force that can break through them."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: wuCuihua.name,
            text: `"An assault? Suspicious or not, I will not authorise such an escalation." Wu Cuihua closes the notebook. "My sect has more than enough concerns without starting a new war."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Yan Mu was one of your own. Surely you want to stop the people who taught him."`,
                children: [
                  {
                    kind: 'speech',
                    character: wuCuihua.name,
                    pose: 'offering',
                    text: `"He killed our disciples. You can be quite certain I want his teachers found." She pushes the notebook back towards you. "But, there is a value in patience, and in lying in wait. Such is the way of the serpent."`,
                  },
                ],
              },
              {
                text: `"They are just beyond your borders. Leaving them there puts your people at risk too."`,
                children: [
                  {
                    kind: 'speech',
                    character: wuCuihua.name,
                    pose: 'stern',
                    text: `"I do not believe such a thing to be true. We have had no issues with them before, and I doubt that will change. Still, I appreciate your concern, and will ensure my disciples are more careful around its borders."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: wuCuihua.name,
            pose: 'stern',
            text: `"No, if you wish to assault this place you should look to your own sect. If the Nine Mountains wishes to start a war, they can be the ones who dedicate their own disciples to the cause."`,
          },
          {
            kind: 'speech',
            character: wuCuihua.name,
            text: `"I wish you luck and victory." She says, lifting a hand a waving dismissively. "Now go."`,
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: "Bring Yan Mu's notebook to the First Elder and ask for support after Wu Cuihua's refusal.",
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"So, you have returned. Come, sit." The First Elder gestures to the cushion beside him. "What brings you to me today?"`,
        },
        {
          kind: 'text',
          text: "You sit beside him and open Yan Mu's notebook at the passage describing his instructor. The First Elder follows the diagrams with a claw while you describe the ritual chamber and your visit to the estate. You finish with Wu Cuihua's refusal to join an assault.",
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'thoughtful',
          text: `"So this is where your search has taken you." He holds the page open beside you. "Quite the hunt for some demonic disciples. And why are you bringing it to me?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I want to lead an assault on the stronghold, to break the demonic sect where it lives."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'smiling',
          text: `He sits back and chuckles. "Quite the ambitious endeavour, indeed. Though I will remind you, the world has tried to stamp out the demonic infestation for eons. If this truely is a demonic stronghold, it is likely merely one of many."`,
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'thoughtful',
          text: `"Then Jade Serpent intends to leave the household alone. What does our sect gain by intervening? Why should we send our disciples into a war their neighbours refuse to fight?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Because the sect could use the resources captured in that place."`,
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'thoughtful',
                  text: `"That is a worthy argument, though still lacking in conviction. You are asking the sect to start a war, with some of the most brutal forces in the world. Many of those who set out will not return. Is the potential rewards enough to offset that loss?"`,
                },
              ],
            },
            {
              text: `"Because it's the right thing to do."`,
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'stern',
                  text: `He looks at you, frowning. "I must admit, I am disappointed in such an answer coming from you. You are asking the sect to start a war, with some of the most brutal forces in the world. Many of those who set out will not return. Is that right? Just?"`,
                },
              ],
            },
          ],
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I think it is worth the risk. The estate has been supporting all those hideouts as well as its own disciples. We could keep it as a branch of our sect. And I have already broken the routes they used. We may not get another opportunity like this."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"That is true, and seizing the opportunities presented before you is a core tenant of any successful cultivator. The sect would surely come out well from this. Do you not think that will cause conflict with the Jade Serpent, a branch of ours on their doorstep?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"She told me to ask my own sect if I wanted a war. She offered no help. I cannot promise she will welcome us as neighbours."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'thoughtful',
          text: `"Hmm." He sits back, raising a hand to stroke the fur on his chin. "The rewards are great, but the risks are equally so."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Will you approve it?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'thoughtful',
          text: `"Before I answer, there is something I would have you consider. When you say it is worth the risk, you are speaking for the disciples who will go with you. Some may have centuries of life ahead of them, and the potential to reach the very top. Your proposal could be putting an end to all that. Is it right?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I don't know. But if we let fear control our actions then we are not cultivators at all."`,
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'smiling',
                  text: `The first elder nods. "Well said. Fear is the slow death, the degradation of the mind and soul. We must not be foolhardy, but also not shirk away from danger."`,
                },
              ],
            },
            {
              text: `"It does not matter. A cultivators life is full of risk, and we must face it head on."`,
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'stern',
                  text: `"A rather callous way to phrase it, but not wrong. Death is a part of life, and without facing that one cannot walk the path of ascension."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'serious',
          text: `"But, more importantly, this will be on <i>you</i>. You will lead this force, any deaths will be on your hands. On your conscience. Are you still willing to push forward with it, knowing that?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Yes."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"Then so it shall be." He returns the notebook to you. "I have been in favour of this since you explained what you found. You have given us an opportunity worth pursuing."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Then why the questions?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'serious',
          text: `"Because I needed to know if you had the resolve to see it through, or if I would need to appoint another. Leaders, Elders, must make hard decisions. Decisions that control the lives of countless others. Resolve, conviction, and an unwavering personal dao is the only thing that can help you walk that path."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Thank you, Elder. What do we do first?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'serious',
          text: `"I will gather the force. Go through your account of the gates with the disciples assigned to you. They must know where the guards stand and where you felt the wards. Beyond those walls, we will have to judge what we find. We shall make our preparations with the knowledge we have."`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${battleInstructionComplete} && sectRank >= 2`,
              children: [],
            },
            {
              condition: 'sectRank < 2',
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'stern',
                  text: `"But I cannot send you as command of this until you are at least a Core Disciple. If you cannot prove yourself to the sect, you cannot lead. Work on that whilst we prepare."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'stern',
                  text: `"But you still need instruction in command. You have the required rank, so go to the Third Mountain and learn the arts of battle. I will not approve the departure until you have shown yourself as capable in them."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"Now, I will begin the preparations. I will send word when the force is ready."`,
        },
      ],
    },
    {
      kind: 'condition',
      hint: 'Earn Core Disciple standing and learn to command a squad before returning to the First Elder.',
      completionCondition: `${battleInstructionComplete} && sectRank >= 2`,
    },
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Meet the First Elder and the disciples gathered for the expedition.',
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'smiling',
          text: `"Ah, {forename}. Come forward." The First Elder waits for you to approach, then turns to the gathered disciples. "Before you depart, there is something I would have all of you hear."`,
        },
        {
          kind: 'text',
          text: 'You bow to the First Elder and turn to face the others. The disciples nearest you step aside so those behind them can see him.',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"As you know, Disciple {forename} here has scouted out a source of the demonic activity that so plagues our lands. Now is the chance for us to stamp such corruption out."`,
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'stern',
          text: `"This fight will not be easy. They will be strong. They will fight with all they have. They will use dirty tricks, profane arts, and burn their very lifeforce to try to stop us."`,
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'shouting',
          text: `He pauses a moment, then roars out. "IT WILL NOT BE ENOUGH!"`,
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'shouting',
          text: `"Go forth and crush the demons. Show them the might of the Nine Mountain Sect. Show them you will not be stopped in your ascension!"`,
        },
        {
          kind: 'speech',
          character: coreMaleSectDiscipleActor,
          pose: 'shouting',
          text: `"For the Nine Mountains!" A disciple thrusts his fist into the air, his shout carrying across the gathering.`,
        },
        {
          kind: 'text',
          text: 'The answering roar swells around you. Disciples raise their fists, their qi surging strongly enough for you to feel it against your skin. You turn back to the First Elder and clasp your hands in a final bow. He returns it, then steps aside to let you pass.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Come, brothers and sisters! Let us tear this demonic sect out by its roots!"`,
              children: [],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You stride towards the mountain path as the disciples surge forward to follow you. The man who raised the first shout catches up beside you, grinning as he matches your pace. Behind you, their cries echo from the mountainside, reaching disciples on the lower paths who stop to watch you descend.',
        },
        { kind: 'flag', flag: strongholdExpeditionReady, value: '1', global: true },
      ],
    },
    {
      kind: 'event',
      hint: 'Break through the ravine defences and seize the demonic stronghold.',
      completionCondition: demonicStrongholdCaptured,
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${strongholdApproachTaken} == 0`,
                children: [
                  {
                    kind: 'text',
                    text: 'You leave the farmland behind and lead the disciples across the bare rock to the mouth of the ravine. At its far end, the wall stands beneath the shimmering barrier you saw on your last visit. Guards gather on the towers as you halt before the receiving office. You step forward, drawing qi into your voice to carry it to the gate.',
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: `"We have found the victims of the arts you taught Yan Mu. His own writings led us here. The Nine Mountain Sect has come to put an end to this! Open your gates and surrender, or we will break through them!"`,
                        children: [],
                      },
                    ],
                  },
                  {
                    kind: 'text',
                    text: 'The guards turn towards one another as your voice echoes back from the cliffs. One disappears down the tower steps. You wait with your disciples while more figures gather behind the parapet. When the guard returns, an older cultivator follows him to the edge and looks down at you.',
                  },
                  {
                    kind: 'speech',
                    character: genericMaleCultivator.name,
                    pose: 'smug',
                    nameOverride: 'Estate Cultivator',
                    text: `"Yan Mu? You threaten us over that fool?" His gaze passes over the disciples beside you. "Take your people and leave. The Matriarch will not tolerate this at her gates."`,
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: `"Then bring her here to answer for what we found. We are not leaving."`,
                        children: [],
                      },
                    ],
                  },
                  {
                    kind: 'text',
                    text: 'The cultivator steps back from the parapet. Through the gate, you hear voices calling to one another, followed by the scrape of its doors opening. Disciples file into the ravine beneath the towers. You gather your qi as they spread across the path and others move onto the ledge above the spring.',
                  },
                  {
                    kind: 'text',
                    text: 'The older cultivator returns to the parapet and raises his arm. Bloody qi spills from the disciples below him, thickening around their outstretched hands. As they draw more of it forth, you begin to make out human faces within the haze. Their mouths strain open, and a thin wailing rises between the cliffs.',
                  },
                  {
                    kind: 'text',
                    text: 'The cultivator on the tower brings his arm down. Blades of blood qi lash towards you from the ledge as the disciples below charge. You meet the first strike with your own qi, scattering it across the rock. Your companions surge forward beside you, their arts lighting the ravine.',
                  },
                  {
                    kind: 'speech',
                    character: battlePartyDiscipleActor,
                    pose: 'pointing',
                    text: `"The ledge!" A disciple beside you points towards the watch post as another attack strikes the path. "We have to get up there!"`,
                  },
                  {
                    kind: 'battle',
                    encounter: 'demonicStronghold:approach',
                    title: 'Take the Ravine Approach',
                    realm: 'coreFormation',
                    realmMode: 'true',
                    timeCostDays: 1,
                    setup: strongholdBattles.approach,
                    victory: [
                      {
                        kind: 'text',
                        text: 'The defenders break, scrambling down from the ledge as you force your way past the watch post. Above you, formation script blazes across the cliff. You strike into the engraved rock, and your disciples join you, hammering the same stretch until a crack splits through the glowing characters. The barrier buckles. With a roar that shakes dust from the ravine walls, it bursts apart over the gate.',
                      },
                      { kind: 'flag', flag: strongholdApproachTaken, value: '1', global: true },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: 'You retreat towards the mouth of the ravine, helping the wounded over the broken ground. Attacks strike the rock behind you until you reach the shelter of the bend. The defenders still hold the ledge.',
                      },
                      { kind: 'exit', preventQuestStepCompletion: true },
                    ],
                  },
                ],
              },
            ],
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${strongholdBreachTaken} == 0`,
                children: [
                  {
                    kind: 'text',
                    text: 'You lead the rush towards the gate. A blade flashes through the dust, carving across the path in front of you. You leap over the cut as stone bursts against your legs. At the entrance, a cultivator hauls one of the fleeing guards out of his way and raises his weapon for another strike. Two more drop from the towers beside him, their qi pressing against yours. Behind them, disciples crowd through the opening to meet you.',
                  },
                  {
                    kind: 'battle',
                    encounter: 'demonicStronghold:gate',
                    title: 'Break the Inner Defences',
                    realm: 'pillarCreation',
                    realmMode: 'true',
                    timeCostDays: 1,
                    setup: strongholdBattles.gate,
                    victory: [
                      {
                        kind: 'text',
                        text: 'You force the last defenders back through the entrance and pour into the estate with your disciples. Beside the gatehouse, a transport formation flares beneath a fleeing cultivator. You strike through its outer ring. Light erupts from the broken channels, throwing him onto the paving, and you drive another blow into the central stone before the formation can recover. Across the courtyard, the survivors are racing up the steps to the residence. You follow, calling your disciples after you.',
                      },
                      { kind: 'flag', flag: strongholdBreachTaken, value: '1', global: true },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: 'The defenders force you back beneath the ledge. Your disciples strike down from the watch post until the pursuit falters, giving you room to carry the wounded out of reach. The gate remains open, with cultivators gathering behind it.',
                      },
                      { kind: 'exit', preventQuestStepCompletion: true },
                    ],
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'Blood qi crashes down the stairs. You brace against it, your feet sliding over the stone as the disciples behind you throw their strength against the attack. Through the red glare, a woman in grey robes descends from the residence. The fleeing cultivators turn at her approach and come back with her. Blood runs from her fingers as she lifts her hand to strike again.',
          },
          {
            kind: 'speech',
            character: qiaoSuyin.name,
            pose: 'angry',
            text: `"You dare break into my home?" She advances with her attendants. "Come, then. All of you!"`,
          },
          {
            kind: 'battle',
            encounter: 'demonicStronghold:sanctuary',
            title: 'Defeat Qiao Suyin',
            realm: 'lifeFlourishing',
            realmMode: 'true',
            timeCostDays: 1,
            setup: strongholdBattles.sanctuary,
            victory: [
              {
                kind: 'text',
                text: 'Suyin lies dead on the shattered steps. Beyond her, the survivors scramble through the residence doors, shoving past one another to get inside. Your disciples surge after them. You climb over the fallen stone and join the rush before they can bar the entrance.',
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"Surrender and you will be spared! On your knees!"`,
                    children: [],
                  },
                ],
              },
              {
                kind: 'text',
                text: 'A sword clatters onto the hall floor. The cultivator who dropped it kneels with both hands raised, and those trapped behind him hastily follow. You push through with your companions, taking room after room as the fighting spills into the galleries. By the time you reach the upper floor, disciples are calling to you from the courtyard below, raising their weapons above the captured gate.',
              },
              {
                kind: 'speech',
                character: battlePartyDiscipleActor,
                pose: 'shouting',
                text: `"The gate is ours! They have surrendered!"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"Get our wounded inside. Search the rest of the buildings in groups, and bring anyone you find here."`,
                    children: [],
                  },
                ],
              },
              {
                kind: 'text',
                text: "The smell of blood reaches you as you open the cultivation chamber. A cushion rests at the centre of an engraved circle, surrounded by stone slabs fitted with restraints. You recognise the hooked glyphs from Yan Mu's ritual. Here they have been cut deep into the floor, with channels running from each slab towards the cushion. Dried blood fills the grooves beneath your feet.",
              },

              {
                kind: 'text',
                text: 'You tear up the engraved stone around the cushion and leave the formation in pieces. When you return downstairs, disciples are laying out the wounded along the hall. You kneel to help hold a bandage in place while one of your companions binds it. Across the courtyard, the surrendered cultivators sit under guard beside the steps where Suyin fell.',
              },
              {
                kind: 'speech',
                character: battlePartyDiscipleActor,
                text: `"Some of us will have to stay until the wounded can travel." The disciple finishes the knot and looks up at you. "I will stay with them. There are others willing to do the same."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"Then you will have help. I will ask the First Elder to send more disciples and healers. We took this place together. I intend to see us keep it."`,
                    children: [],
                  },
                ],
              },
              {
                kind: 'text',
                text: 'You remain at the estate while your companions search the outbuildings and bring in the people held there. Before leaving, you walk the ravine again with the disciples who will stay. From the captured watch post, you can see the broken wards above the gate and your sect robes among the towers. You leave them there and set out for Nine Mountains to report the victory.',
              },
              { kind: 'flag', flag: demonicStrongholdCaptured, value: '1', global: true },
              { kind: 'analytics', type: 'progression', eventName: 'demonicStrongholdCaptured' },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You drag the wounded back through the gate while your disciples fend off Suyin's attendants. Once you reach the ravine, the cultivators on the ledge cover your retreat. You have broken into the estate, but its matriarch still holds the residence.",
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Return to the First Elder and report the capture of the estate.',
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'smiling',
          text: `"Ah, {forename}. Come, sit. Tell me how you fared." He gestures to the cushion beside him.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"We took the estate. The Matriarch is dead, and the surviving defenders surrendered. Our disciples are holding it, but they need relief and healers for the wounded."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"Then we had best see to them first. Who have you left in charge?"`,
        },
        {
          kind: 'text',
          text: 'You name the disciples who remained and explain which of the wounded need help. The First Elder writes a message while you speak, then calls a disciple over to carry it. Once it is sent, he settles beside you again.',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'thoughtful',
          text: `"Now. You have defeated a Life Flourishing cultivator and taken her stronghold. I should like to hear rather more than that she is dead."`,
        },
        {
          kind: 'text',
          text: 'You begin with the defenders at the ravine and work through the assault. He asks you to explain how you broke the wards, then listens as you describe the fighting inside and the cultivation chamber you found afterwards.',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'serious',
          text: `"You were right to bring this to me. Left alone, they would have rebuilt those hideouts and resumed their hunting. Instead, we have their stronghold and the means to hold it."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"You mean to establish the branch, then?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"Yes. First we must relieve your companions and find out who was held there. The healers will help them contact their families. Those accused of taking part in the killings will remain under guard while we hear the witnesses. Come back in a month, once our people have examined the stores. We will see that you and the others are properly rewarded."`,
        },
      ],
    },
    {
      kind: 'wait',
      months: 1,
      hint: 'Allow a month for the sect to secure the estate and examine its stores.',
    },
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Return to the First Elder to receive your reward for the assault.',
      event: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'realm <= pillarCreation',
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  text: `"Come in, {forename}. We have something for you." He gestures towards the Curator, who holds a small jade case. "They found it among the sealed medicines at the estate. I had it set aside while we determined what it was."`,
                },
                {
                  kind: 'speech',
                  character: curator.name,
                  pose: 'examining',
                  text: `The Curator opens the case. "An Earthvein Pill. It will let you expand your pillar further. The coating is intact, and the medicine has kept its potency."`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: `"And this is mine?"`,
                      children: [],
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'smiling',
                  text: `"Yes. You led the disciples who took that estate. I can think of few better uses for its treasures than helping you cultivate."`,
                },
                { kind: 'addItem', item: { name: earthveinPill.name }, amount: '1' },
              ],
            },
            {
              condition: 'realm >= lifeFlourishing',
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'offering',
                  text: `"Ah, {forename}. Come and see what we have put aside for you." He opens a chest beside his seat, revealing rows of sealed vessels. "It seems the estate was holding quite the stash of cultivation resources. Likely, because they couldn't use any of it, given their profane path."`,
                },
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'thoughtful',
                  text: `"Within that stash was a collection of essences. You are the best placed to make use of that bounty, so here. You've earned it."`,
                },
                {
                  kind: 'addMultipleItem',
                  items: [
                    { item: { name: breathEssence.name }, amount: '9' },
                    { item: { name: devotionEssence.name }, amount: '9' },
                    { item: { name: elationEssence.name }, amount: '9' },
                    { item: { name: growthEssence.name }, amount: '9' },
                    { item: { name: marrowEssence.name }, amount: '9' },
                    { item: { name: prideEssence.name }, amount: '9' },
                    { item: { name: pulseEssence.name }, amount: '9' },
                    { item: { name: scarEssence.name }, amount: '9' },
                    { item: { name: sorrowEssence.name }, amount: '9' },
                  ],
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"Now we must make the estate fit to live in. The farmers are still bringing in their crops, and our disciples are sharing what shelter survived the fighting. Come back when you are ready to discuss the work. I would like you to see the branch established."`,
        },
        { kind: 'quest', quest: restoringRavineStronghold.name },
      ],
    },
  ],
  rewards: [],
};
