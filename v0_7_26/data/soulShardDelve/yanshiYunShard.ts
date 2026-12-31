import { SoulShardDelveConfig } from '../../types/soulShardDelve';
import { GameEvent } from '../../types';
import { bossStage } from './roomDefs/stageHelpers';
import { tr } from '../../util/translation';

import { domainOfTheAccord } from '../locations/soulShard/domainOfTheAccord';

import { vaultbreakerLinghuang } from '../monsters/lifeFlourishing/vaultbreakerLinghuang';
import { resonantShujing } from '../monsters/lifeFlourishing/resonantShujing';
import { apexTianshan } from '../monsters/lifeFlourishing/apexTianshan';
import { crownedYumao } from '../monsters/lifeFlourishing/crownedYumao';
import { gossamerLinghuang } from '../monsters/lifeFlourishing/gossamerLinghuang';
import { prismaticShujing } from '../monsters/lifeFlourishing/prismaticShujing';
import { colossusTianshan } from '../monsters/lifeFlourishing/colossusTianshan';
import { tempestYumao } from '../monsters/lifeFlourishing/tempestYumao';
import { shroudLinghuang } from '../monsters/lifeFlourishing/shroudLinghuang';
import { fractureShujing } from '../monsters/lifeFlourishing/fractureShujing';
import { monolithTianshan } from '../monsters/lifeFlourishing/monolithTianshan';
import { ancientYumao } from '../monsters/lifeFlourishing/ancientYumao';

import { sunderedSky } from '../life/minorAspects/sunderedSky';
import { alchemicSynergyTalismanRecipe } from '../items/recipes/talisman/alchemicSynergyTalismanRecipe';

import {
  valleyOfHungrySoulsName,
  liangTiaoVillageName,
  stonewakeName,
} from '../locations/locationNames';

import { weiLuan } from '../characters/weiLuan';
import { jianSu } from '../characters/jianSu';
import { guYan } from '../characters/guYan';
import { lanPei } from '../characters/lanPei';
import { genericOldMan2 } from '../characters/genericOldMan2';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMan } from '../characters/genericMan';
import { genericWoman } from '../characters/genericWoman';
import { shardHollowName } from '../locations/locationNames';
import { theRecordedWorking } from '../quests/yanshiYun/theRecordedWorking';

export const yanshiYunShardKey = 'yanshiYunShard';
export const yanshiYunShardWitnessed = 'yanshiYunShardWitnessed';

// The merged shard in Shard Hollow on the Yanshi Yun islands. Four Life-Flourishing
// cultivators of the Blossom Empire era allied to plunder the broken ruins on the lifted
// islands and woke a ninth-realm working they could not read. It killed all four at once,
// fusing their souls into a single shard, and their created life forms (the Linghuang,
// Shujing, Tianshan and Yumao beasts) scattered loose across the islands.
//
// Each threshold event is one soul's memory, and each exists to show the player a piece of
// the world it has never seen, with the soul as the lens:
//   1. World   - Lan Pei: the empire spares a soul-eater for his strength and has her feed him
//                clean off the new flame while his victims watch; her maker's hunger shows. (Gate of Slaughter)
//   2. World   - Gu Yan: the demonic soul-harvesting the empire never killed, still in the
//                dark. Plants why he distrusts taking power past his share. (Valley of Hungry Souls)
//   3. Islands - Wei Luan: the broken ruins that dwarf and outlast the four and hand over no
//                history; the place nearly takes one, forcing the wary accord. (Upper Yanshi Yun)
//   4. Islands - Jian Su: four of the age's best killed by curiosity, picking at a ninth-realm
//                working until it answers. The shard forms. (The Mechanism)
// The four are their own Character entities (see ../characters/); incidental NPCs use
// generic portraits via nameOverride.

const soulEaterName = tr('Soul-Eater', {}, 'characterName');
const raggedManName = tr('Ragged Man', {}, 'characterName');
const officerName = tr('Officer', {}, 'characterName');
const villagerName = tr('Villager', {}, 'characterName');
const brokerName = tr('Broker', {}, 'characterName');

// ─── Threshold Event 1: The spared monster (weiLuan, world) ─────────────────
const thresholdEvent1: GameEvent = {
  location: liangTiaoVillageName,
  steps: [
    {
      kind: 'text',
      text: 'The drifting slabs of the domain fall away, replaced by woodsmoke and churned mud, and you are standing in the yard of a frontier stockade. The gate stands open, and a column of soldiers is coming in through it. They come slowly, carrying their wounded on litters between them, and the men on their feet walk with their heads down. In the middle of the column, chained at the neck and wrists and waist with four men holding the lines, walks a prisoner.',
    },
    {
      kind: 'text',
      text: 'He is the only man in the column who walks easily. He is big, thick through the shoulders, well fed in a yard of hollow faces, his skin smooth and whole. When he turns his head to look at one of the men holding his chains, the man drops his eyes. At the head of the column walks a greying officer, his helmet under one arm and dried blood up the side of his neck, and along the inner fence a crowd of villagers stands pressed together, thin and ragged, watching the prisoner come.',
    },
    {
      kind: 'text',
      text: 'A young woman comes out from among the buildings to meet the column, a flat wooden case in her arms, and the soldiers press back out of her path. She walks down the line of them, past the litters, stops in front of the prisoner, and sets the case down in the mud at her feet.',
    },
    {
      kind: 'setMultiCharacter',
      left: [weiLuan.name],
      right: [genericMaleCultivator.name, genericWoman.name, genericMan.name],
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      text: `The young woman takes the prisoner's jaw in one hand and turns his face one way, then the other, and he lets her do it, the chains hanging slack. "Eyes clear. Colour good." She steps back and looks over the rest of him. "When did you last take a soul?"`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'smug',
      nameOverride: soulEaterName,
      text: `The prisoner grins down at her. "Why, girl?" The chains ring as he leans toward her, and the men on the lines haul him back square. "Are you offering?"`,
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      pose: 'shouting',
      nameOverride: villagerName,
      text: `A scream tears across the yard. A woman shoves out of the crowd at the fence and runs at the column, and two soldiers catch her by the arms and drag her up short of the chains. She fights them, screaming past their shoulders at the officer. "You said he would hang! You stood in our square and swore to us he would hang! He took my husband's soul! He cut his marks into the stones of our square and took six of our men, one after another, and you march him back alive!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'stern',
      nameOverride: officerName,
      text: `The officer crosses to her and stands square in front of her. "He is not hanging." He says it flat, loud enough to carry to the fence. "I put enough of my own men in the ground taking him alive. There are two more of his kind out there. He knows where they sleep, and he is going to dig them out for us."`,
    },
    {
      kind: 'speech',
      character: genericWoman.name,
      pose: 'sad',
      nameOverride: villagerName,
      text: `The woman stops fighting all at once, and the soldiers take her weight. "He made us watch," she says, and her voice comes apart. "He sat my husband down in the middle of those marks, and the light went out of his eyes while he was looking at me. He made us all stand and watch it. He deserves to die for what he did!"`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'shrugging',
      nameOverride: soulEaterName,
      text: `The prisoner turns his head and looks at her, and his voice comes out mild. "Your men came at me with bill-hooks and torches. Brave men." He shrugs, and the chains ring with it. "Six souls carried me through my last breakthrough. I would spend six more tomorrow."`,
    },
    {
      kind: 'text',
      text: `One of the men holding the chains shouts and jumps back to the end of his line, pointing at the ground. An arc of scribed marks lies pressed into the mud, curving out from the prisoner's foot and around the two nearest chain-men, passing a hand's width from your own feet. His heel is dragging through the mud, slow and steady, adding to it, and it keeps moving while swords come half out of their sheaths all down the column and stop there, every man looking to the officer, and the officer stands with his jaw locked and gives no order.`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      pose: 'shouting',
      text: `"Lines!" The young woman's voice cracks across the yard, and the four men haul the chains taut until the prisoner is dragged up straight, spread between them. She crouches, takes a single pill from the case at her feet, dark and waxy, and steps over the scribed marks to him. She forces his jaw open at the hinge, presses the pill onto his tongue, then clamps his mouth shut with one hand and pinches his nose with the other. "Swallow."`,
    },
    {
      kind: 'text',
      text: 'He bucks against the chains and the four men dig their heels in and hold him. He wrenches his head to one side and her grip rides with it, her knuckles white on his jaw, and his chest starts to heave against the need for air. Then his throat moves, and she takes her hands away and steps back. His heel stops dead in the mud. He goes still, hanging in the lines, and then his head comes up slowly and he turns his own hands over in the cuffs, looking at them, and a low laugh starts out of him. His eyes find the case lying open in the mud.',
    },
    {
      kind: 'speech',
      character: genericMan.name,
      nameOverride: soulEaterName,
      text: `"The hells was that?" He heaves against the chains toward her, dragging all four men a half-step through the mud, his eyes wide and fixed on hers. "Was that a soul? Did you refine a soul?" His voice climbs. "How many can you make? How <i>fast</i>?"`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      pose: 'angry',
      text: `"Enough." The young woman stands inside the reach of his chains and watches him strain, her head tilting, and waits until he hangs still. "It is not a soul, but near enough one to feed your art. You are the first of your kind I have had whole and breathing, so the terms are simple. One from my hand at every dawn, and every dawn you tell me exactly what it does to you."`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'laughing',
      nameOverride: soulEaterName,
      text: `The prisoner looks at her for a long moment, the breath heaving in him. Then he laughs again. "Done, girl. Done." He drags his heel sideways through the mud, tearing the scribed arc open from end to end.`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      text: `The young woman picks the case up out of the mud and tucks it under one arm, then turns to the officer. "Strike the chains."`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      nameOverride: officerName,
      text: `The officer comes up the line with his hand on his sword. "Those chains cost me nine men. They stay on."`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      pose: 'angry',
      text: `"You think you can hold him? He half inscribed a rite into the mud. With his foot. It is that, or you execute him right now." She nods at the torn arc at the prisoner's feet. "No. He has a taste for alchemy now, I wager. And the pills come from me. He's mine."`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      nameOverride: soulEaterName,
      text: `The officer holds her gaze a long moment, then nods, and the soldiers strike the cuffs off one at a time with every man braced. The prisoner rolls his shoulders, stoops, and gathers the dropped chain out of the mud, coiling it over his own arm. "The brothers den half a day up the river, under a fallen watchtower. They sleep through the morning." His eyes go to the case under her arm. "We can be there by midday. Dawn first."`,
    },
    {
      kind: 'text',
      text: 'The young woman starts back across the yard, and the prisoner falls in a pace behind her shoulder. The mud, the smoke, the litters at the gate all thin and fold away, and the cold of the domain settles back in around you.',
    },
  ],
};

// ─── Threshold Event 2: Gu Yan and the soul-pit (world) ─────────────────────
const thresholdEvent2: GameEvent = {
  location: valleyOfHungrySoulsName,
  steps: [
    {
      kind: 'text',
      text: "The drifting slabs of the domain fall away, replaced by cold mist and the smell of grave dust, and you are standing on a steep hillside in the dark, above a valley walled with tombs. Below you one tomb stands broken open and lit by a low brazier, and a young man in lacquered clan armour lies flat against the rock at the lip of the slope, watching it. A dozen people kneel roped along the tomb's back wall. On the floor an old man crouches at the edge of a ring cut into the stone, a bound prisoner slumped at its centre.",
    },
    {
      kind: 'text',
      text: "The old man lays his hand to the ring. Grey light floods the cut stone, the bound prisoner arches hard and drops, and the old man plucks a single bright bead off the floor and adds it to a rack thick with them. Two of his men drag the dead prisoner to a gap in the back wall and let it go, and far below it strikes rock. At the lip of the slope the young man's fist is white on the hilt of his sword, and he holds there, his head moving slowly along the roped line.",
    },
    {
      kind: 'text',
      text: "His head stops. Third from the end of the line, a porter kneels in a grey funeral sash, the same sash knotted at the young man's own waist. He goes over the lip and down the scree with his sword out, and two swordsmen step from the tomb mouth into his path with their blades level.",
    },
    {
      kind: 'setMultiCharacter',
      left: [guYan.name],
      right: [genericOldMan2.name, genericMan.name],
    },
    {
      kind: 'speech',
      character: guYan.name,
      text: `The young man stops at the foot of the scree and swings his point past the swordsmen to the rope line. "That man wears my camp's sash." His voice comes flat off the tomb walls. "Cut him loose. Then the rest of them. And then you can tell me what it is you have cut into that floor."`,
    },
    {
      kind: 'text',
      text: "Steel scrapes all around the tomb mouth. Four more men come out of the dark of the burial niches with drawn swords, slow and easy, and spread across the scree in a loose half-circle around him. The old man sets down his graver, rises off his knees, and comes forward into the light, squinting at the crest on the young man's shoulder plate.",
    },
    {
      kind: 'speech',
      character: genericOldMan2.name,
      pose: 'thoughtful',
      nameOverride: brokerName,
      text: `"Yan." The old man says the name to himself, and waves the swords down with one hand. "Western terraces. The funeral that came in two nights gone." He looks the young man over and clicks his tongue. "Put it away, boy. The Yan have standing here. Has no one told you?"`,
    },
    {
      kind: 'speech',
      character: guYan.name,
      text: `"Standing." The young man keeps the sword up, and the point has begun to shake. "My clan has put men like you in the ground from here to the river. Say it plainly, old man, or say it to my blade."`,
    },
    {
      kind: 'speech',
      character: genericOldMan2.name,
      nameOverride: brokerName,
      text: `The old man walks out past his own swordsmen and stops an arm's length from the blade, his thumbs hooked in his belt. "Who do you think buys the third part of every rendering off that rack? Ask your second uncle what carried him over his last wall, and watch his face when you name this valley." He turns his head and flicks two fingers at the rope line. "Cut the sash-man loose. He was a mistake, and we do not take from friends."`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      nameOverride: raggedManName,
      text: `The rope man cuts the porter free, and as he stumbles out of the line the man who was tied to him lunges to the end of the rope. "Lord! Lord, take me, my name is Wen, I have a daughter at the river camps!" A swordsman steps on the rope at his wrists and he goes down into the dust, still calling. "Sell me to him! SELL ME!"`,
    },
    {
      kind: 'speech',
      character: guYan.name,
      text: `The young man stands with the porter shaking at his shoulder and the sword still bare in his hand. He looks down the rope line, face by face, and then at the rack of crystals beside the formation. "Name a price for the line. All of them. My clan will meet it."`,
    },
    {
      kind: 'speech',
      character: genericOldMan2.name,
      nameOverride: brokerName,
      text: `"Bought already, all twelve, by a buyer in the capital, and he is not a man who takes kindly to resold goods." The old man settles back down at the formation's edge and takes up his graver, his back to the young man's sword. "Come back with your own stones next season, boy. We will cut the Yan a fair rate."`,
    },
    {
      kind: 'text',
      text: "The young man crosses the scree in two steps with qi flaring down his blade and cuts for the old man's bent neck. The air over the formation goes hard, the cut stops dead a hand above his collar, and the same pressure hurls the young man back down the slope and through the gravel until a boulder stops him. The swordsmen stand where they are. The old man stays on his knees.",
    },
    {
      kind: 'speech',
      character: genericOldMan2.name,
      pose: 'stern',
      nameOverride: brokerName,
      text: `"Souls bought this body, boy. Sixty years of them." The old man blows the dust out of the channel and sets his graver back to the line. "Go home, and take your man with you."`,
    },
    {
      kind: 'text',
      text: 'The young man comes up out of the gravel with blood in his mouth and his sword still in his hand. The porter is shoved stumbling across to him, and behind the ropes the next man is already being walked out to the centre. He looks from blade to blade across the scree, then takes the porter by the arm and turns him up the path.',
    },
    {
      kind: 'text',
      text: 'The young man leads the porter up the path into the dark, and the tomb light fades behind them until the vision thins and folds away, and the cold of the domain settles back in around you.',
    },
  ],
};

// ─── Threshold Event 3: jian su on the broken island (islands) ─────────────
const thresholdEvent3: GameEvent = {
  location: stonewakeName,
  steps: [
    {
      kind: 'text',
      text: 'You stumble, and then the shard is gone. Suddenly you are out under the wide open skies, the sun glaring down through wispy clouds and illuminating gleaming white-stone walls surrounding you. Intricate formations spiral up every surface, faint golden shimmers running along the channels, the telltale sign of qi. Before you can look any closer, a scream splits the air. Spinning, you find four cultivators engaged in combat with a monstrosity of tentacles and spikes.',
    },
    {
      kind: 'setMultiCharacter',
      left: [jianSu.name],
      right: [weiLuan.name, guYan.name, lanPei.name],
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'shouting',
      text: `"Get round it! Round!" A bright haired man shouts, the flickering form of a familiar crystalline form at his side. A gesture from him and a lance of scintillating energy surges from the core of the figment and blasts one of the tentacles away in a shower of black blood.`,
    },
    {
      kind: 'speech',
      character: guYan.name,
      pose: 'shouting',
      text: `"Shut it, I'm trying to focus here you damned fool." Another man shouts, soaring through the air atop a flying sword and cleaving another three limbs from the beast, a shimmering winged form at his side doing the same.`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'shouting',
      text: `"Watch the others, you're too high!"`,
    },
    {
      kind: 'speech',
      character: guYan.name,
      pose: 'shouting',
      text: `"I said, would you-" The rest of his sentence ends as the beast flickers, and a dark force flashes forth in a burst. It hits the man and you see half his body just vanish, the flying sword with it. The attack carries on into the sky, scattering clouds as it rises until it vanishes from sight.`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      pose: 'shouting',
      text: `"Gu! No!" A female voice cries out, springing forward to catch him before he hits the floor. "Come on... I've got you." She says, hands scrabbling at a bandolier around her waist. "I've got you."`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'shouting',
      text: `The beast turns to the pair at its feet, and raises its writhing limbs once more. Instantly, the pale-haired man springs forward. "Lan, back me!" He shouts, skidding to a stop between the beast and the fallen two. Raising an arm, a shimmering barrier springs into place.`,
    },
    {
      kind: 'text',
      text: 'Not a moment too soon, for the creature slams down. The whole ground shakes under the force of the impact, the formations lining the walls flickering for a moment before surging back to life. Then, that one strike turns into a cascade as the beast roars and flails at the barrier. A thousand thousand impacts in the space of a breath, and the beast does not stop.',
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'shouting',
      text: `"Lan, now would be good!" The pale haired man roars, face twisting as each impact draws a little more light out of the brilliant barrier. "Or Wei, get Gu back on his feet! Anything!"`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      pose: 'shouting',
      text: `"I'm trying, but its resisting!" The woman shouts back, forcing pill after pill into the mouth of the dismembered man. "I need more time."`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'shouting',
      text: `"I don't think we have more time! We need to-"`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      text: `Then suddenly a black haired woman is there, right beneath the beast, arm raised and shimmering light swirling around her. "No more needed. It is ready." Her voice is soft, barely audible over the onslaught of combat.`,
    },
    {
      kind: 'text',
      text: 'She reaches up, and gently touches the underside of the beast. The moment she does, the light in the formations all around you blinks out. A pressure fills the air, enough to make your head hurt.',
    },
    {
      kind: 'text',
      text: 'Then the beast explodes.',
    },
    {
      kind: 'text',
      text: 'One moment it is throwing its all into slaying the pale haired man, the next it is a cloud of dark blood that erupts into the air like a malevolent cloud. Then the sound hits you, ear-splitting and loud enough you feel it in your bones. You stumble back a step, blinking your eyes to regain your senses from the sudden unleashing of force.',
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'worried',
      text: `"W-What..." The man stammers out, arm still raised. "Lan, what did you just..."`,
    },
    {
      kind: 'speech',
      character: guYan.name,
      text: `"You got it Lan." The fallen man coughs out, his side writhing as flesh regrows where there was nothing. "You did it."`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'angry',
      text: `"I swear." He growls, spinning to the fallen man. "If you two have cooked up something without informing the group again I will... I will..."`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      pose: 'angry',
      text: `"Oh leave off Jian. The beast is gone, and we didn't lose anyone. Just-" Suddenly she slams a hand down on the fallen man, ending his attempts to rise. "And you just lie there and let the pills do their work. What were you thinking, flying in like that? Are you looking to die?" Looking up, she fixes the dark haired woman with a fierce look. "And you, when were you going to tell us you were messing with the formations?"`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      pose: 'blushing',
      text: `"I-I found... It was... Entrance. The formations came together." You can see her cheeks flushing, out from beneath her hair. "I figured I could-"`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'smiling',
      text: `"You found an entrance? Finally!" He says, his face lighting with interest that is reflected in the other two members. "Does it go underneath?"`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      pose: 'blushing',
      text: `"Yes, underground. It's... deep." She says, nodding her head, flushing brighter under the focus of the others.`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      text: `"Then this whole expedition may not have been such a waste. Wei, get Gu healed up. Lan, rest yourself, we will need your formation expertise. Once we are ready, lets go down and see what secrets this cursed place holds."`,
    },
    {
      kind: 'text',
      text: 'He sits down on the broken stone, and the vision swims and fades into nothingness.',
    },
  ],
};

// ─── Threshold Event 4: lan pei and the accident (islands, death) ───────────
const thresholdEvent4: GameEvent = {
  location: shardHollowName,
  steps: [
    {
      kind: 'text',
      text: 'The world swims and fades, and suddenly you are in some form of chamber. The only light illuminating this dark place is that flowing from formations inscribed into the walls, floor, and ceiling, blazing with a light and energy that warms your skin. At the center of the room stand three figures, crowded around a crouched forth. A dark haired woman, inspecting the formations closely.',
    },
    {
      kind: 'setMultiCharacter',
      left: [lanPei.name],
      right: [weiLuan.name, guYan.name, jianSu.name],
    },
    {
      kind: 'speech',
      character: guYan.name,
      text: `"Come on Lan, you've been poking at those for a year. Surely you know what they do already."`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      pose: 'blushing',
      text: `"I.. Uh..."`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      pose: 'shouting',
      text: `"Back off her Gu, you know shes doing her best." The pale haired woman says, stepping forward and stroking the dark hair of the crouched woman. "These are complex things, just look around you."`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      text: `"Shes right. I know you've been studying your records too. These formations, this qi... Its unlike anything I've seen before. Anything anyone has seen before. There is no one who could have made these, not our sovereign, not the foul emperor, no one."`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      text: `"And where it came from. The outer firmasphere, thats why we came here."`,
    },
    {
      kind: 'speech',
      character: guYan.name,
      text: `"I know."`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      text: `"So who built it. People don't live out there, Gu, the qi is too strong."`,
    },
    {
      kind: 'speech',
      character: guYan.name,
      text: `"I <i>know</i>." He says, before turning to the kneeling woman. "But I trust Lan. She can figure it out. Can't you."`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      pose: 'worried',
      text: `"I.. think?" She stammers out, head lowered. "It's strong. Complex. Inscribing this..." She runs a hand over a channel of the formation, the golden light within flickering over her fingers. "The ninth realm, I'm sure of it."`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      text: `"Oh come on. That's stretching it a little. Right?" The man says, flicking his hair back. "It's ancient, sure. But made by a peer of our sovereign? We'd have heard of such a esteemed figure, surely."`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      pose: 'shrugging',
      text: `"Maybe?" The dark haired woman says with a shrug.`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      text: `"Well, how about we activate it at least. I saw what the last one did, it'll be keeping us right for a long time yet. This one is going to be even better, I can feel it. You can do that right, Lan?"`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      pose: 'worried',
      text: `"I don't know if it's a-"`,
    },
    {
      kind: 'speech',
      character: guYan.name,
      text: `"Oh come on, we've been twiddling our thumbs for long enough. Let's do it, what better way to learn what this all does! Come on!"`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'worried',
      text: `"I agree with them, Lan. We have responsibilities to return to. Let's wrap this up. Do it."`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      text: `She looks over the three, before nodding her head. "Okay. Just... stand here, here, and here. You'll have to act as nodes. Send the qi here." She tabs the center of a whorl of channels. "I'll do the rest."`,
    },
    {
      kind: 'text',
      text: 'As one, they move to stand at the three points directed. Then, the dark haired woman leans down, puts her hands on the formation, and lets qi wash out of her. It floods into the channels inscribed into the floor, twisting and turning as it spirals throughout the room. The three join her, taking the qi in and pushing it out again, and steadily the power builds. And builds. And builds. <b>And builds</b>.',
    },
    {
      kind: 'speech',
      character: guYan.name,
      pose: 'worried',
      text: `"Lan, it's uh... Getting a little strong." The man says, arm still outstretched. "Is this... right?"`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      pose: 'angry',
      text: `"Don't move!" She barks out, an uncommon steel in her voice. "Yes! I can see it now! Look, its condensing, crystallising. Is that-"`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      text: `"Qither." All four say at once, the word almost ripped from their mouths.`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      text: `"Oh my, if this is what I think, a formation to produce qither. We won't need sources, we won't need-" Suddenly she keels over, a cry ripping from her mouth.`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      pose: 'shouting',
      text: `"Lan!" The pale haired woman shouts. But before she can take a step she also falls. All of them do.`,
    },
    {
      kind: 'text',
      text: "The power didn't stop building. Qi, of a pressure and density the very air twists apart continually pumps into the room, climbing and climbing and climbing. The channels of the formation blazing brighter each passing second.",
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'angry',
      text: `The four on the floor writhe into the center of the room, arms raised as a fitful barrier flickers around them. "Lan. Wei. Gu. Anyone got a way out?"`,
    },
    {
      kind: 'speech',
      character: guYan.name,
      pose: 'worried',
      text: `"Door. Up there. No strength." He grunts out.`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      pose: 'worried',
      text: `"My pillar. I'm cracking, I can feel-" A scream ends her words.`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      pose: 'worried',
      text: `"I'm... sorry... I messed... up."`,
    },
    {
      kind: 'speech',
      character: jianSu.name,
      pose: 'worried',
      text: `"Not... your... us... Together, forever. Four, bound."`,
    },
    {
      kind: 'speech',
      character: weiLuan.name,
      text: `"Forever."`,
    },
    {
      kind: 'speech',
      character: lanPei.name,
      text: `"For-"`,
    },
    {
      kind: 'text',
      text: 'The power flashes again, brighter than anything in the world, and you feel you can see into their souls. Layed bare. Fracturing. Shattering. And then the vision is over.',
    },
    {
      kind: 'quest',
      quest: theRecordedWorking.name,
    },
  ],
};

export const yanshiYunShardConfig: SoulShardDelveConfig = {
  key: yanshiYunShardKey,
  location: domainOfTheAccord.name,
  thresholdEvents: [thresholdEvent1, thresholdEvent2, thresholdEvent3, thresholdEvent4],
  rechargeMonths: 12,
  monsters: {
    mob: [vaultbreakerLinghuang, resonantShujing, apexTianshan, crownedYumao],
    elite: [gossamerLinghuang, prismaticShujing, colossusTianshan, tempestYumao],
    boss: [shroudLinghuang, fractureShujing, monolithTianshan, ancientYumao],
  },
  boss: {
    name: 'RivenAccord',
    displayName: tr('The Riven Accord', {}, 'delveRoom'),
    description: 'Defeat the bound consciousnesses fused within this shard.',
    stages: [bossStage()],
  },
  intensityRewards: [
    {
      intensity: 40,
      minorAspectId: sunderedSky.id,
    },
    {
      intensity: 80,
      socialStat: 'pillReplication',
      amount: 1,
    },
    {
      intensity: 120,
      physicalStat: 'dantian',
      amount: 2,
    },
    {
      intensity: 160,
      reward: { name: alchemicSynergyTalismanRecipe.name },
    },
  ],
};
