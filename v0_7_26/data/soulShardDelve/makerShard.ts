import { SoulShardDelveConfig } from '../../types/soulShardDelve';
import { GameEvent } from '../../types';
import { bossStage } from './roomDefs/stageHelpers';
import { tr } from '../../util/translation';

import { domainOfTheMaker } from '../locations/soulShard/domainOfTheMaker';
import { unmadeGnawling } from '../monsters/soulshard/maker/unmadeGnawling';
import { frayedScion } from '../monsters/soulshard/maker/frayedScion';
import { warpwombMatron } from '../monsters/soulshard/maker/warpwombMatron';
import { theFirstmade } from '../monsters/soulshard/maker/theFirstmade';
import { theMaker } from '../characters/theMaker';
import { firstDisciple } from '../characters/firstDisciple';
import { genericMan } from '../characters/genericMan';
import {
  genericFemaleCultivator,
  genericFemaleCultivator2,
} from '../characters/genericFemaleCultivator';
import { halfmade } from '../life/minorAspects/halfmade';
import { breathOfTheMade } from '../crafting/makerActions';
import { makersEffigy } from '../items/artefacts/makersEffigy';
import { myriadGenesis } from '../techniques/origin/myriadGenesis';
import {
  crossroadsName,
  linCompoundStudyName,
  shenHendaCityTunnelsName,
  vaultOfInfiniteReflectionsName,
} from '../locations/locationNames';

export const makerShardKey = 'makerShard';
export const makerShardWitnessed = 'makerShardWitnessed';

// ─── Threshold Event 1: The World's Shield ─────────────────────────────────
// The Maker turning back a beast wave alone, seen from inside the doomed line
// of defenders. The only window onto what an upper realm cultivator can
// actually do, and onto the grim arithmetic of a dying world held together by
// a handful of people strong enough to do this, walking valley to valley while
// the waves never stop.
const thresholdEvent1: GameEvent = {
  location: crossroadsName,
  steps: [
    {
      kind: 'text',
      text: 'The green grass and wind of the domain fall away, and then you are standing on a timber rampart with your hands on the cold top of a low stone wall. A town spreads at your back, smoke rising from its cookfires, and a valley opens in front of you. The cultivators packed along the wall stand close on either side, their eyes fixed past you on the open fields, so you turn to look as well.',
    },
    {
      kind: 'text',
      text: 'A beast wave fills the far end of the valley from slope to slope. It is a single mass miles wide, beasts crushed shoulder to shoulder, the small ones trampled under the big ones, grinding the forest flat as it comes. You hear it before you smell it, a low steady roar, and then the smell arrives, wet fur and turned earth and rot.',
    },
    {
      kind: 'text',
      text: "A few hundred hold the wall. The man crushed against your shoulder grips his spear too high on the haft, his knuckles white, and through the stone you can feel him shaking. Further along the line a woman in a captain's sash hauls a panicking boy back into place by his collar and pins him there with a flat hand on his chest until he stops fighting her.",
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      nameOverride: tr('Captain', {}, 'characterName'),
      text: `"Hold the wall while the wall holds." She says it to the whole line in a flat, scraped-out voice. "When it breaks, you run for the boats and you do not look behind you. Nobody is coming for us. It is us and this wall. Pick up your blades."`,
    },
    {
      kind: 'text',
      text: 'A man walks out from the town gate below and onto the open ground between the wall and the wave. He is alone, his hands loose at his sides, his pace slow and even. The talk along the wall dies, and the captain stops mid-stride to stare down at the lone figure. The whole wall turns from the wave to watch him.',
    },
    {
      kind: 'text',
      text: 'He stops a hundred paces out, halfway to the front of the wave. The leading edge is close enough now that you can pick single heads out of it, jaws, the wet shine of eyes, the steam coming off so many bodies at once. He raises one hand toward it.',
    },
    { kind: 'pose', character: genericFemaleCultivator.name, pose: 'startled' },
    {
      kind: 'text',
      text: 'The air goes white. A pressure rolls down the valley and through the wall into your chest, hard enough that the man beside you drops his spear and grabs the stone with both hands. The front of the wave folds in on itself, the beasts behind driving into the ones ahead until the whole leading edge is one crushing knot of bodies. Then, out in the field, he closes his hand. Miles of the wave come apart at once, a sound so deep you feel it in your teeth, and a wind full of grit blows back over the wall and stings your eyes. When it clears, the valley floor lies open and steaming, strewn with the dead, and the back half of the wave is scattering into the hills.',
    },
    {
      kind: 'text',
      text: 'All along the wall the cultivators have gone to their knees, blades and spears dropped in the dirt. The man stands alone out in the cleared field with his back to all of them, looking at the steaming ground. The captain is the first to move. She climbs down the inner face of the wall, crosses the open ground at a run, and pulls up three paces short of him to bow until her hair brushes the dirt.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      nameOverride: tr('Captain', {}, 'characterName'),
      text: `"Honoured one." Her voice shakes. "We sent word a month ago. We had stopped believing anyone would come."`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      text: `"I came when the last one let me go." He turns from the field, and you see his face for the first time, ashen and worn through. "There was a wave on the eastern reach a tenday past. Another in the south before it. They do not stop coming, and there are few enough of us who can answer them." He looks past her at the kneeling wall. "Build this higher. Cut the boats a deeper channel. The next one may break here while I am three valleys away."`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'weary',
      nameOverride: tr('Captain', {}, 'characterName'),
      text: `She straightens, sweat and grit streaked down her face. "Will you stay? A few days, even. If another comes while the wall is broken open like this, we have nothing to hold it with."`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      pose: 'weary',
      text: `The man shakes his head. "There is smoke standing over two more valleys from here. You can see it from your own wall." He stares past her, out toward the open ground and the hills beyond it. "Bury your dead deep. The waves turn toward the smell of a shallow grave."`,
    },
    {
      kind: 'text',
      text: 'He walks out across the cleared valley, holding a straight line for the nearest column of smoke at the far edge of the land. Around you the cultivators climb back to their feet and take up their dropped weapons in silence. When the vision thins and folds away he is a dark speck at the foot of the far hills, walking on.',
    },
  ],
};

// ─── Threshold Event 2: The Culling ────────────────────────────────────────
// A young cultivator has reached Life Flourishing on a qither source he found
// himself. Entry to the sixth realm needs an exceptionally rare qither source,
// and every known source is counted and controlled by the noble houses, who
// decide who rises and come down hard on anyone who climbs on an uncounted one.
// An unsanctioned crossing is death: a Life Flourishing cultivator eventually
// shatters and seeds a shard, and a loose one has no house bound to end him
// first. Only the Maker can take a Life Flourishing soul down whole. The bitter
// fact: the Maker reached the same realm on a source three houses placed in his
// hands, while the boy found his own and dies for it.
const thresholdEvent2: GameEvent = {
  location: vaultOfInfiniteReflectionsName,
  steps: [
    {
      kind: 'text',
      text: 'The grass and the open sky of the domain fall away, the wind with them, and then you are standing inside a round stone chamber sealed on every side. A ring of pale formation-light is set into the floor, and a young man kneels at the centre of it with his wrists bound behind his back. The qi off him runs deep and slow and settled, banked like a furnace, pressing on the chamber from the inside. Half a dozen cultivators in heavy robes stand around the wall, well back from the ring, staring down at the bound man in their center.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'startled',
      nameOverride: tr('Elder', {}, 'characterName'),
      text: `A woman steps to the edge of the ring and folds her hands into her sleeves. "You reached the sixth realm three days ago." She keeps her eyes on the light at her feet. "On a qither source you did not have the right to use. You know what that makes you." She lifts her eyes to him. "You know the law."`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'startled',
      nameOverride: tr('Bound Cultivator', {}, 'characterName'),
      text: `The young man's head comes up. "I know the law." His voice is raw. "I broke it with my own two hands, and I would do it again." His eyes move around the ring and stop on a man standing apart, silent. They widen. "You. They let you climb. They sing about you." He pulls against the binding. "Then speak for me. One word from you and I live."`,
    },
    {
      kind: 'text',
      text: 'The man at the wall keeps still. The woman turns to him, and the others follow, until every face in the room is on him.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      nameOverride: tr('Elder', {}, 'characterName'),
      text: `"We cannot do this ourselves. He is the sixth realm now, and not one of us is. You can put him down where we cannot. There is no one else." She holds the man's gaze. "We are asking you."`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      text: `The man crosses the floor and steps over the ring of light. He crouches in front of the youth, bringing them level, and for a while he only looks at him. "How old are you?"`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      nameOverride: tr('Bound Cultivator', {}, 'characterName'),
      text: `"Twenty-three." The youth holds his gaze.`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      text: `The man is quiet a moment. "I reached it at fifty-one. It took struggle. Fight. A wealth to make even the Gian weep." He lifts a hand and rests it on the back of the youth's neck. "To reach it at your age, your foundation must be weak." He holds the youth's eyes. "You cut too many corners."`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'angry',
      nameOverride: tr('Bound Cultivator', {}, 'characterName'),
      text: `"Why does it matter!? I rose on my own! Not some pampered scion or bought heir!" Spittle flies from the youth's mouth. "How dare you insult my foundation when you climbed on a source five houses put in your hands! You are the one who cut corners! You are the one who should be dead!"`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      pose: 'angry',
      text: `"No. That is where you are wrong. Your path, your foundation, it does matter. As you are, you are a threat to everyone around you. A blind man with an axe, flailing in a crowd. I'm sorry, but your haste was foolish and you know it. The law is the law, and it exists to protect everyone."`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'startled',
      nameOverride: tr('Bound Cultivator', {}, 'characterName'),
      text: `"Now hold on. Please. I know what I did was wrong, but I can fix it. I can train, focus, improve myself. I can serve, I can be useful!"`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      pose: 'weary',
      text: `The man sighs and rubs his eyes. When he looks at the bound boy again, his eyes are steely and cold. "A foundation cannot be reforged. You should have listened." He stands up and looks down at the youth for a moment. "I am sorry."`,
    },
    {
      kind: 'text',
      text: 'Suddenly he swings an arm up, then down at the youths head. With it comes a blinding flash of power, qi pumping from hidden formations on the walls of the chamber in a wave that sends all in the room staggering back. Except the youth. For a moment you see him outlined as a silhouette of blackness against the light, and then it ends. All that is left is a smoking crater in the floor where he knelt.',
    },
    {
      kind: 'speech',
      character: theMaker.name,
      pose: 'weary',
      text: `The man closes his eyes a moment, and whispers a short prayer. "Damn it all. How many more times must I do this." Turning, he jabs a finger at the cultivators lining the room. "You. This is <i>YOUR</i> responsibility to prevent. You should have caught this. Life Flourishing at twenty-three is a disgrace. Why was he not caught and forced to slow down? To be educated?"`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'smug',
      nameOverride: tr('Elder', {}, 'characterName'),
      text: `"He was common. He was beneath-"`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      pose: 'angry',
      text: `"I do not care if he was a beggar or a noble. You. Handle. Them. The. Same." He spits out, each word punctured by another finger jab. "Or I will come for you next, am I understood?"`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      nameOverride: tr('Elder', {}, 'characterName'),
      text: `"Yes, honoured one! We will-"`,
    },
    {
      kind: 'text',
      text: 'The words swim and fade as the vision thins and folds away.',
    },
  ],
};

// ─── Threshold Event 3: The Grieving Petitioner ────────────────────────────
// Word has spread that the Maker can make life. A mother begs him to remake her
// dead daughter. A living made-creature sits at his knee, proof of true life
// and the seed of every ratascar to come. He can grow a being in her image, but
// it would be its own soul, not the lost child. Reveals what true life is, its
// hard limit, and his refusal to make a soul to be a lie.
const thresholdEvent3: GameEvent = {
  location: linCompoundStudyName,
  steps: [
    {
      kind: 'text',
      text: 'The grass and the wind of the domain fall away, replaced by lamp oil and wet wood, and then you are standing in the corner of a plain room. A single lamp burns low on the floor, rain runs steady on the roof close overhead, and a man sits cross-legged on a mat at the centre. A small grey animal lies curled in his lap, shaped like a hare, its hide soft and unfinished along the edges, its sides rising and falling slowly. Across from the man a woman kneels with a bundle of cloth held to her chest. Her hands are rough, her dress is plain, and the hem of it is heavy with road mud.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      pose: 'worried',
      nameOverride: tr('Grieving Woman', {}, 'characterName'),
      text: `The woman's eyes keep going to the animal beside him. It blinks back at her, watching the lamp flame. "So it is true. You make living things out of nothing." Her arms close tighter on the bundle. "My daughter is in here. Her comb, her shoes, a lock of her hair. Everything light enough to carry. I have spirit stones, I have the deed to my house, I have a cart of everything else I own standing in the rain outside. Make her again. I have walked four months to ask you to make her again."`,
    },
    {
      kind: 'text',
      text: 'The man looks at the bundle a long while. The animal settles its chin across his knee. When he speaks his voice is low.',
    },
    {
      kind: 'speech',
      character: theMaker.name,
      text: `"I can make a living thing in her shape." He says it slowly. "Her face exactly. Her voice, the colour of her eyes, the way her hair sat, every part of her the cloth in your arms still holds. She would breathe the way this one breathes." He rests a hand on the animal. "But she would not open her eyes as herself. A new soul in the body you remember. She would not know your face, or the songs your daughter sang, or the name your daughter answered to, until you taught her each of them. And then she would be a girl who had learned them. A stranger in your daughter's face, looked at and wept over every day of a life that was only ever her own."`,
    },
    {
      kind: 'text',
      text: 'The woman looks down at the bundle, her shoulders folding in over it. The rain fills the room. When she speaks again her voice has dropped to a whisper.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      pose: 'angry',
      nameOverride: tr('Grieving Woman', {}, 'characterName'),
      text: `"I do not care that she would not know me. I will teach her the songs. I will teach her the name, and the face will be hers, truly hers." She leans down over the bundle. "Give me the face. Let me keep the face. It is more than I have now. It is more than this cloth."`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      pose: 'weary',
      text: `The man shakes his head. "Then I would be making a child to spend her whole life as a debt to a dead girl. Loved for a face that was never her own doing. Measured every morning against someone she could never be and was never asked to be." He lays both hands flat on his knees. "Everything I make, I make to belong to itself and to no one else. That is the point of it." He holds her eyes. "I will not shape a child to be a grave for you to keep warm."`,
    },
    {
      kind: 'text',
      text: 'The woman holds his eyes a moment longer. Then she gathers the bundle back against her chest, rises to her feet, and steps out through the door into the rain. You hear her footfalls cross the porch and fade, and the cart creaks once as she climbs up onto it and is gone.',
    },
    {
      kind: 'text',
      text: 'The man sits a while with the lamp and the rain and the small grey animal against his knee. Then he turns one hand palm up over the floor. Above it the air begins to thicken and draw together, pale and slow, gathering into a shape no bigger than his fist. It shivers, takes on the same soft grey as the one already at his side, and opens two small eyes. It looks at the lamp, then at the man. The man watches it find its feet, and the vision holds on the two small shapes and folds away.',
    },
  ],
};

// ─── Threshold Event 4: The Rite ───────────────────────────────────────────
// The death. Ru Gong's first disciple, who took the soul-eating path his master
// forbade, kills the Maker with the rite for the plainest reason: an eighth-realm
// near-ascender is the largest soul he has found. The life the Maker made is
// incidental, used only in the aftermath. The dying Maker's eyes find the player.
// His made creatures, orphaned, dwindle into the ratascars, and one holds on,
// grows old, and becomes the First Elder, believing his master died at a failed
// breakthrough. The player learns the truth. Sets the witnessed flag.
const thresholdEvent4: GameEvent = {
  location: shenHendaCityTunnelsName,
  steps: [
    {
      kind: 'text',
      text: 'The grass and the wind of the domain fall away, replaced by cold stone and a sour reek under the night air, and then you are standing against the wall of a high stone room, open to the night down one whole side. A single lamp burns on the floor. A man sits at the centre in deep cultivation, his qi banked low and his face slack, a small grey creature asleep against his knee. A second man stands back in the dark of the doorway, watching the seated man the way a wolf watches a downed deer.',
    },
    { kind: 'setMultiCharacter', left: [firstDisciple.name], right: [theMaker.name] },
    {
      kind: 'speech',
      character: firstDisciple.name,
      nameOverride: tr('????'),
      text: `The figure comes into the lamplight without a sound. His robes are good but hang loose off a wasted frame, his eyes sunk so deep the lamplight dies in them. He stops over the seated man and draws a long, slow breath in through his nose, the way a man breathes in over a laid table. "Stay down," he says, almost kind. "It goes easier asleep."`,
    },
    {
      kind: 'text',
      text: "The seated man's eyes open and he is on his feet between one breath and the next, his qi flaring up bright enough to throw every shadow in the room hard against the walls. The gaunt man holds still under it and smiles, as though the light only tickles.",
    },
    {
      kind: 'speech',
      character: theMaker.name,
      text: `"You." He says, squinting at the figure in front of him. "I've heard of you."`,
    },
    {
      kind: 'speech',
      character: firstDisciple.name,
      pose: 'stern',
      nameOverride: tr('????'),
      text: `The figure frowns. "I would prefer not to have a reputation."`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      text: `"The First Disciple of the First Progenitor. That's you, isn't it?"`,
    },
    {
      kind: 'speech',
      character: firstDisciple.name,
      pose: 'smiling',
      text: `"That is a name I have sometimes been known by, yes."`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      text: `"Why are you here?"`,
    },
    {
      kind: 'speech',
      character: firstDisciple.name,
      pose: 'smiling',
      text: `The figure smiles. "If you know me, you know why. You must have anticipated my coming, sat so carefree in the eighth realm for so long."`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      pose: 'angry',
      text: `"I will not let you take my soul for your demonic rites." The man spits, settling lower into a fighting stance. "You and the demonic sects you founded are a plague on the world, and I will not let you use my soul to feed them."`,
    },
    {
      kind: 'speech',
      character: firstDisciple.name,
      pose: 'smiling',
      text: `"Oh, no no." The figure shakes his head, the smile never leaving his face. "You won't be feeding <i>them</i>. Never that."`,
    },
    {
      kind: 'speech',
      character: theMaker.name,
      text: `"Then what?"`,
    },
    {
      kind: 'speech',
      character: firstDisciple.name,
      pose: 'stern',
      text: `"You'll be feeding <i>me</i>."`,
    },
    {
      kind: 'text',
      text: 'A flash of blinding light explodes from the Maker, surging towards the figure in a torrent of destruction.<br/><br/>And breaks.<br/><br/>Batted away like it was no more than a candle flame.',
    },
    {
      kind: 'speech',
      character: theMaker.name,
      text: `"You... How strong are you?" The man says, eyes wide. "The ninth?"`,
    },
    {
      kind: 'speech',
      character: firstDisciple.name,
      pose: 'stern',
      text: `"You do not need to know." He says, and with a flash he is on the Maker, crimson energy writhing around him as he tears the man's head from his body. Raising a hand, more qi bursts out and etches a formation into the floor around the Maker's body.`,
    },
    {
      kind: 'text',
      text: 'As you watch, qi floods out of the man and his head reforms, qi repairing him almost as quickly as he was decapitated. But it is too late. The formation flashes into blazing life and the Maker screams.',
    },
    {
      kind: 'speech',
      character: theMaker.name,
      pose: 'shouting',
      text: `"Nooo! I would rather shatter than let you have my soul!" He screams, his body blazing brighter and brighter.`,
    },
    {
      kind: 'speech',
      character: firstDisciple.name,
      pose: 'angry',
      text: `"You damned-"`,
    },
    {
      kind: 'flag',
      flag: makerShardWitnessed,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: "Then, with an explosion of light you see an instant of the Maker's soul shattering into a thousand pieces, and then the vision abruptly ends.",
    },
  ],
};

export const makerShardConfig: SoulShardDelveConfig = {
  key: makerShardKey,
  location: domainOfTheMaker.name,
  thresholdEvents: [thresholdEvent1, thresholdEvent2, thresholdEvent3, thresholdEvent4],
  rechargeMonths: 6,
  monsters: {
    mob: [unmadeGnawling, frayedScion],
    elite: [warpwombMatron],
    boss: [theFirstmade],
  },
  boss: {
    name: 'Firstmade',
    displayName: tr('The Firstmade', {}, 'delveRoom'),
    description: 'Defeat the original consciousness bound within this shard.',
    stages: [bossStage()],
  },
  intensityRewards: [
    {
      intensity: 40,
      minorAspectId: halfmade.id,
    },
    {
      intensity: 80,
      unlockCraftingTechnique: breathOfTheMade.name,
    },
    {
      intensity: 120,
      reward: {
        name: makersEffigy.name,
      },
    },
    {
      intensity: 160,
      unlockTechnique: myriadGenesis.name,
    },
  ],
};
