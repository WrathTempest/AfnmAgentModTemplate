import { EventStep, GameEvent, ItemDesc, Quest } from '../../../types';
import { items } from '../../items/items';
import { bloomCorruption } from '../../mine/yuMai/bloomCorruption';
import {
  bloomInfestedQuarryName,
  jadeSerpentSectName,
  patrolRoadName,
  theRuinedWatchtowerName,
} from '../../locations/locationNames';
import { lumenHollow } from '../../locations/jadeForest/lf/lumenHollow';
import { jadeSerpentOuterDiscipleName } from '../../characters/jadeSerpent/jadeSerpentOuterDisciple';
import { jadeSerpentInnerDiscipleName } from '../../characters/jadeSerpent/jadeSerpentInnerDisciple';
import {
  bingyuChamberArrivalSteps,
  bingyuIntroSpeechSteps,
  tanBingyuMet,
} from '../../characters/jadeSerpent/tanBingyu';
import { tanBingyuName, tianglongElderName, yanMuName } from '../../characters/characterNames';
import { yanMuEnemy } from '../../monsters/lifeFlourishing/yanMu';
import { getNumericReward } from '../../../util/getNumericReward';
import { circulationPillMap } from '../../items/pills/combatPills/circulationPill';
import { jadeBodyPillMap } from '../../items/pills/combatPills/jadeBodyPill';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { bloodletConcoctionMap } from '../../items/concoctions/bloodletConcoction';
import { spiritRendConcoctionMap } from '../../items/concoctions/spiritRendConcoction';
import { bloomsporeRoostmoth } from '../../monsters/pillarCreation/bloomsporeRoostmoth';
import {
  theOldWayChipIdentified,
  theOldWayElderAudienceComplete,
  theOldWayPatrolBodyFound,
  theOldWayRitualGroundCleared,
  theOldWayYanMuKilled,
} from '../questFlags';
import { alphaPlus } from '../../../util/alphaBuff';
import { demonic } from '../../../util/demonic';

export const theOldWayQuestName = 'The Old Way';

const tianglongBribeAmount = 5;

const bloomAltarItemKinds = new Set([
  'artefact',
  'talisman',
  'clothing',
  'mount',
  'cauldron',
  'flame',
]);
const bloomCorruptedItems: ItemDesc[] = items
  .filter(
    (item) =>
      item.realm === 'lifeFlourishing' &&
      (item.corruption === bloomCorruption ||
        (!item.corruption && bloomAltarItemKinds.has(item.kind))),
  )
  .map((item) => ({ name: item.name, corruption: bloomCorruption.name }));
const [bloomBribePrimary, ...bloomBribeAlternates] = bloomCorruptedItems;

const patrolRoadBodyEvent: GameEvent = {
  location: patrolRoadName,
  steps: [
    {
      kind: 'text',
      text: `The road bends away from the sect wall and runs west, and within a few hundred paces the trees grow denser on both sides. You continue along the trail, senses sharp, and after the second bend you hear sounds from the brush off the road. Cloth scraping on stone, with a wet sound under it.`,
    },
    {
      kind: 'text',
      text: `You push past the low branches and the air in the clearing thickens around you. The qi here is wrong, sour at the back of your throat, and it makes your channels twitch as you breathe it in. You stop where you stand. At the centre, on a flat stone, a man kneels over the body of another with his bare hand pressed against the dead man's chest. Pale qi rises out of the dead man's skin and into his palm, twisting up his arm and into his core.`,
    },
    {
      kind: 'speech',
      character: yanMuName,
      text: `A twig snaps under your foot and the man snaps his head up, locking on you. "Another one. Already. When will you fools leave me in peace!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Yan Mu, I assume. Stop right there."`,
          children: [],
        },
        {
          text: `"It's over for you."`,
          children: [],
        },
        {
          text: `"Prepare to die."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: yanMuName,
      pose: 'shouting',
      text: `"Never!" He screams, and throws out a hand. In an instant, sickly green energy bursts forth from him in a wave. The bloom. You cover your face and let loose a surge of qi to disperse it. But, when you look again, the man is gone.`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `The body lies where he left it, cooling in the dappled light.`,
    },
    {
      kind: 'label',
      label: 'patrolBodyInvestigation',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Examine the body.`,
          showCondition: 'patrolBodyExamined == 0',
          children: [
            {
              kind: 'text',
              text: `You kneel by the dead man and lay your fingers along his throat. The body is still warm. The skin is intact across the chest, the channels under it grey and empty all the way down to the dantian. Empty, as if the corpse before you was <rlm>mundane</rlm>. But this was someone you saw take the contract in the sect earlier, and you know he was at the <rlm>Pillar Creation</rlm> realm then. What he had, however, has been ripped from him.`,
            },
            {
              kind: 'flag',
              flag: 'patrolBodyExamined',
              value: '1',
              global: false,
            },
            {
              kind: 'gotoLabel',
              label: 'patrolBodyInvestigation',
            },
          ],
        },
        {
          text: `Search the body for identification.`,
          showCondition: 'patrolBodyIdentified == 0',
          children: [
            {
              kind: 'text',
              text: `In the inner fold of his robe you find a sigil. A sword, above a mountain. An inner disciple of the Heavenly Sword Sect. Here to build ties and seek a fortune, just as you are, it would seem. Beside it is a contract note, the same you carry. Evidently he rushed to reach this place, sprinting forward to his demise.`,
            },
            {
              kind: 'text',
              text: `On his other side you find another folded sheet of pale paper marked with a hand-drawn sketch of the western forest. A small ruin is circled at the north-east, with the words "tower, fresh ash, recent traffic" written beside it in small neat strokes. He did his scouting before he came.`,
            },
            {
              kind: 'flag',
              flag: 'patrolBodyIdentified',
              value: '1',
              global: false,
            },
            {
              kind: 'gotoLabel',
              label: 'patrolBodyInvestigation',
            },
          ],
        },
        {
          text: `Read the ground around the clearing.`,
          showCondition: 'patrolBodyGroundRead == 0',
          children: [
            {
              kind: 'text',
              text: `The moss around the flat stone is intact, the loose stones at the verge seem undisturbed, and the dead man's bag sits open on a low branch where he set it down. It seems Yan Mu struck so fast the dead man didn't have a chance to react.`,
            },
            {
              kind: 'flag',
              flag: 'patrolBodyGroundRead',
              value: '1',
              global: false,
            },
            {
              kind: 'gotoLabel',
              label: 'patrolBodyInvestigation',
            },
          ],
        },
        {
          text: `Leave the scene.`,
          showCondition: 'patrolBodyIdentified == 1',
          children: [
            {
              kind: 'text',
              text: `With a bow to the fallen disciple, and his sketch in your hand, you leave. A ruin to the north-east? You will definitely put his research to good use.`,
            },
            {
              kind: 'flag',
              flag: theOldWayPatrolBodyFound,
              value: '1',
              global: true,
            },
          ],
        },
      ],
    },
  ],
};

const ritualGroundEvent: GameEvent = {
  location: theRuinedWatchtowerName,
  steps: [
    {
      kind: 'text',
      text: `You step into the broken ruin of the watchtower with your weapon ready. The lower hall is bare stone and dust, and the air carries a smell of stale incense drifting down from above. A stair runs up against the inner wall, boot marks pressed through the dust on the lower steps.`,
    },
    {
      kind: 'text',
      text: `A dry rustle high in the broken rafters draws your eye. A heavy shape unfolds from the dark. Dusty grey wings spread wide, six legs lift off the wood, and a fall of pale powder drifts down around you as the moth drops toward your face.`,
    },
    {
      kind: 'combat',
      enemies: [demonic(alphaPlus(bloomsporeRoostmoth))],
      victory: [
        {
          kind: 'text',
          text: `The moth folds in mid-air and crashes down to the floor stones, wings going still. You shake the last of the spore-powder out of your sleeves and take the stair.`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: `The spores get into your channels and the chamber tilts around you. You stagger out of the tower with your sight blurring and your breath catching. You will need to return.`,
        },
        {
          kind: 'exit',
          preventQuestStepCompletion: true,
        },
      ],
    },
    {
      kind: 'text',
      text: `The upper chamber opens at the top of the stair, lit by jade-pale light through the cracks in the wall. A ritual formation has been drawn on the swept floor with something dark, the symbols running in three concentric bands around it. Three bodies lie at cardinal points within the formation, each in the dark green of the Jade Serpent. The air is thick with Bloom and demonic taint, and your channels tighten with each breath.`,
    },
    {
      kind: 'text',
      text: `A strange jade growth has sprouted over each of the bodies, sheathing their limbs and breaking through their skin. The Bloom, just as you were warned. Given how pallid they are, they have been resting here some time, soaking in the corruption.`,
    },
    {
      kind: 'label',
      label: 'ritualInvestigation',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Examine the bodies at the cardinal points.`,
          showCondition: 'ritualBodiesExamined == 0',
          children: [
            {
              kind: 'text',
              text: `You step closer to the three bodies. The robes underneath the jade growth are still in the dark green of the Jade Serpent, and the cultivation foundations have been drawn out the same clean way as the disciple on the road. On the eastern and western bodies the jade only covers the limbs, but on the northern body it has gone up to the throat.`,
            },
            {
              kind: 'flag',
              flag: 'ritualBodiesExamined',
              value: '1',
              global: false,
            },
            {
              kind: 'gotoLabel',
              label: 'ritualInvestigation',
            },
          ],
        },
        {
          text: `Read the symbols around the circle.`,
          showCondition: 'ritualSymbolsRead == 0',
          children: [
            {
              kind: 'text',
              text: `Symbols run around the formation in three concentric bands. You crouch beside the inner ring and read outward. The inner band at the four cardinal points carries hooked glyphs that seem to be designed to reach into a body and rip out something fundementally deep. The middle band runs between each cardinal point and the centre, a channel for whatever the inner hooks draw, leading to the practitioner who would stand at the centre. The outer band marks each body's brow, the strokes set to hold the head fixed and keep its channels open.`,
            },
            {
              kind: 'text',
              text: `A profane ritual if you have ever seen one.`,
            },
            {
              kind: 'flag',
              flag: 'ritualSymbolsRead',
              value: '1',
              global: false,
            },
            {
              kind: 'gotoLabel',
              label: 'ritualInvestigation',
            },
          ],
        },
        {
          text: `Search the chamber for whatever the practitioner left behind.`,
          showCondition: 'ritualSearched == 0',
          children: [
            {
              kind: 'text',
              text: `You walk the edges of the chamber and check under the loose stones at the foot of the wall. Tucked under one of them you find a small bound notebook. The first pages copy out the formation in segments. Hook glyphs diagrammed with annotations on carving depth, channel-routing marks paired with notes on qi-anchor placement, brow seals listed with their failure modes underneath each variant.`,
            },
            {
              kind: 'text',
              text: `Pages and pages of scrawled notes and commentary fill the book. Evidently, Yan Mu has been practising meticulously. <i>A better path, an easier path. I can't believe the sect rejected such perfection for so long. Why should the weak get to live whilst the strong fall into ruin? No, they should be honoured to join me, join us. It's a form of immortality, is it not? What difference is there between becoming part of ME and striving to ascend? No, I was really doing them a favour.</i>`,
            },
            {
              kind: 'text',
              text: `<i>I need to be careful, with the merging. It would not do to make a mistake with my soul, the elder was clear on that. With how hideous some of these weaklings are, I'd almost wager their ancestors bred with beasts at some point in their lineage! No, I need to be careful about the substrate. Oh, how I wish I could speak to the First Disciple. Learn the arts from the source. Maybe soon I will make the pilgrimage, but not yet. I must break through, show my strength.</i>`,
            },
            {
              kind: 'text',
              text: `<i>The instructor at the estate north of the sect gave me this formation. At last, someone willing to teach without the Tianglong's tiresome restrictions. He showed me where to place a cultivator within the circle and how to hold the soul as it came free. I have copied his corrections into the diagrams. The next attempt will succeed.</i>`,
            },
            {
              kind: 'text',
              text: `As you leaf through the pages, a flat chip of pale jade falls out of the book, about the size of a coin. One face is cut with a sigil in clean lines, a stylised serpent reminiscent of the Jade Serpent Sect's emblem. The other is studded with tiny, glimmering spirit stones. Evidently a valuable token of some kind.`,
            },
            {
              kind: 'flag',
              flag: 'ritualSearched',
              value: '1',
              global: false,
            },
            {
              kind: 'gotoLabel',
              label: 'ritualInvestigation',
            },
          ],
        },
        {
          text: `Take what you have found and leave.`,
          showCondition: 'ritualSearched == 1',
          children: [
            {
              kind: 'text',
              text: `You take the chip and the notebook, give the chamber one last look, and head back down the cracked stair into the daylight.`,
            },
            {
              kind: 'flag',
              flag: theOldWayRitualGroundCleared,
              value: '1',
              global: true,
            },
          ],
        },
      ],
    },
  ],
};

const bingyuChipIdentificationSteps: EventStep[] = [
  {
    kind: 'speech',
    character: tanBingyuName,
    pose: 'examining',
    text: `Leaning forward, she pokes the token with her stylus, flipping it over. "Where did you get this?" She asks.`,
  },
  {
    kind: 'text',
    text: `You tell her where you found it, and from whom. She lifts the chip with her bare hand, turns it once, and sets it down again with the sigil facing up between you.`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"Whose sigil is this?"`,
        children: [
          {
            kind: 'speech',
            character: tanBingyuName,
            text: `"It is the sigil of the sect's first seat. The Jade Serpent had its original home far out in the deep forest, a place called the Lumen Hollow. A very long time ago, there was a calamity. A chasm opened and unleashed unprecidented levels of Bloom right into its heart. After that, the sect abandoned the old seat and moved back west to where it is now. This must have been recovered from those old ruins, but surely no one is mad enough to venture that deep."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"Someone clearly has. Yan Mu was carrying this."`,
        children: [
          {
            kind: 'speech',
            character: tanBingyuName,
            pose: 'stern',
            text: `"The question is, why? There should be nothing left out there but bloom and beasts."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"How do I get there?"`,
        children: [
          {
            kind: 'speech',
            character: tanBingyuName,
            text: `"Just follow the corruption. Deep into the woods to the east, where everything has been consumed by the jade. Eventually you will come across the chasm, the Breach. The old seat sits on the far edge of that pit. Walk light, carry flares, and be wary. It is deadly, that deep into the trees."`,
          },
          {
            kind: 'speech',
            character: tanBingyuName,
            pose: 'stern',
            text: `"I would not recommend it. But, if you are going, I wish you luck."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'flag',
    flag: theOldWayChipIdentified,
    value: '1',
    global: true,
  },
];

const bingyuChipIdentificationEvent: GameEvent = {
  location: jadeSerpentSectName,
  steps: [
    {
      kind: 'text',
      text: `The sect courtyard has gone back to its usual working rhythm. Outer disciples move between the gate and the training yards. A clerk has set up at a small table beside the platform, taking entries from latecomers who still want to sign for the contract. Life almost as usual.`,
    },
    {
      kind: 'text',
      text: `After some searching, you find the inner disciple who briefed you at the foot of the platform. He looks up at your approach, and nods in greeting.`,
    },
    {
      kind: 'speech',
      character: jadeSerpentInnerDiscipleName,
      text: `"Ah, hunter. Have something to show me?"`,
    },
    {
      kind: 'text',
      text: `You open your hand and set the chip on the platform stone between you. He picks the chip up, turns it over in his palm, holds it up to the light, runs his thumb along the carved sigil, and his mouth tightens.`,
    },
    {
      kind: 'speech',
      character: jadeSerpentInnerDiscipleName,
      pose: 'shrugging',
      text: `"How interesting. It looks like the sects sigil, but different? And these stones, this is expensive to make, we don't do tokens like this for general use." He shrugs. "I have no idea what this is, but I know someone who might. Tan Bingyu. She runs the Cleansing Chamber, and the chamber requires her to keep the sect's Bloom archives in order. That means she has read further back into the old records than anyone alive in this sect. If anyone here can name this token, she will. Go see her."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `He folds the chip back into your palm and turns away to fetch another scroll. You close the chip in your hand and cross the courtyard toward the eastern wing.`,
    },
    {
      kind: 'text',
      text: `Past the great hall the path narrows between two ranks of dark-tile barracks. At the back of the wing a doorway opens onto a flight of stone steps cut into the rock, a small iron lantern burning over the lintel.`,
    },
    ...bingyuChamberArrivalSteps,
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${tanBingyuMet} == 0`,
          children: [
            ...bingyuIntroSpeechSteps,
            {
              kind: 'speech',
              character: tanBingyuName,
              text: `She picks the stylus back up. "Now. State your business."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: tanBingyuName,
              text: `She sets the stylus down across the whetstone when she sees you. "If you have come down for another draw, the terms I gave you the first time still hold. If you are here for something else, tell me what."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `You set the chip on the rim of the basin between you, sigil-side up.`,
    },
    ...bingyuChipIdentificationSteps,
  ],
};

const lumenHollowGateEvent: GameEvent = {
  location: lumenHollow.name,
  steps: [
    {
      kind: 'text',
      text: `You step out of the trees into a wide flagged courtyard. Jade has pushed up between the stones in fist-sized clumps, the same veined stuff you saw breaking out of the dead disciples at the watchtower, and the air over the flags carries the sour weight of Bloom you have been walking through all morning. The buildings around the edge lean inward, roof tiles long fallen through, jade growing up through the rafters where the timbers have given out.`,
    },
    {
      kind: 'setCharacter',
      character: tianglongElderName,
    },
    {
      kind: 'text',
      text: `An old woman sits on the lower step of the central building with a shallow stone tray balanced across her knees. A handful of beast cores rest on the tray, dark and knuckle-sized, arranged in clusters with gaps between them. She lifts each in turn with the back of her hand, holds it close to her ear, mutters into it, and sets it back down at a new spot on the tray.`,
    },
    { kind: 'pose', character: tianglongElderName, pose: 'stern' },
    {
      kind: 'text',
      text: `Your boot scrapes on a loose stone and her hands stop. She looks up from the tray, finds your face, looks past you at the way you came in, comes back to you, and her eyes narrow.`,
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      text: `"Oh." She lays the core she was holding back on the tray, slow and careful, with both hands. "Oh, no. No, no, no. Where did you...? Hm." She squints at you and her tongue moves once across her lower lip. "A young one. You are a young one. All that climb still left in you, I can see it on the shoulders. Young ones come from the west and they go back to the west, that is how it works. Go back the way you came. Off you go."`,
    },
    {
      kind: 'text',
      text: `You open your hand and let the chip rest on your palm where she can see it. Her gaze tracks to it, slides off, settles on the tray on her knees.`,
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      pose: 'examining',
      text: `"A chip." She lifts the next core off the tray and holds it close to her ear again. "Off you go. The tray is what I am thinking about today."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I am not leaving until we have spoken."`,
          children: [
            {
              kind: 'text',
              text: `You hold your ground on the flagstones. She works through three more cores, lifting and listening, before her hands stop again and her eyes come back up to you.`,
            },
            {
              kind: 'speech',
              character: tianglongElderName,
              pose: 'examining',
              text: `"Hm. Standing there still. They never just go, the young ones. They never. Hm." She squints at you, then at the cores, then at you again. "Fine. Fine, fine. You want my words, you pay the price for them. The Bloom. Five pieces of it on the stones in front of me. Or off you go and stop standing on my courtyard."`,
            },
          ],
        },
        {
          text: `Turn back.`,
          children: [
            {
              kind: 'text',
              text: `You back away across the flagstones and step into the trees. As the courtyard slides out of sight her muttering rises again behind you, the next core already lifted to her ear.`,
            },
            {
              kind: 'exit',
              preventQuestStepCompletion: true,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Set five Life Flourishing realm Bloom-corrupted items on the stones in front of her.`,
          condition: {
            kind: 'item',
            item: bloomBribePrimary,
            alternates: bloomBribeAlternates,
            amount: tianglongBribeAmount,
            displayName: 'Life Flourishing realm Bloom-corrupted items',
          },
          children: [
            {
              kind: 'removeItem',
              item: bloomBribePrimary,
              alternates: bloomBribeAlternates,
              amount: `${tianglongBribeAmount}`,
            },
            {
              kind: 'text',
              text: `You unwrap five pieces from your bag and stack them on the flagstones in front of her. By the time the top piece is in place she has tipped the tray off her knees and come off the step, both hands closed over the pile, and her cores roll away across the flagstones behind her.`,
            },
            {
              kind: 'speech',
              character: tianglongElderName,
              text: `"Oh. Oh, that is. Yes. Yes, yes, yes." She gathers the five into the fold of her sleeve, slow, one at a time, pressing her palm flat against the inside of her wrist between each one. Her breath has gone slower and deeper. "Come on, then. Come on. Out of the courtyard. Inside. You can sit a while. Mind the loose stones, mind your... Hm. Come on."`,
            },
            {
              kind: 'speech',
              character: tianglongElderName,
              pose: 'offering',
              text: `"Oh, payment deserves payment." She says, shuffling over to you and pressing something into your hand. Three more of the ancient sect tokens, glimmering in the light. "Don't spend it all at once!" She cackles, then turns and walks into the ruin, waving at you to follow.`,
            },
          ],
        },
        {
          text: `Walk out without paying.`,
          children: [
            {
              kind: 'text',
              text: `You turn and walk back across the flagstones. The muttering picks up again behind you before you reach the trees.`,
            },
            {
              kind: 'exit',
              preventQuestStepCompletion: true,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `You follow her under the inner arch and into a long hall beyond. Jade has worked its way into the floor stones and the lower courses of the walls, and the air carries the same sour weight as the courtyard. Three other figures sit along the walls. Two work beast cores in their hands. The third watches a section of jade growing out of the floor and follows it with their eyes.`,
    },
    { kind: 'pose', character: tianglongElderName, pose: 'examining' },
    {
      kind: 'text',
      text: `She lowers herself onto a low cushion at the far end of the hall and points you onto a mat across from her. She holds out one hand toward the wall and the third figure stands, fetches a stone tray of cores from a shelf, sets it on her knees, and goes back to the wall.`,
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      text: `"Hm. Hm. Talk, then. You wanted my words. I forget the rest already. Talk."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"You gave me some tokens, the same I found related to a man practising demonic arts. What do you know of him?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      pose: 'stern',
      text: `"Demonic arts? No no. Wrong. Not us. Not me." She closes her eyes for a moment. "But I remember. The Bloom-soaked one. He came to us with his cultivation half-eaten by the saturation and asked to be taught. We taught him, the same as all. So... he turned to the old way..." She trails off, her eyes going distant.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What is your practice, then? What did you teach him?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      text: `"Our path. The path of restoration. Of repairing what was broken and restoring what was lost. The path of the First, before the fall." She cackles softly. "Beast cores. Naturalised lineages, the matching substrate only. How to read, how to take, and how to internalise."`,
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      pose: 'stern',
      text: `Suddenly she stops, and her eyes flash. "But never to hurt another! That is the old way, the way of the First Disciple in defiance of the First Ascender. Not our way. If the bloom-soaked one has turned, it is in defiance not in teaching."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Can you teach me?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      text: `She cocks her head for a moment, then nods. "Payment deserves payment." She says before drawing the first core off the tray toward herself with the back of her hand.`,
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      pose: 'examining',
      text: `"Marsh tianshen. This last spring. Lineage traced, once spirit, now naturalised. Nine generations tracked, the maker's pattern emerged. Substrate compatible. This one we take."`,
    },
    {
      kind: 'text',
      text: `She lifts the core and presses it against her sternum. The light under her skin goes a shade brighter for a heartbeat, then settles. The jade trace along the inside of her wrist recedes by the width of a thumb. She sets the spent husk back on the tray before reaching for another.`,
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      pose: 'stern',
      text: `"Wild jadestalker. Fresh lineage. A Tianglong of my grandmother's generation took one. We put him down on the third day, when the substrate finished tearing through his channels. Nothing of the maker in it, so the man was a fool to even try."`,
    },
    {
      kind: 'text',
      text: `She slides the second core aside and draws the third toward her, the skin of her palm clear of the surface.`,
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      pose: 'examining',
      text: `"Ancient palewalker. The remains of what was once primordial. Pure maker, just like you and I. Rare though. Few left of the primordials, this long past the cataclysm."`,
    },
    {
      kind: 'text',
      text: `She gestures and the figure along the wall comes back for the tray, gathers it, and returns to the wall.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I don't understand. What does all that mean?"`,
          children: [
            {
              kind: 'speech',
              character: tianglongElderName,
              pose: 'laughing',
              text: `She cackles. "What does anything mean? It is a farce, all of it. A shadow on the wall, a candle sputtering in the night. No, there is no meaning. The maker is gone, and soon so will we be."`,
            },
          ],
        },
        {
          text: `"Can I practise this discipline?"`,
          children: [
            {
              kind: 'speech',
              character: tianglongElderName,
              pose: 'stern',
              text: `"You? No." She jabs a finger at you. "Too late, foot too far in the path of transference. And no desperation. No, the bloom-soaked one had the drive to rip it all out and start anew. You do not."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      pose: 'stern',
      text: `"No matter. The way has a cost that any who would walk it must pay. The gates of the ninth are shut to us all. No, all that is left is to wait the end. We told the bloom-soaked one that, and he accepted the price. Better to face the end with head held high at the peak than to crawl back as a shadow." Then she frowns. "But turning to the old way? No no. Bad taste, after all I did for him. Disgraceful."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Where do I find him?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      text: `"The art, it requires ritual. Formations, carefully inscribed and maintained. The cost, it is significant. If he had a workshop he will return. And the bloom! Yes, his obsession. A place it was strong, close to his home. Back at the edges, where the qi is weak. A cowards place. Yes."`,
    },
    {
      kind: 'speech',
      character: tianglongElderName,
      pose: 'stern',
      text: `"Now go. Get out. Payment is paid. I have work to do."`,
    },
    {
      kind: 'flag',
      flag: theOldWayElderAudienceComplete,
      value: '1',
      global: true,
    },
  ],
};

const yanMuAmbushEvent: GameEvent = {
  location: bloomInfestedQuarryName,
  steps: [
    {
      kind: 'text',
      text: `You round a buttress of jade-glassed stone and the sound of a wet brush stroke comes from the alcove beyond it. An anchor circle has been inscribed on the floor of the alcove in fresh black ink across the jade, the same hooked glyphs you found in the watchtower laid out across a wider circle.`,
    },
    {
      kind: 'text',
      text: `An outer disciple of the sect, a woman in dark green, lies bound at the wrists and ankles at the centre of the circle. Her mouth has been wrapped with a strip of grey cloth and her eyes are open, fixed on the rock above her, glassy. The robe at her chest has been folded back, the channels at her sternum exposed. Yan Mu stands at her head with his back to you, one bare hand resting on her sternum, the other lifted with a brush of red ink halfway through a stroke above her brow.`,
    },
    {
      kind: 'text',
      text: `The bound disciple's eyes track your way and lock on you. The cloth across her mouth pulls taut where she tries to make a sound through it, but to no avail. Yan Mu pauses, sighs, and puts down his brush.`,
    },
    {
      kind: 'speech',
      character: yanMuName,
      pose: 'stern',
      text: `"You have the worst timing of any contractor in the eastern forest." His voice is even, his face gaunt and gray. The bound disciple tries to make a sound again, but a quick strike from Yan Mu silences her.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"It's over, Yan Mu. No running this time."`,
          children: [
            {
              kind: 'speech',
              character: yanMuName,
              text: `"Yes, it is over. For you at least. For me, it is just beginning."`,
            },
          ],
        },
        {
          text: `"Why. Why turn to demonic arts?"`,
          children: [
            {
              kind: 'speech',
              character: yanMuName,
              text: `"You want to know? Then sure, I'll indulge you." He turns to face you fully. "The sect is rotten, you know. They send us disciples into the depth of that damned mine over and over. Part of our training, they say. But you know what it does to us? Corruption, infection, and death. Even the sect leader is bloom-saturated to such a degree she can barely uphold her duties."`,
            },
            {
              kind: 'speech',
              character: yanMuName,
              pose: 'pointing',
              text: `"Me, I was a prodigy. Standing far above the feeble masses. But the bloom does not care. One mistake, one misstep was all it took. I fell deep into the bloom, and when I emerged I was..." He gestures vaguely. "Broken. My path to advancement cut off."`,
            },
            {
              kind: 'speech',
              character: yanMuName,
              text: `"So I searched. I journeyed. I even snuck back to the ruins of old, to find a sign of anything that would let me cleanse the bloom for real. That was when I found the Tianglong. Elder Lu showed me a different path. A stronger path. Something to break free of the bloom. But they were cowards, restricting themselves to only the beasts they can pick out as compatible. Cowards. There is only one valid soul that should be merged with."`,
            },
            {
              kind: 'speech',
              character: yanMuName,
              pose: 'pointing',
              text: `He gestures at the bound disciple. "Other cultivators. Finally, a use for these... incompetent weaklings. Their lives, given to allow my ascension. A glorious fate."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"But the consequences..."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: yanMuName,
              pose: 'stern',
              text: `"What consequences? That I cannot ascend? Irrelevant! The First Disciple never bothered with such concerns, because he knows another path. One that I will take too. He too will become part of me, before the end. I, above all others, am the chosen one. The world cries out for <i>me</i>."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"You are mad."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: yanMuName,
              pose: 'stern',
              text: `"And you are irrelevant, and this conversation is over. Goodbye, contractor."`,
            },
          ],
        },
        {
          text: `"It's time for you to die."`,
          children: [
            {
              kind: 'speech',
              character: yanMuName,
              text: `"Come and try it."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'combat',
      enemies: [yanMuEnemy],
      victory: [
        {
          kind: 'text',
          text: `Yan Mu collapses at the edge of the inked circle and lies still on the jade, dead.`,
        },
        {
          kind: 'text',
          text: `You step over the body and kneel beside the disciple on the jade. The cord at her wrists comes apart in your hand, then the cord at her ankles, and you peel the strip of cloth from her mouth. A bruise from Yan Mu's strike is rising on her throat, and her breath comes shallow and rough.`,
        },
        {
          kind: 'text',
          text: `You ease her up off the inked circle and prop her against the jade wall of the alcove. She lets her head rest against the stone and closes her eyes. The pulse at her wrist is steady under your fingers.`,
        },
        {
          kind: 'text',
          text: `With the disciple settled you cross to the back wall of the alcove. Yan Mu's camp sits there. A bedroll, a cold cookfire, and a leather satchel propped against a stone. You drag the satchel into the open and tip its contents onto the jade.`,
        },
        {
          kind: 'money',
          amount: String(getNumericReward(2000, 'lifeFlourishing', 'Late')),
        },
        {
          kind: 'addMultipleItem',
          items: [
            {
              item: { name: condensedQiElixirMap.lifeFlourishing.name },
              amount: '1',
            },
            {
              item: { name: circulationPillMap.lifeFlourishing.name },
              amount: '3',
            },
            {
              item: { name: jadeBodyPillMap.lifeFlourishing.name },
              amount: '3',
            },
            {
              item: { name: bloodletConcoctionMap.lifeFlourishing.name },
              amount: '2',
            },
            {
              item: { name: spiritRendConcoctionMap.lifeFlourishing.name },
              amount: '2',
            },
          ],
        },
        {
          kind: 'speech',
          character: jadeSerpentOuterDiscipleName,
          text: `A cough comes from the disciple. Turning, you find her struggling to stand. "Can you walk me out of here?"`,
        },
        {
          kind: 'text',
          text: `You shoulder Yan Mu's body for the bounty, take the disciple's arm over your other shoulder, and walk both of them out of the quarry toward the sect.`,
        },
        {
          kind: 'flag',
          flag: theOldWayYanMuKilled,
          value: '1',
          global: true,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: `You drop to one knee and the alcove tilts around you. You drag yourself back out past the buttress while his next strike falls short behind you. The bound disciple's voice catches against the gag as the circle slides out of sight. You will have to recover and return.`,
        },
        {
          kind: 'exit',
          preventQuestStepCompletion: true,
        },
      ],
    },
  ],
};

export const theOldWayQuest: Quest = {
  name: theOldWayQuestName,
  description:
    'The Jade Serpent has cast out one of its own elders, Yan Mu, for the practice of demonic cultivation against the sect. The sect has placed a public bounty on his head, and you have signed for it.',
  category: 'main',
  steps: [
    {
      kind: 'event',
      event: patrolRoadBodyEvent,
      completionCondition: theOldWayPatrolBodyFound,
      hint: `Walk the ${patrolRoadName} and follow up on Yan Mu's last known sighting.`,
    },
    {
      kind: 'event',
      event: ritualGroundEvent,
      completionCondition: theOldWayRitualGroundCleared,
      hint: `Find the ruined watchtower and search it.`,
    },
    {
      kind: 'event',
      event: bingyuChipIdentificationEvent,
      completionCondition: theOldWayChipIdentified,
      hint: `Return to the ${jadeSerpentSectName} and find someone who can identify the chip.`,
    },
    {
      kind: 'event',
      event: lumenHollowGateEvent,
      completionCondition: theOldWayElderAudienceComplete,
      hint: `Find the Lumen Hollow to the east and hear out whoever holds it.`,
    },
    {
      kind: 'explorationEvent',
      event: yanMuAmbushEvent,
      locations: [bloomInfestedQuarryName],
      completionCondition: theOldWayYanMuKilled,
      hint: `Search the Bloom-touched regions of the forest for Yan Mu's workshop.`,
    },
    {
      kind: 'condition',
      completionCondition: '0',
      hint: `Return to the ${jadeSerpentSectName} and report Yan Mu's fate. (Not available in this game version.)`,
    },
  ],
  rewards: [],
};
