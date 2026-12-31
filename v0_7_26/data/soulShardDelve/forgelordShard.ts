import { SoulShardDelveConfig } from '../../types/soulShardDelve';
import { GameEvent } from '../../types';
import { cinderWraith } from '../monsters/soulshard/cinderWraith';
import { arsenalFrame } from '../monsters/soulshard/arsenalFrame';
import { hammeredSentinel } from '../monsters/soulshard/hammeredSentinel';
import { theImprint } from '../monsters/soulshard/theImprint';
import { bossStage } from './roomDefs/stageHelpers';
import { tr } from '../../util/translation';

import { forgelord, forgelordYoung } from '../characters/forgelord';
import { firstElder } from '../characters/firstElder';
import { innerMaleSectDiscipleActor } from '../sect/sectEventDiscipleActors';

import { domainOfTheForge } from '../locations/soulShard/domainOfTheForge';
import { forgeCompression, explosiveCharge } from '../crafting/pressureActions';
import { pressureForgeCauldronRecipe } from '../items/recipes/cauldron/pressureForgeCauldronRecipe';
import { youngNeedleFairy } from '../characters/needleFairy';
import {
  firstMountainName,
  liangTiaoVillageName,
  vaultOfInfiniteReflectionsName,
} from '../locations/locationNames';
import { vowFlame } from '../items/flames/vowFlame';
import { forgeSpirit } from '../characters/forgeSpirit';
import { tempering } from '../life/minorAspects/tempering';

// ─── Threshold Event 1: The Lost Junior ───────────────────────────────────
// Outer-disciple Forgelord and Needle Fairy in a wave-stressed village,
// finding a junior disciple who has slipped toward demonic territory.
// Establishes their bond and the line Forgelord will hold for life.
// Neither has earned their title yet, so neither is named in prose or
// speech labels. Player infers from context.
const thresholdEvent1: GameEvent = {
  location: liangTiaoVillageName,
  steps: [
    {
      kind: 'text',
      text: 'Suddenly the world shifts around you. The crystalline formations of the sphere are gone, replaced by woodsmoke and a sweetness rotting beneath. You stand in the muddy square of a small mountain village. The eastern wall stands open in a long ragged break, the timbers splintered outward and the stones at the lip charred black, and beyond the wall a strip of field holds three fresh dirt mounds in a rough row. The villagers sit against their walls with their hands hanging loose between their knees and their faces turned to the mud at their feet.',
    },
    {
      kind: 'text',
      text: "A transport sword settles at the village gate, drifting in a slow circle a hand's height above the ground while two figures step off it onto the muck. The first is a man with black hair and a lean clean-shaven jaw, the inner-disciple sash at his waist crisp at the edges. Beside him is a woman, beautiful and with a fierce look in her eyes.",
    },
    {
      kind: 'text',
      text: 'Glancing around, their gazes immediately fall on a barn to the far side of the square. With quick steps, they are across and through its crumbling doors.',
    },
    {
      kind: 'text',
      text: 'The barn smells of straw and iron and rot underneath. At the back of it, propped against a hay bale, a young man in a Nine Mountain sash sits with his knees drawn to his chest and his arms folded across them. His cheekbones stand sharp under skin gone grey, his sash hangs loose off one shoulder, and his fingertips are black to the second knuckle. Around him on the floor, in a loose half circle, lie shattered spirit cores.',
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: `The man stops two paces short of the half-circle. "Disciple. On your feet." He says, his voice hard.`,
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      pose: 'weary',
      text: `The disciple's voice is a rasp. "I held it." He says, his eyes hidden in shadow. "I held the wave."`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      text: `The woman steps past the man, crouches at the edge of the half-circle, and lifts one of the cracked grey cores between thumb and forefinger. "We can see that."`,
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      pose: 'weary',
      text: `"Just enough qi to keep going. There was no one else. The wave wouldn't stop."`,
    },
    {
      kind: 'text',
      text: "The man crouches across from the gaunt disciple, picks up one of the cores, runs his thumb along the inside of the shell, and sets it back down. He looks past the disciple's face to the air above his shoulders, where the qi has gathered in tight curls and a finer strand runs through them. His jaw works once and stops.",
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      pose: 'stern',
      text: `"How many."`,
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      pose: 'weary',
      text: `"I lost count after the first week."`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      pose: 'angry',
      text: `"Enough." The man spits out, holding up a hand. "You know what I'm asking."`,
    },
    {
      kind: 'text',
      text: 'Silence sits in the barn. From the western side of the village hammering carries a few breaths and stops again.',
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      pose: 'weary',
      text: `The disciple lets out a long sigh. "One. The headman's father. He was already dying. He asked me. He said the village had nothing else to feed me with."`,
    },
    {
      kind: 'text',
      text: "The woman's hand closes on the core she is holding, and she sets it down with the others.",
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      text: `"I held the village. They are alive because of me."`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      pose: 'stern',
      text: `The man steps forward and grips the disciples shoulder, fixing him with a steely glare. "It doesn't matter. You walk back to the sect with us. You tell the elders what you told me. You ask them to take it out of you before it's too late."`,
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      pose: 'weary',
      text: `His mouth opens, then closes again. "They..."`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      pose: 'stern',
      text: `"They won't. Not if you say it yourself before any of them hears it from somewhere else. Not if I write what I'm going to write."`,
    },
    {
      kind: 'speech',
      character: forgelordYoung.name,
      text: `The man stands and looks across the half-circle at the woman. "Beasts only. A foolish decision made to protect the lives of all. We need not say more."`,
    },
    {
      kind: 'speech',
      character: youngNeedleFairy.name,
      text: `"Are you sure? Isn't it too..." She starts, then pauses. A moment later, she shakes her head. "No, you're right. The elders can decide the rest."`,
    },
    {
      kind: 'text',
      text: 'The disciple braces on the hay bale and pushes himself upright, and the vision shudders and falls away.',
    },
  ],
};

// ─── Threshold Event 2: The Workshop ───────────────────────────────────────
// First Elder + Forgelord on First Mountain. The granting of the founding
// workshop. The First Elder formally addresses him as "Forgelord" once at
// the moment of granting; this is where the player learns the name.
const thresholdEvent2: GameEvent = {
  location: firstMountainName,
  steps: [
    {
      kind: 'text',
      text: 'The world shifts again. You find yourself standing on a worn stone path on the lower slopes of First Mountain in the late sunlight, before a small workshop building you know. In your time, its door has fallen off its hinges and the Forge Spirit keeps residence inside. Here the door is propped wide on a wedge of granite, the burn-marks along its outer stones crisp and recent, the wood of the lintel raw and pale where the soot has been scraped from the carvings.',
    },
    {
      kind: 'text',
      text: 'Inside, the air is heavy with the long-baked sweetness of alchemy residue in the walls and timbers. A central cauldron stands cold above its empty firepit, carefully labelled containers sit in formation along a side shelf with every one of them empty and dusted clean, and two cushions wait on the floor near the firepit a half-pace apart.',
    },
    {
      kind: 'text',
      text: 'The First Elder sits cross-legged on the further cushion, facing a masked man. Imposing, tall, but garbed in the robes of the sect. And around him, shimmering in the light is a ghost. An echo of something past. A strangely familiar spirit.',
    },
    { kind: 'setMultiCharacter', left: [firstElder.name], right: [forgelord.name] },
    {
      kind: 'speech',
      character: firstElder.name,
      pose: 'weary',
      text: `"I have been here since yesterday. The order proposing this workshop reached me three days ago, and I wished to see the place before I signed it or refused it."`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      text: `"Whose was it, Elder?" He says, leaning forward.`,
    },
    {
      kind: 'speech',
      character: firstElder.name,
      text: `"An alchemist. Blossom-arts. He held this room in one of the older generations of the sect, and three blossom-keepers held it after him. The last of them moved up the mountain two centuries past. The room has been empty since."`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      text: `"Why empty?"`,
    },
    {
      kind: 'speech',
      character: firstElder.name,
      pose: 'smiling',
      text: `A small rumbling chuckle works up from his chest. "Because no one has asked for it. First Mountain is the founding mountain, disciple. Most who climb wish to climb higher than this. Few choose to begin again on the lowest peak."`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'smiling',
      text: `"This is your peak, elder. Surely there is no better place to begin anew." He says, his voice cracking with a hidden mirth from beneath his mask.`,
    },
    {
      kind: 'speech',
      character: firstElder.name,
      pose: 'laughing',
      text: `"Ha!" The first elder lets out a bark of a laugh. "Flattery, disciple? You honour me."`,
    },
    {
      kind: 'speech',
      character: firstElder.name,
      pose: 'serious',
      text: `He sets the book on the cushion beside him, his gaze settling on the cold firepit beneath the cauldron. "There is the matter of why our sect should give a weapon-arts cultivator a workshop on any of its mountains. House Jinshu has written to me a dozen times this year alone on the subject. They would prefer you set up your workshop in their archives rather than in this sect at all. I am told one of their letters was quite cordial. One."`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'angry',
      text: `"I do not work for House Jinshu." He growls, sitting back on his cushion.`,
    },
    {
      kind: 'speech',
      character: firstElder.name,
      text: `"You do not work for anyone, by all accounts. The famed 'Forgelord', ascending through the ranks like a blur. Which is the matter that interests me. Why this sect, disciple? Why these mountains, when you might have made yourself a place anywhere in the central lands?"`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'weary',
      text: `"I..." He pauses, reaching a hand up to adjust his mask. "This place. It feels right. The mountains, its legacy, and its future. I want to be here." He says, his voice quiet but firm. "I want to be part of it."`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      text: `He reaches a hand up to brush his hair back. "And there are... other reasons."`,
    },
    {
      kind: 'speech',
      character: firstElder.name,
      pose: 'smiling',
      text: `"Ah." The elder chuckles. "To be young. Still, I approve."`,
    },
    {
      kind: 'text',
      text: 'The First Elder rises from his cushion. Standing, he comes only barely head height to the man even seated as he is. He crosses to the central forge, lays his hand flat on the cold iron of its rim, holds it there a moment, then draws it back.',
    },
    {
      kind: 'speech',
      character: firstElder.name,
      pose: 'stern',
      text: `"Then, show your conviction, disciple. Make the workshop yours."`,
    },
    {
      kind: 'text',
      text: "The man rises and crosses to the forge to set his palm on the iron beside where the First Elder's hand was. In a flash, intricate formations flare to life across the surface of the forge. Then, as fast as they arrived, they vanish.",
    },
    {
      kind: 'speech',
      character: firstElder.name,
      pose: 'smiling',
      text: `The First Elder nods approvingly. "Good. The forge knows you, Forgelord."`,
    },
    {
      kind: 'speech',
      character: firstElder.name,
      text: `He turns from the forge, takes up his book from the cushion as he passes it, and stops at the man\'s elbow on the way to the door. "Two things, Forgelord. The workshop is yours. The order will be filed before sundown, and any elders who protest it will protest to me, which is to say they will protest to the wall and the wall will return them silence."`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'bowing',
      text: `"Thank you, Elder."`,
    },
    {
      kind: 'speech',
      character: firstElder.name,
      pose: 'stern',
      text: `"The second is a warning. House Jinshu's letters were the polite half of what they intend. They will send people next, not letters. Some will bring you commissions you cannot refuse without consequence. Some will bring you alliances that would make you their property in everything but name. When they come, send them away without speaking with them. If they press, send word to me."`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'bowing',
      text: `"I understand, Elder."`,
    },
    { kind: 'clearCharacter' },
    {
      kind: 'text',
      text: 'The First Elder nods once more, then strides out the door. As he passes the threshold the vision collapses back into nothingness once more.',
    },
  ],
};

// ─── Threshold Event 3: The Vault of Infinite Reflections ──────────────────
// Solo activation of his masterwork formation. He is alone, so no one names
// him; the player carries his name from event 2.
const thresholdEvent3: GameEvent = {
  location: vaultOfInfiniteReflectionsName,
  steps: [
    {
      kind: 'text',
      text: 'The world shifts, and you find yourself inside a great chamber of mirrors. Every surface is inscribed with formations and runes weaving through and around each other in a overwhelming display. A cradle of formation rods stands at the centre of the floor with a crystal the size of a melon hanging dark inside it.',
    },
    {
      kind: 'text',
      text: 'A man kneels at the foot of the cradle with a fine-line chisel between his teeth, working at a junction-rune at the base. The chisel scrapes the stone in steady strokes and a fresh line of metal-leaf settles into the rune-channel under his fingertips.',
    },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'smiling',
      text: `"May the heavens smile on this." He says, his voice low and steady. "This time, let it work."`,
    },
    {
      kind: 'text',
      text: 'He sets the chisel aside, rises, crosses to the cradle, and lays his palm flat against the lower ring beneath the dark crystal. Qi runs from his palm into the rods, and the chamber wakes around him.',
    },
    {
      kind: 'text',
      text: 'The crystal kindles from inside, white at first and then settling to a colour somewhere between water and the white of paper held up to the sun. The floor formations catch the light and pass it on, the walls catch it, and the mirrored panels begin to do their work. In an instant, the chamber draws itself open in three directions at once, the depth of the reflections unfolding outward into a corridor of itself that recedes faster than the eye can chase it. A glimpse into infinity.',
    },
    {
      kind: 'text',
      text: 'The man crosses to the bench, takes up a thumb-sized lump of refined alloy from his stockpile, and carries it back to the cradle, holding it between two fingers in the field of the crystal. In the mirrors, his reflections do the same, mirrors of reality. But, then the formation flares. Infinity draws in, the images collapsing over and over until they begin to change.',
    },
    { kind: 'pose', character: forgelord.name, pose: 'weary' },
    {
      kind: 'text',
      text: 'First, a small shift. A scar here, a wrinkle there. The material held at an infinitimally different angle. But the changes grow as the formation flares. Soon, the reflections diverge, each collapsing repetition pushing it further. Here its grain runs denser, there its qi-channels run perpendicular to the channels of this world. Infinite variations flickering past the eye in an instant.',
    },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'shouting',
      text: `A roar of exultation bursts out from beneath the man's mask as he throws back his head, the motion mirrored by his reflections into all variations of a victorious pose. "We did it!" He shouts, a strange echo coming from the walls as the call is returned.`,
    },
    {
      kind: 'text',
      text: 'Turning back to the alloy with a feverish energy, he begins to pull and twist it. Around him, the reflections throw themselves into similar exploration, the depths of infinity trying all possible combinations at once. It is a dazzling, mind bending display. An endless field of figures bent to experimentation.',
    },
    {
      kind: 'text',
      text: 'Then, the vision shatters, and the world fades away once more.',
    },
  ],
};

// ─── Threshold Event 4: The Last Activation ────────────────────────────────
// Inside the sphere on the night of the breakthrough attempt. Speech labels
// use forgelord.name (earned title); narration calls him "the man".
const thresholdEvent4: GameEvent = {
  location: domainOfTheForge.name,
  steps: [
    {
      kind: 'text',
      text: "The world shifts, and then you are inside a vast inscribed metal sphere. The curve of its walls climbs away from you in every direction, and the air carries a low hum from the empowered formations covering them. A raised pillar lifts from the floor at the chamber's centre and ends in a flat metal disk a chest's height up. Above the disk, the lines of the formations converge into the underside of the sphere.",
    },
    {
      kind: 'text',
      text: 'A man stands at the foot of the pillar with his hands folded in front of him. His hair is grey around the edges of the mask that hides his face, his body hunched and pallid. To his left floats a ghostly figure, a spirit watching his every move with intense focus.',
    },
    {
      kind: 'text',
      text: 'He stands with his head bowed and his hands folded. After a long moment he raises his head until the mask is centred on the disk above the pillar.',
    },
    { kind: 'setMultiCharacter', left: [forgelord.name], right: [forgeSpirit.name] },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'weary',
      text: `"It is time, I suppose. No sense putting this off any longer." He says, his voice weary.`,
    },
    {
      kind: 'speech',
      character: forgeSpirit.name,
      pose: 'thoughtful',
      text: `"Are you sure you are ready? The device... I am not convinced."`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'weary',
      text: `"It doesn't matter. My pillar is breaking. You know it too. The firmament is pressing and I am too weak. It is now, or never." Turning to the spirit, he places a hand on its shoulder. "Thank you, for everything, my friend."`,
    },
    {
      kind: 'speech',
      character: forgeSpirit.name,
      pose: 'sad',
      text: `"Master, I..."`,
    },
    {
      kind: 'speech',
      character: forgelord.name,
      text: `"No, the time of words is past. I will see you on the other side." He says, giving the spirit's shoulder a squeeze before stepping away and letting go of it. The spirit's form wavers for a moment, then it bows its head and vanishes into thin air.`,
    },
    { kind: 'setCharacter', character: forgelord.name },
    {
      kind: 'text',
      text: 'Forgelord turns toward the pillar, takes the lowest rung in his hand, and climbs slowly. He steps onto the disk, plants both feet at its centre, and tilts his head back until the mask is angled at the underside of the converging formations. Lifting both palms toward the formations above him, qi surges from his hands up into the lines on the metal, and the hum in the chamber climbs into a pitch you can feel in your teeth.',
    },
    {
      kind: 'text',
      text: 'The light along the formations brightens from a flat white into blinding incandescence. The hum climbs to roar, and the very air shakes with power. Then, the metal of the disk begins to warp in a slow ripple, a hairline crack opening in the surface beneath the man, the column compressing tighter and tighter until the formations above him fuse into a single sheet of light.',
    },
    { kind: 'pose', character: forgelord.name, pose: 'weary' },
    {
      kind: 'text',
      text: 'Then, it happens. The push falters. In an instant he slams down to one knee and you hear bone snap. A roar of pain and frustration bursts from him as he shakes, his arms just barely managing to stay raised. Another blinding flash and his arms are thrown back, the disk buckling under the strain.',
    },
    {
      kind: 'speech',
      character: forgelord.name,
      pose: 'shouting',
      text: `"I WILL NOT END HERE!" He roars, the sound echoing off the walls and building to a crescendo. "I DEFY YOU, FIRMAMENT!"`,
    },
    {
      kind: 'text',
      text: 'Another flash, and something changes. A rent tears in his back, not of flesh but of something deeper. A rift in reality so deep you can see into his very soul. The forge within, the spirits. A <shard>shard</shard>, torn into reality in front of your eyes.',
    },
    { kind: 'pose', character: forgelord.name, pose: 'angry' },
    {
      kind: 'text',
      text: 'Flames blast forth, scorching everything in the chamber. The inscriptions melt and warp, the pillar buckles and twists, and the formation shifts. In an instant the pressure is gone. But it is too little, too late.',
    },
    {
      kind: 'text',
      text: 'You see his soul shatter. Fragments, <shard>shards</shard> exploding out in all directions and scattering out through the walls of the sphere. What is left is flame, and the ruined shell of a man, inundated with an incomprehensible amount of qi. Slowly, it condenses into pure qi-crystal, encasing his body in its death throes.',
    },
    {
      kind: 'text',
      text: 'The vision shudders and begins to fragment. You reach out your hand to steady it, and a fragment of the fire brushes you. Instantly, you feel it bond with you.',
    },
    {
      kind: 'addItem',
      item: { name: vowFlame.name },
      amount: '1',
    },
    {
      kind: 'text',
      text: 'That seems to be the last flash the vision could muster. With a snap of power, the rest of the vision breaks into nothingness. All that is left is the heat of the domain, and the flame flickering in your palm. The last remnant of the man who you watched die.',
    },
  ],
};

export const forgelordShardConfig: SoulShardDelveConfig = {
  key: 'forgelordShard',
  location: domainOfTheForge.name,
  thresholdEvents: [thresholdEvent1, thresholdEvent2, thresholdEvent3, thresholdEvent4],
  rechargeMonths: 6,
  monsters: {
    mob: [cinderWraith, arsenalFrame],
    elite: [hammeredSentinel],
    boss: [theImprint],
  },
  boss: {
    name: 'Imprint',
    displayName: tr('Imprint', {}, 'delveRoom'),
    description: 'Defeat the original consciousness bound within this shard.',
    stages: [bossStage()],
  },
  intensityRewards: [
    {
      intensity: 40,
      minorAspectId: tempering.id,
    },
    {
      intensity: 80,
      unlockCraftingTechnique: forgeCompression.name,
    },
    {
      intensity: 120,
      reward: {
        name: pressureForgeCauldronRecipe.name,
      },
    },
    {
      intensity: 160,
      unlockCraftingTechnique: explosiveCharge.name,
    },
  ],
};
