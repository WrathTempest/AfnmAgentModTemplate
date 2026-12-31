import type { Quest } from '../../types/quest';
import { firstDisciple } from '../characters/firstDisciple';
import { pillarCreationRelicDropTable } from '../items/heavenfall/trialRelics';
import { fallenCourtName, hangingPavilionsName, innerHallsName } from '../locations/locationNames';
import {
  fallenCourtTrialsCompleted,
  hangingPavilionsUnlocked,
  hangingPavilionsTrialsCompleted,
  fallenRoadInnerRouteFound,
  fallenRoadSurveyorsKilled,
  fallenRoadSanctuaryGuardiansDefeated,
  fallenRoadInnerPassageOpened,
  fallenRoadDiscipleChallengeHeard,
  fallenRoadFragmentTaken,
} from './questFlags';
import { bronzeSurveyToken } from '../items/heavenfall/bronzeSurveyToken';
import { demonicAdeptCharacter } from '../characters/demonic/demonicCultivatorV';
import { demonicDiscipleCharacter } from '../characters/demonic/demonicCultivatorIV';
import { demonicDisciple } from '../monsters/coreFormation/demonicDisciple';
import { demonicAdept } from '../monsters/pillarCreation/demonicAdept';
import { vaultCustodian } from '../monsters/heavenfall/vaultCustodian';
import { pavilionSentinel } from '../monsters/heavenfall/pavilionSentinel';
import { theInfiniteBeyond } from './theInfiniteBeyond';

export const theFallenRoad: Quest = {
  name: 'The Fallen Road',
  category: 'main',
  description:
    'You witnessed a vast complex of ruins fall from the sky into the Northern Wastes. Cultivators are already racing to claim whatever lies within.',
  steps: [
    {
      kind: 'condition',
      hint: 'Explore the broken trials in the Fallen Court.',
      completionCondition: `${fallenCourtTrialsCompleted} >= 3`,
      progressBar: { flag: fallenCourtTrialsCompleted, target: 3 },
    },
    {
      kind: 'event',
      hint: 'Examine the exposed foundations at the edge of the Fallen Court.',
      event: {
        location: fallenCourtName,
        steps: [
          {
            kind: 'text',
            text: 'At the edge of the Fallen Court, a great section of paving has been torn away, exposing the foundations beneath the buildings. You approach the break and look down, bracing against the wind blowing through it. Enormous rings of inscribed stone hang below the floor, one beneath another, their broken ends jutting out over the sand. Even shattered, the scale of the formation takes your breath away.',
          },
          {
            kind: 'text',
            text: 'Farther along, the rings are still whole. Qi pours through them in broad streams, lifting dust and fragments of masonry into the air beneath a suspended pavilion. You follow the glowing channels back towards the court, watching them vanish into the broken stone at your feet. These must be what held the ruins aloft. And something had clearly torn straight through them.',
          },
          {
            kind: 'text',
            text: 'You crouch at the edge for a better look. The gaps line up through every ring, forming a single enormous breach that continues into the buildings above. Stone has been driven inwards, crushing the layers behind it. Through the opening, you can see fragments of shattered glyphs embedded deep in the opposite wall. Whatever struck here broke through the protections one after another, all the way into the district.',
          },
          {
            kind: 'text',
            text: 'Blood qi lingers in the exposed stone, dense enough that you can feel its pressure from the edge of the breach. You remember that overwhelming power washing over Shen Henda as the sky turned crimson, and this residue has the very same sickening aura. The power used... it is clear even now. Something with the strength of a progenitor.',
          },
          {
            kind: 'text',
            text: 'Then a line of faint footsteps in the ancient dust catches your eye, and you suddenly know. Not something. No. Someone. Someone brought these ruins down, you are sure of it. You look up through the breach towards the buildings hanging overhead. What could they have wanted badly enough to do this?',
          },
          {
            kind: 'text',
            text: 'Beside the breach, a narrow ledge runs towards an intact doorway. The footprints cross the dust along it, and you follow them as far as the entrance. Through the doorway lies a long corridor. Looking to your left, however, you find the same prints coming out of a second opening only a few paces away. They turn back towards the first door, crossing the ledge again and again.',
          },
          {
            kind: 'text',
            text: 'You pick up a loose piece of stone and toss it down the corridor. It disappears into the gloom. A moment later, it clatters out of the opening beside you and drops from the ledge. You stare after it, then back at the overlapping tracks. A spatial trap it seems. A hazard that will not be easy to circumvent, apparently even for someone with the strength to bring these ruins down.',
          },
          {
            kind: 'text',
            text: 'The wall beside the first doorway has been smashed open. Beyond it, another wall is broken, then another, each wound thick with blood qi. Yet the footprints still return through the neighbouring opening. You step back from the threshold. Breaking through the walls evidently did nothing to let them progress.',
          },
          {
            kind: 'text',
            text: 'The ledge continues beneath the broken rings, where a stair clings to the outside of the foundations. You follow it around the breach until you can see where it leads. Above the damaged corridor, an open arch gives onto a bridge between the higher pavilions. There is another way onwards. You look back at the bloodstained walls before beginning the climb, wondering whether the person who left them has truly given up.',
          },
          { kind: 'flag', flag: hangingPavilionsUnlocked, value: '1', global: true },
          { kind: 'unlockLocation', location: hangingPavilionsName },
        ],
      },
    },
    {
      kind: 'condition',
      hint: 'Explore the broken trials in the Hanging Pavilions.',
      completionCondition: `${hangingPavilionsTrialsCompleted} >= 3`,
      progressBar: { flag: hangingPavilionsTrialsCompleted, target: 3 },
    },
    {
      kind: 'event',
      hint: 'Investigate the occupied pavilion above the broken walkways.',
      completionCondition: fallenRoadInnerRouteFound,
      event: {
        location: hangingPavilionsName,
        steps: [
          {
            kind: 'text',
            text: 'Fresh planks bridge the gaps between the upper pavilions. You follow them towards smoke rising through a broken roof, then stop beside an open window. Inside, bedrolls surround a cooking fire. A man kneels over a body on the steps, drawing a pale shape from its forehead. As he pulls it free, you can make out a face within the light.',
          },
          {
            kind: 'text',
            text: 'He closes his hand around it and presses it into his chest. The body slumps against the steps. You lower yourself beneath the window as footsteps approach from inside the pavilion.',
          },
          {
            kind: 'text',
            text: 'A second cultivator sets a wooden board beside the fire. Through the window, you can see chalk drawings of doors and stairways, with several routes crossed out. He points to a stair near the edge of the board.',
          },
          {
            kind: 'speech',
            character: demonicAdeptCharacter.name,
            text: `"Both doors return to the landing. We got through by this stair, beneath the fallen roof. Bring the rope. We can reach the terrace from there."`,
          },
          {
            kind: 'speech',
            character: demonicDiscipleCharacter.name,
            text: `"I think <i>His</i> patience is wearing thin with our lack of progress. If it turns out some orthodox disciple is doing better than us..."`,
          },
          {
            kind: 'speech',
            character: demonicAdeptCharacter.name,
            pose: 'stern',
            text: `"Then you can explain the delay yourself. <i>He</i> wants the soul fragment intact. Bring the rope."`,
          },
          {
            kind: 'speech',
            character: demonicDiscipleCharacter.name,
            text: `"That stair is buried. Half the roof came down on it when the foundations were struck. We would have to clear it first."`,
          },
          {
            kind: 'speech',
            character: demonicAdeptCharacter.name,
            pose: 'stern',
            text: `"Then bring the tools as well. I am tired of reporting the same blocked passages." The adept lifts the board and tucks it beneath one arm. "Leave the digging to me. You can secure the rope above."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Attack the cultivators.',
                children: [
                  {
                    kind: 'text',
                    text: 'You vault through the window before they can leave. The adept drops the board and draws his knife as the disciple rushes down the steps towards your flank. You back towards the wall to keep both in view.',
                  },
                  {
                    kind: 'combat',
                    enemies: [{ ...demonicAdept, party: [demonicDisciple] }],
                    victory: [
                      {
                        kind: 'text',
                        text: 'You pull your weapon free and step back from the bodies, breathing hard. The board lies face down beside the fire. You turn it over, brushing ash from the chalk drawings, then gather the loose survey sheets scattered across the floor.',
                      },
                      { kind: 'schoolBiasedDrop', table: pillarCreationRelicDropTable, count: '3' },
                      { kind: 'flag', flag: fallenRoadSurveyorsKilled, value: '1', global: true },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: 'The disciple cuts off your retreat towards the door while the adept presses you back against the window. You kick a bedroll into their path and scramble through the opening. A blade strikes the sill as you drop onto the walkway and flee.',
                      },
                      { kind: 'exit', preventQuestStepCompletion: true },
                    ],
                  },
                ],
              },
              {
                text: 'Remain hidden until they leave.',
                children: [
                  {
                    kind: 'text',
                    text: "The disciple wipes his hand on the dead cultivator's robe and rises. You crouch beneath the sill as the pair pass the window, then watch them cross the planks towards the fallen roof. Once they disappear behind it, you climb inside. Loose sheets covered in survey drawings lie beside the fire. You kneel to examine them, keeping the doorway in view.",
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You spread the sheets beside the fire, turning them until you recognise the broken roof outside. A stair has been drawn beneath it, continuing up to a terrace and a pair of doors. Several crossed-out paths wind around the same terrace, with cramped notes beside each turn. You fold the drawing of the stair into your robe.',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: fallenRoadSurveyorsKilled,
                children: [
                  {
                    kind: 'text',
                    text: 'The coil of rope lies by the doorway beside a shovel and a short pick. You gather them up and step outside. From here, you can make out the top of the buried stair beneath the fallen tiles.',
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'text',
                    text: 'Through the window, you can see the disciple bracing himself above the fallen roof as he lowers a rope. Dust billows from beneath the tiles, followed by the ring of a tool striking stone. You return the other sheets to the pile and climb back through the window, keeping below the broken roof.',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'As you store the drawing in your spatial ring, you notice an unfamiliar bronze disc among your belongings. You draw it into your hand. Fine channels circle a hole in its centre, warm beneath your thumb. You turn it over, trying to recall where you picked it up, before returning it to the ring.',
          },
          { kind: 'addItem', item: { name: bronzeSurveyToken.name }, amount: '1' },
          { kind: 'flag', flag: fallenRoadInnerRouteFound, value: '1', global: true },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Follow the stolen survey to the sealed terrace.',
      completionCondition: fallenRoadSanctuaryGuardiansDefeated,
      event: {
        location: hangingPavilionsName,
        steps: [
          {
            kind: 'conditional',
            branches: [
              {
                condition: fallenRoadSurveyorsKilled,
                children: [
                  {
                    kind: 'text',
                    text: 'The stair on the stolen survey leads beneath the fallen roof. You clear the buried entrance with the tools from the camp and climb towards the terrace. As you reach it, a shout carries up from below. Through a gap in the paving, you see cultivators gathering around the camp window. One kneels beside the bodies while another starts towards the stair. You move out of sight before he looks up.',
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'text',
                    text: 'You follow the surveyors through the entrance they have cleared beneath the fallen roof. Near the top of the stair, the sound of their tools stops. You wait behind a broken pillar as they retreat from the terrace, the disciple clutching a bleeding arm. They take a passage beneath the landing, leaving a long scrape through the dust where something heavy followed them to the edge.',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: "A stone tortoise stands across the terrace, its bronze shell wedged against the frame of the sealed doors. Two jade cranes perch on its back. Beneath their feet, a projection flickers over the paving: a line of cultivators approaching the doors, bowing as each passes between the guardians. The image breaks apart against the tortoise's shell and begins again. Its rear legs drag against the threshold as it tries to turn.",
          },
          {
            kind: 'text',
            text: 'You edge closer along the wall. On the next repetition, the projected cultivators pass through you. Both cranes turn their heads towards your face. Their wings spread as the tortoise wrenches itself free of the doorway, pulling chunks of the frame out with its shell. You have room to retreat towards the stair, but reaching the doors means getting past all three.',
          },
          {
            kind: 'combat',
            enemies: [
              {
                ...vaultCustodian,
                difficulty: 'hard+',
                battleLength: 'long',
                party: [
                  { ...pavilionSentinel, difficulty: 'medium', battleLength: 'short' },
                  { ...pavilionSentinel, difficulty: 'medium', battleLength: 'short' },
                ],
              },
            ],
            victory: [
              {
                kind: 'text',
                text: 'The tortoise collapses against the damaged frame. One of the cranes slides from its shell and breaks across the paving. You step over its scattered feathers to examine the doors. The guardians have torn away the outer facing, exposing a relief beneath it. A robed figure stands among a gathering of cultivators. Within the outline of their chest, tiny people tend fields beside a river that winds between three mountains.',
              },
              {
                kind: 'text',
                text: 'You brush dust from the next panel. The three mountains and the fields now fill a circle, with the robed figure standing beside the river. The people have left their fields to kneel before them. Outside the circle, the gathering of cultivators surrounds the empty place where the figure stood.',
              },
              {
                kind: 'text',
                text: "A compartment beneath the relief has split open under the tortoise's weight. You recover two intact relics from the shattered cases inside. Beside the doors, the damaged frame has opened a breach into the passage behind them. Through it, you can see steps descending into the dark.",
              },
              { kind: 'schoolBiasedDrop', table: pillarCreationRelicDropTable, count: '2' },
              {
                kind: 'flag',
                flag: fallenRoadSanctuaryGuardiansDefeated,
                value: '1',
                global: true,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You fall back beneath the broken pillar as the cranes sweep over the stair. Their wings strike sparks from the stone above your head. You force yourself through the gap and descend until the whistling of their feathers fades. The terrace is still barred by the guardians.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Find a route through the passages beyond the terrace.',
      completionCondition: fallenRoadInnerPassageOpened,
      event: {
        location: hangingPavilionsName,
        steps: [
          {
            kind: 'text',
            text: 'You step through the breach beside the doors and emerge on the opposite side of the terrace. The broken tortoise lies ahead of you. Looking back, you can still see the passage you entered, with its floor slanting down into darkness. You send a thread of qi along the wall and watch it emerge beside your hand. The two entrances have folded back into each other.',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: fallenRoadSurveyorsKilled,
                children: [
                  {
                    kind: 'text',
                    text: "You spread the stolen survey on the fallen guardian's shell. The two entrances are joined by a line that has been crossed out repeatedly. Beside it, another passage ends in a stair. With the surveyors dead and their companions still searching below, you have time to compare the drawing with the exposed stonework.",
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'text',
                    text: 'A tool strikes stone below you. Through a gap beside the threshold, you see the adept working at a narrow opening while the disciple holds a light over his shoulder. You keep back from the edge and unfold the stolen survey against the wall. Their passage runs beneath the terrace, towards the same stair marked on your drawing. Each blow sends dust falling from the opening at your feet.',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'The guardians have stripped whole sections of facing from the doorway. Beneath it, channels run through the stone frame, crossing its broken edges without a gap in the flow. You follow one with your senses. It passes through a paired glyph and comes out on the opposite wall. Farther along, another pair carries qi towards a stair visible through a split high in the stone.',
          },
          {
            kind: 'text',
            text: 'You draw back the thread of qi and examine the exposed junctions. Several nodes have been knocked out of their sockets and lie among the stone feathers. The surviving pairs still connect distant sections of the passage, but their feeds have been broken. You recover the loose nodes and begin fitting them into the frame, tracing each connection before committing your qi to it.',
          },
          {
            kind: 'formationPuzzle',
            displayName: 'Folded Passages',
            flagPrefix: 'fallenRoadFoldedPassagesRouting',
            layout: `
  .  . .  # .  . s1:v
  .  . .  # .  . .
  .  . a6 # a6 . .
  #  # #  # #  # #
  .  . a6 # a6 . .
  .  . .  # .  . .
  s4 . .  # .  . s3
  `,
            pool: {
              nodes: [
                { nodeId: 'turnLeft', count: 6 },
                { nodeId: 'turnRight', count: 6 },
                { nodeId: 'portalExitVermillion', count: 6 },
                { nodeId: 'portalEntranceAzure', count: 6 },
                { nodeId: 'multiplyForward', count: 2 },
                { nodeId: 'portalExitAzure', count: 6 },
                { nodeId: 'portalEntranceVermillion', count: 6 },
                { nodeId: 'portalExitJade', count: 6 },
                { nodeId: 'portalEntranceViolet', count: 6 },
                { nodeId: 'portalEntranceJade', count: 6 },
                { nodeId: 'portalExitViolet', count: 6 },
              ],
              glyphs: [],
            },
            winCondition: [{ glyph: 'a6', minActivated: 4 }],
            failure: [
              {
                kind: 'text',
                text: 'The stair flickers into view, then slips behind the stone as one of the connections fails. You withdraw your qi from the frame. Through the breach, the fallen guardian still faces you from the other side of the terrace.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            success: [
              {
                kind: 'text',
                text: 'The nearest entrance twists sideways. You brace against the frame as the floor beyond it rises to meet the threshold. Across the terrace, the second opening clears as well. Through both, you can now see the same stair from opposite ends. You send your thread of qi ahead once more. This time it continues down the steps, beyond the reach of your senses.',
              },
              {
                kind: 'text',
                text: 'You step through. A long scar cuts across the wall beside the stair, its edges thick with blood qi. You recognise the pressure at once. Whoever tore through the foundations struck here too, yet the wall beyond the scar remains whole. The broken pieces are still joined by the spatial formation you have just rerouted.',
              },
              {
                kind: 'text',
                text: 'Below the damage, the channels continue into the depths, carrying enough qi to stir your robes as you pass. Smaller branches run back towards the terrace and the scattered trial rooms. You follow the main flow down the stair.',
              },
              { kind: 'flag', flag: fallenRoadInnerPassageOpened, value: '1', global: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Follow the stair beyond the restored passage.',
      completionCondition: fallenRoadDiscipleChallengeHeard,
      event: {
        location: hangingPavilionsName,
        steps: [
          {
            kind: 'text',
            text: 'The qi grows denser as you descend, pressing against your skin until you slow at the foot of the stair. Ahead, enormous inscribed rings turn above a stone platform, filling the hall with pale light. Each rotation sends qi flooding through channels beneath your feet and out through the surrounding doorways. Through one, you see a stone guardian straighten as the flow reaches it. Beyond another lies a broken walkway you crossed high above the Northern Wastes.',
          },
          {
            kind: 'text',
            text: 'You approach the platform, shielding your eyes as the rings pass across each other. In the gaps between them, a small shape flickers, its edges dissolving into the qi pouring through the formation. Yet despite its diminutive form, its presence is unmistakable. A fragment of a soul, one powerful enough to extinguish you even in its fractured form. Ninth realm qi, or beyond, you are certain. Surely nothing but a progenitor could have this much presence and power.',
          },
          {
            kind: 'text',
            text: 'Suddenly something presses against your senses from behind. Whirling, you turn towards the stair as the qi flowing beneath your feet stops. A man in dark ceremonial robes stands at the threshold. Qi pours from him in waves that make your breath catch. Another presence of power equal to the soul behind you, crushing you from both sides.',
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            pose: 'smiling',
            nameOverride: 'Unknown Cultivator',
            text: `"Well, you surely have impressed me." The man says, his voice deep and resonant. "Making your way through this distorted place is no easy feat. I'm sure your low realm helped much but still, I am impressed."`,
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            pose: 'pointing',
            nameOverride: 'Unknown Cultivator',
            text: `He walks up past you to look at the soul fragment floating in the center of the rings. "Fascinating, isn't it. For such a small thing to be the only remnant of someone who passed beyond this world of ours. An echo of what we lost."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Who are you?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            nameOverride: 'Unknown Cultivator',
            text: `"Merely someone who wishes to repair our world." He reaches out a hand to the soul, and qi surges from it in a wave that sends you stumbling back. "Our sad, dying world."`,
          },
          {
            kind: 'text',
            text: 'The rings flare around the soul fragment, filling the hall with white light. You shield your eyes as he pushes his hand between them. Blood qi pours from his sleeve and closes around the struggling fragment. For a moment the rings hold his arm in place. Then a damaged glyph splits, and he rips the fragment out through the gap.',
          },
          { kind: 'pose', character: firstDisciple.name, pose: 'worried' },
          {
            kind: 'text',
            text: 'The light twists within his fingers, pressing back towards the empty rings. He brings it against his chest. It sinks through his robes, and the pressure in the hall surges so violently that you stagger against the platform. Every doorway goes dark at once. Across the room, a guardian and its chest break apart into drifting fragments of qi.',
          },
          { kind: 'flag', flag: fallenRoadFragmentTaken, value: '1', global: true },
          {
            kind: 'text',
            text: 'Stone cracks beneath your feet. The edge of the platform drops, pulling you towards a widening gap. You catch the base of a carved ring and brace yourself as the floor tilts. Above you, the man turns from the empty formation. He presses a palm against its outer rim, forcing a stream of qi back into the failing channels. The falling stone stops with your boots still hanging over the break.',
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            pose: 'smiling',
            nameOverride: 'Unknown Cultivator',
            text: `"Come on, surely that was not enough to send you away from this place. Climb back up, we are not done."`,
          },
          {
            kind: 'text',
            text: 'You drag yourself onto the platform. His hand remains against the ring until the cracks stop spreading, then he draws it away. The outer channels keep shining. Within them, the rings that held the fragment hang empty and still.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"What did you just do?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            pose: 'smiling',
            nameOverride: 'Unknown Cultivator',
            text: `He smiles at you. "I put that fading shard of a primordial to better use. Without the support of the fragment up there it would have flickered out in a few decades anyway."`,
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            pose: 'stern',
            nameOverride: 'Unknown Cultivator',
            text: `"No, the one that should be answering that question is you. What are <i>you</i> doing?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I don't understand"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            pose: 'pointing',
            nameOverride: 'Unknown Cultivator',
            text: `He gestures widely. "You must have looked around yourself. This world, it is broken. Every year, the beasts grow stronger. Every year, the firmament pushes us more fiercely. The end is coming. The patches of those cowards you call the progenitors are failing, and there is little time left for another to perform the same. We are dying, that should be clear to even one so limited in realm as you."`,
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            nameOverride: 'Unknown Cultivator',
            text: `"So, given this, what are <i>you</i> doing about it?" He throws his arms wide with a dramatic flourish and pauses for a moment.`,
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            pose: 'stern',
            nameOverride: 'Unknown Cultivator',
            text: `"Nothing." His eyes flash. "Like the rest, you seek only personal gain. Or am I wrong?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"My only loyalty is to myself"`,
                children: [
                  {
                    kind: 'speech',
                    character: firstDisciple.name,
                    pose: 'smiling',
                    nameOverride: 'Unknown Cultivator',
                    text: `He lowers his arms, a look of disappointment on his face. "As I suspected. Still, even the most self-serving motivation can still be turned to a good cause. Listen closely."`,
                  },
                ],
              },
              {
                text: `"I want to save the world too"`,
                children: [
                  {
                    kind: 'speech',
                    character: firstDisciple.name,
                    pose: 'smiling',
                    nameOverride: 'Unknown Cultivator',
                    text: `He lowers his arms, smiling widely. "Well, then our interests are aligned. Listen closely."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            nameOverride: 'Unknown Cultivator',
            text: `"Our world is held up by the shattered fragments of the pillar that once gave it life. But those fragments are degrading to the point that even the repairs of those that ascended before cannot support them. There is only one way to prevent this. Me. I am the only solution."`,
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            pose: 'stern',
            nameOverride: 'Unknown Cultivator',
            text: `"Aid me, for otherwise the world will die. And you, with it."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"How can I help you?"`,
                children: [
                  {
                    kind: 'speech',
                    character: firstDisciple.name,
                    pose: 'pointing',
                    nameOverride: 'Unknown Cultivator',
                    text: `"Seek out the pillar fragments, and stabilise them. One, far above us in the firmasphere. One above and one below the nine mountains. One in the azure sea. One sealed in the wastes. One beneath the jade bloom."`,
                  },
                  {
                    kind: 'speech',
                    character: firstDisciple.name,
                    nameOverride: 'Unknown Cultivator',
                    text: `"Each one represents an opportunity to push back the pending apocalypse for another short time. With enough, it will give me the time I need to complete my great work. My master's great work. At the end, you can be part of it too."`,
                  },
                ],
              },
              {
                text: `"I will never help you"`,
                children: [
                  {
                    kind: 'speech',
                    character: firstDisciple.name,
                    pose: 'smiling',
                    nameOverride: 'Unknown Cultivator',
                    text: `His smile widens, showing his teeth. "Well, we will see about that. I will complete my great work, my master's great work, and you will aid in it no matter your intentions. You live now by my grace, and you will serve in time."`,
                  },
                  {
                    kind: 'speech',
                    character: firstDisciple.name,
                    nameOverride: 'Unknown Cultivator',
                    text: `"Every step you take along your path of cultivation will be of use, in the end."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'quest',
            quest: theInfiniteBeyond.name,
          },
          {
            kind: 'text',
            text: 'Before you can say another word, a figure bursts into the room. His eyes are wild, but the moment he sees the unknown cultivator he drops to one knee.',
          },
          {
            kind: 'speech',
            character: demonicAdept.name,
            pose: 'worried',
            text: `"Master! We were about to report the-"`,
          },
          {
            kind: 'speech',
            character: firstDisciple.name,
            pose: 'stern',
            nameOverride: 'Unknown Cultivator',
            text: `"Silence, fool. Our purpose here is already complete." He turns back to you. "Remember my words, little disciple. We will see each other again, I'm sure of it."`,
          },
          {
            kind: 'text',
            text: 'He waves a hand and the newcomer flies over to him, and then they both disappear with a flash and a crack. Suddenly, you are alone.',
          },
          { kind: 'flag', flag: fallenRoadDiscipleChallengeHeard, value: '1', global: true },
          {
            kind: 'text',
            text: 'The outer channels still shine where he fed qi into them. Beyond the empty rings, a row of shutters is slowly rising. You approach the nearest opening and look through into a gallery lined with immense bronze vessels. Light pulses behind their jade panels, spilling into halls farther inside. A guardian moves across one distant doorway, its heavy steps carrying through the stone beneath you.',
          },
          { kind: 'unlockLocation', location: innerHallsName },
        ],
      },
    },
  ],
  rewards: [],
};
