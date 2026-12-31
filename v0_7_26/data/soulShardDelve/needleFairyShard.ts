import { SoulShardDelveConfig } from '../../types/soulShardDelve';
import { GameEvent } from '../../types';
import { threadboundPuppet } from '../monsters/soulshard/threadboundPuppet';
import { patchworkSentinel } from '../monsters/soulshard/patchworkSentinel';
import { heartFiberConstruct } from '../monsters/soulshard/heartFiberConstruct';
import { theUnfinished } from '../monsters/soulshard/theUnfinished';
import { bossStage } from './roomDefs/stageHelpers';
import { tr } from '../../util/translation';

import { thug } from '../characters/thug';

import { needleFairy, youngNeedleFairy } from '../characters/needleFairy';
import { innerMaleSectDiscipleActor } from '../sect/sectEventDiscipleActors';
import { forgelordYoung } from '../characters/forgelord';
import { domainOfThread } from '../locations/soulShard/domainOfThread';

import { cascadingFusion } from '../crafting/cascadingFusion';
import { interlacingStabilize } from '../crafting/interlacingStabilize';
import { celestialInfusionReagentVIRecipe } from '../items/recipes/reagents/celestialInfusionReagentRecipe';
import {
  secondMountainName,
  shenHendaCityStreetName,
  shouPlainsName,
  xiDianOutpostName,
} from '../locations/locationNames';
import { stitchwork } from '../life/minorAspects/stitchwork';

export const finalMasterpieceUncovered = 'finalMasterpieceUncovered';

// Showing how powerful even a QC cultivator can be. Establish the world isn't nice, that there are
// child labourers and that even THOSE can awaken qi.
const thresholdEvent1: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: 'Suddenly the world shifts around you. The twisted threads and glowing formations of the domain are gone. The pleasant cedar and oil aromas are also gone, replaced by the acrid stench of sweat and dye. You find yourself in a large workshop, the walls lined with thread racks and the floor covered in stone tiles worn smooth by generations of footsteps. The light is dim, coming from oil lamps hung at intervals along the ceiling.',
    },
    {
      kind: 'text',
      text: 'Rows and rows of benches stretch out in front of you, each one stacked with fabrics and each one occupied by a small figure. Children, hunched over, dirty, and frantically weaving away at cloth. Between the benches stride adults in long robes, their faces obscured by hoods and carrying short truncheons.',
    },
    {
      kind: 'text',
      text: 'It is a small girl to your side that draws your attention. Beautiful, even under the grime and stains on her face. There is something <i>more</i> overlaid on her, a secondary figure of a grown voluptuous woman that shimmers in and out of focus around her small frame. Needle Fairy.',
    },
    {
      kind: 'text',
      text: 'Under her hands, a robe is taking shape. The indigo is the layered kind, two dyes built one over the other, and it shifts from blue to near-black depending on how the cloth folds. The silver thread along the collar catches the lamp like wire. The children on either side of her have quietly stopped their own work to watch.',
    },
    {
      kind: 'text',
      text: 'The overseer reaches her bench, before leaning over her a moment. Then with a swift motion, he snatches the robe off the bench and holds it up.',
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'shouting',
      hideRealm: true,
      text: `"H-hey! Give that back!" The girl shouts, her voice distorting and overlapping with that of a grown woman. "It\'s mine!"`,
    },
    {
      kind: 'text',
      text: 'The overseer turns around. He comes back to her bench and plants his hand flat on the cloth in front of her.',
    },
    {
      kind: 'speech',
      character: thug.name,
      pose: 'stern',
      text: `"You made it on our time, with our thread." He turns back to the row. "Now get back to work, your quota aint filled."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'angry',
      hideRealm: true,
      text: 'The girl gets to her feet, hands balling into fists at her side. She stomps, and the sound echoes around the room, far louder than her small stature would imply. "Give it back." She growls.',
    },
    {
      kind: 'speech',
      character: thug.name,
      pose: 'angry',
      text: `"Sit back down, scum." The overseer snarls, grabbing the truncheon from his belt.`,
    },
    {
      kind: 'text',
      text: 'Before he can raise it, she is on him. An explosion of fury and qi. Together they slam into a table, sending cloth and tools flying, all stained with blood.',
    },
    {
      kind: 'speech',
      character: thug.name,
      pose: 'shouting',
      text: `"You bitch! Get off me!" He roars, desperately trying to dislodge the girl and her needle. "Grab her!"`,
    },
    {
      kind: 'text',
      text: "Two more come from the far end of the row. In a flash she is off the fallen man and drives a needle into the second one's elbow, driving it in so deep it folds the arm and sends him roaring to the ground. But the third is too much. Before she can strike again he has her from behind, holding her fast.",
    },
    {
      kind: 'speech',
      character: thug.name,
      pose: 'shouting',
      text: `"Enough out of you! You'll pay for that, stupid girl!" He shouts, shaking her like a rag doll.`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'angry',
      hideRealm: true,
      text: `"Thieves! Parasites!" She screeches, fitful bursts of qi flashing off her in little waves of light. "I\'m gonna- I\'m gonna-!"`,
    },
    {
      kind: 'text',
      text: '<i>Boom</i>. The door bursts from its hinges and crashes to the ground, revealing a young man clad in long ornate robes.',
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      text: `"I felt qi from the street." He steps inside and takes in the overturned benches, the overseers, the child pinned between them. "So what is going on here?"`,
    },
    {
      kind: 'speech',
      character: thug.name,
      pose: 'shouting',
      text: `"Get out of here, this is none of your-"`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'shouting',
      hideRealm: true,
      text: `"Help me!" She shouts, cutting over the overseer's protests. "Please, help me!"`,
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      pose: 'smiling',
      text: `"Well, I can't just ignore that, can I?" The cultivator smiles widely, stepping forward. "Best unhand the girl, friend. I don't take kindly to people hurting children."`,
    },
    {
      kind: 'speech',
      character: thug.name,
      pose: 'angry',
      text: `"Stupid fool!" The downed overseer snarls, struggling to his feet and hefting his truncheon. "I\'ll teach you to interfere in our-"`,
    },
    {
      kind: 'text',
      text: `The newcomer's arm flickers, golden energy pulsing bright in the dim room. One moment there was a man with a truncheon. The next there was a splatter of blood on the wall. The other children erupt into screams, scattering in all directions for a moment.`,
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      pose: 'shouting',
      text: `"ENOUGH!" A roar silences the room once more. "Now, those who wish to leave, may leave. You, girl, stay. For you, I have a better offer."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'worried',
      hideRealm: true,
      text: `"W-what is it?" She says, body rigid and her eyes wide.`,
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      pose: 'smiling',
      text: `The newcomer squats down beside her and smiles. "Have you ever heard of the Nine Mountains?"`,
    },
    {
      kind: 'text',
      text: 'Then, as quickly as it arrived, the vision is gone.',
    },
  ],
};

// ─── Threshold Event 2: The Hunt ───────────────────────────────────────────
// Two young disciples take the same beast hunt mission independently and run into each other in the field.
// Both weapon cultivators — cloth artefacts vs metal automatons, different mediums, same art.
// Full of banter and dialogue. The rivalry has a charge to it but this scene is ONLY rivalry.
// World: sect life, what disciples actually do, how cultivation techniques shape personality.
const thresholdEvent2: GameEvent = {
  location: shouPlainsName,
  steps: [
    {
      kind: 'text',
      text: 'The domain falls away. You stumble and fall, your hands landing on soft grass. Pushing yourself back to your feet you find yourself on a forested hillside, the canopy close overhead, light coming through in pale columns. The air carries pine resin and something heavier beneath it, blood, fur, and the stench of beasts.',
    },
    {
      kind: 'text',
      text: 'A young woman moves through the trees to your left. Small, dark-haired, but shrouded in the ghostly figure of a grown woman, appearing and dissolving in the leaf-light. Needle Fairy. Her outer disciple sash is new, the edges still sharp. She holds a mission scroll in one hand, creased as if she just pulled it from the mission board.',
    },
    {
      kind: 'text',
      text: 'Three cloth figures advance ahead of her through the undergrowth, stepping silent over root humps and fallen bark. They are rough work, nothing like the constructs that haunt Second Mountain. Stitched shapes with visible seams, barely animated by the weapon qi constantly streaming from her hands into them.',
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      pose: 'stern',
      text: 'A sudden metal-clank echoes from the gully downslope. She looks at the mission scroll, then crumples it in her fist. "Dammit." She says, her jaw clenching. "Not again."',
    },
    {
      kind: 'text',
      text: 'A young man climbs out of the gully and up the far bank, three metal automatons clanking behind him. Each one is knee-high, jointed at the hip and shoulder with heavy-gauge wire, qi-channels hammered into the plating in blunt lines and connected to him by a constant stream of shimmering weapon-qi. He spots her at the same moment she spots him. He is holding an identical mission scroll.',
    },
    { kind: 'setMultiCharacter', left: [forgelordYoung.name], right: [youngNeedleFairy.name] },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: '"You took the same job." He holds up the scroll.',
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      text: `"I took it yesterday morning. What\'s your excuse?"`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: `"I took it two days ago. I had a delay." He looks at her constructs. "You\'re going to spook it with those bunched like that."`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      pose: 'stern',
      text: `"They\'re not bunched. That\'s a flush pattern." She nods at his automatons. "You\'re going to spook it with those because they\'re loud. Did you oil the joints at all?"`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: `"The joints are supposed to sound like that. It intimidates prey." He pauses. "Some prey."`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      pose: 'smug',
      text: `"Stupid prey that can\'t-"`,
    },
    {
      kind: 'text',
      text: 'Something large crashes out of the undergrowth between them, forty feet downslope.',
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      text: `She snaps her fingers and the three cloth figures drop low. "See! I knew your racket would pull it out! Now we have no chance of doing this cleanly. Just stay back, you'll mess up my control."`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: `"Control of what? Your dancing dresses?" He gestures and the metal figures clank into motion. "Keep them back, wouldn't want to ruin such pretty pieces."`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      pose: 'stern',
      text: `"Just shut up and focus. It's coming."`,
    },
    {
      kind: 'text',
      text: 'With a roar the beast charges up the slope. It is a massive, quadrupedal creature, its body the size of a cart, covered in matted fur and scarred hide. As it comes the metal automatons spring forward to meet it.',
    },
    {
      kind: 'text',
      text: "With a great clash the two meet. A swipe of its massive paw sends one of his automatons flying, but two of Needle Fairies' cloth figures are already on the beast's flanks, pulling its attention in two directions while the third circles toward the joints behind its rear legs. The beast turns and turns, unable to fix on a target.",
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: `The man hauls the automaton upright, a renewed surge of qi fusing the cracks in its plating back together. "Watch the legs. If it buckles it'll crush your little fabric friends."`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      pose: 'stern',
      text: `"I <i>am</i> watching the legs." She rolls her wrist and one of the fabric figures unfurls into qi and wraps around one of the beast's legs, pulling taut. "Flank it left. Your left. The other direction."`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      pose: 'angry',
      text: `"I know which direction left is!"`,
    },
    {
      kind: 'text',
      text: `He drives both remaining automatons into the beast from the left, sending it staggering. Just enough for the fabric wrapped around it's leg to snap taut. In an instant, it is falling.`,
    },
    {
      kind: 'text',
      text: `She is on it almost before it hits the ground, a vicious spike of metal forming out of weapon qi in the air before driving deep into the soft tissue at the base of the beast's spine. A roar, a gurgle, then it slumps still.`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      text: '"Fifty-fifty split." She says, hopping down from the creature to the floor.',
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      pose: 'laughing',
      text: `The man lets out a laungh. "I did most of the work. I should have the lion's share."`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      pose: 'smug',
      text: `"Your automaton got knocked into a tree in the first three seconds."`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: `"It got back up." He crouches beside the beast, examining the kill. "Clean strike, I'll give you that."`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      text: `She crouches and begins gathering up the fabric of her fallen construct. "Your flanking was decent. Late, but decent."`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: `"Late." He pulls the spirit core from the beast\'s chest and stands. "Fine. But you must admit my charge was quite instrumental in pulling it into the open."`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      pose: 'smug',
      text: `"It drew it into the open by getting knocked flying. That\'s not a tactic." She pockets the thread spool. "Same terms next time you take one of my missions."`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: `"Next time." He pulls his automatons back to his side. "You make it sound inevitable."`,
    },
    { kind: 'setCharacter', character: forgelordYoung.name },
    {
      kind: 'text',
      text: 'She walks back up the slope. He watches her go, then looks down at the spirit core in his hand.',
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      pose: 'stern',
      text: '"Next time," he calls after her.',
    },
    {
      kind: 'text',
      text: 'Then the world ripples, and the vision is gone.',
    },
  ],
};

// ─── Threshold Event 3: The Selection ──────────────────────────────────────
// She is present at a sect talent search in a village. Children lined up, tested for qi.
// The ones who pass are taken. She watches the ones who don't — their faces, their families.
// She was found the same way. Show the sect's selectivity: how it harvests from common people,
// how it presents itself as opportunity while leaving devastation behind for those who don't qualify.
// World: where cultivators come from, and what the sect looks like from the ground.
const thresholdEvent3: GameEvent = {
  location: xiDianOutpostName,
  steps: [
    {
      kind: 'text',
      text: 'The domain falls away, and suddenly you are in a village square, the sun high and the air heavy with dust from a dry road. A long table has been set up at the centre with a flat formation stone on it, its qi-channels cut into the surface in a grid. A Nine Mountain Sect banner hangs from a post beside it.',
    },
    {
      kind: 'text',
      text: 'Children are in a line stretching back past the nearest row of buildings, pressed against the wall by adults who grip their shoulders or hold their hands flat. Twenty or more of them. The youngest look barely seven.',
    },
    {
      kind: 'text',
      text: "Needle Fairy stands to one side in an elder's robe, watching. The girl from the workshop is gone. This is the Second Elder, the grown woman, her hands folded at her waist.",
    },
    {
      kind: 'text',
      text: 'A sect cultivator calls the first child forward and directs them to place both palms flat on the stone. Nothing. The child steps back. The next one comes.',
    },
    {
      kind: 'text',
      text: "The stone lights for the fifth child in line, qi tracing the channels white before fading. The cultivator makes a note in a ledger. A second sect member leads the child across the square to a group forming at the far edge. Clean grey cloth is pressed into the child's hands: an initiate's sash.",
    },
    {
      kind: 'text',
      text: 'The line shortens. Most fail. Some cry. Some look blankly at the stone, then back at their parents. Some beg to try again. The adults are silent, their faces a mix of hope and resignation. The children who pass look back at the line with wide eyes, clutching their sashes to their chests as they are led away.',
    },
    {
      kind: 'text',
      text: 'The cart at the far edge of the square fills slowly with the chosen children, their grey sashes stark against worn clothing. When the last child is seated the cart turns and takes the road north, out of the village.',
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'smiling',
      text: `Turning to the remaining crowd, Needle Fairy steps forward. "Thank you for coming to the sect selection today. We know it is difficult to part with your children, but we hope you understand that this is an opportunity for them to have a better life. A chance to step onto the path of cultivation."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      text: `"They, as you well know, will become initiates of the sect. They will train, they will work, and they will have the chance to become outer disciples one day. We hope you will support them in their journey."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'smiling',
      text: `"Those of you who failed, do not despair. The sect holds selections every year, and you are welcome to return next year. We encourage you to continue to cultivate your qi at home, and we hope to see you again at the next selection."`,
    },
    {
      kind: 'text',
      text: 'She turns and a swirl of qi and fabric wraps her, and then she is gone, and the vision with her.',
    },
  ],
};

// ─── Threshold Event 4: Why Cloth ──────────────────────────────────────────
// She is alone with one of her figures. Late. She talks to it.
// She chose cloth because it is the first material she ever knew — before qi, before the sect.
// Show the sorrow without explaining it. Let the player draw the line between event 1 and this.
const thresholdEvent4: GameEvent = {
  location: secondMountainName,
  steps: [
    {
      kind: 'text',
      text: "The domain falls away. You find yourself in a dim workshop, it's oil lamps turned low. Bolts of fabric stand along the walls and a long workbench runs the full length of the room, its surface scattered with thread spools, needles arranged by gauge in a row, small qi-nodes in varying states of completion. The air is full with the smell of cedar and sizing compound and old dye.",
    },
    {
      kind: 'text',
      text: 'On a chair beside the table sits a cloth figure, of the most beautiful make and intricate detail you have ever seen. A true masterpiece of the weaving arts, shimmering with a barely-contained power from the qi circling in its spirit-veins. In front of it sits Needle Fairy, holding a length of fabric in her hands, working a needle through the figure in long, even stitches.',
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'thoughtful',
      text: `"I knew how to do this before I knew anything else." She says, her eyes focused on her work. "Not techniques. Not qi. Before all of that. I learnt how to get the dye to hold in layers, how deep to push the needle so the thread lies flat. Lessons learned through tears, beatings, and blood."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      text: `She pauses her work, her eyes rising to look past you. No, <i>at</i> you. "Yes, I see you." She says, her voice strangely distant. "What you are, why you are here I do not know. A ghost, a sign of my imminent end, perhaps? A hallucination of my exhaustion?"`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'worried',
      text: `"The firmament is close to breaking me, I can feel it. My cloth is not enough. They are mere imitations of life, nothing more. Without my control, they wither and fall apart." Her hand opens, the spool of thread falling free and floating to the ground. "I was wrong."`,
    },
    {
      kind: 'text',
      text: 'You try to open your mouth, to speak, but nothing but a strange hiss comes forth.',
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'smiling',
      text: `Yet, Needle Fairy cocks her head and smiles, as if listening to words you never spoke. "True. I am my decisions. I made what I knew, what was comfortable to me. He who practises a single stroke ten thousand times will become unbreakable." She shakes her head. "They are wrong."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'thoughtful',
      text: `"Do you know what comes next?" She asks, then pauses a moment, nodding as if listening to a response. "That brings me some comfort, I guess. I can hope for little more."`,
    },
    {
      kind: 'text',
      text: 'With a great sigh, she places the needle onto the workbench and stands, stretching her arms above her head.',
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'worried',
      text: `"Tell me this, at least. Was fabric the wrong path?" She looks back to you, her eyes searching. "I could have tried metal, but not even you chose that path, in the end." She places a fist to her breast. "It aches, every single day. So, tell me, was it the wrong choice?"`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'laughing',
      text: `She pauses, then lets out a laugh. "I guess I really do know nothing, now do I?" She looks down at the figure across from her. "So I was doomed to fail all along. Fitting."`,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'weary',
      text: `"Well, I guess that's that then." She says, her voice flat. "I should... go somewhere else, I guess. My workshop maybe. I don't want her to be affected by what is coming next." She gestures at the cloth figure. "I want at least something of me to survive. May she have a good life, wherever she ends up."`,
    },
    {
      kind: 'flag',
      flag: finalMasterpieceUncovered,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'weary',
      text: `With a sigh, she turns and pushes open the door at the far end of the workshop, stepping forward, before stopping. Turning back, she looks straight at you once more. "Well, are you coming? Wouldn't want to be late again, would you?"`,
    },
    {
      kind: 'text',
      text: 'She takes another step, and the vision collapses back into nothingness.',
    },
  ],
};

export const needleFairyShardConfig: SoulShardDelveConfig = {
  key: 'needleFairyShard',
  location: domainOfThread.name,
  thresholdEvents: [thresholdEvent1, thresholdEvent2, thresholdEvent3, thresholdEvent4],
  rechargeMonths: 6,
  monsters: {
    mob: [threadboundPuppet, patchworkSentinel],
    elite: [heartFiberConstruct],
    boss: [theUnfinished],
  },
  boss: {
    name: 'Figment',
    displayName: tr('Figment', {}, 'delveRoom'),
    description: 'Defeat the original consciousness bound within this shard.',
    stages: [bossStage()],
  },
  intensityRewards: [
    {
      intensity: 40,
      minorAspectId: stitchwork.id,
    },
    {
      intensity: 80,
      unlockCraftingTechnique: cascadingFusion.name,
    },
    {
      intensity: 120,
      reward: {
        name: celestialInfusionReagentVIRecipe.name,
      },
    },
    {
      intensity: 160,
      unlockCraftingTechnique: interlacingStabilize.name,
    },
  ],
};
