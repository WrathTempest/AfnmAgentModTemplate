import { GameEvent, SoulShardDelveConfig } from '../../types';
import { tr } from '../../util/translation';
import { genericOldMan } from '../characters/genericOldMan';
import { genericOldMan2 } from '../characters/genericOldMan2';
import { genericOldMan5 } from '../characters/genericOldMan5';
import {
  nobleEnforcerFemale,
  nobleEnforcerFemale2,
  nobleEnforcerFemaleLF,
} from '../characters/soulShard/nobleEnforcerFemale';
import { nobleEnforcerMale, nobleEnforcerMale2 } from '../characters/soulShard/nobleEnforcerMale';
import { boneThroneRecipe } from '../items/recipes/mount/boneThroneRecipe';
import { frigidSoulPillRecipe } from '../items/recipes/pill/frigidSoulPillRecipe';
import { spectralAir } from '../life/minorAspects/spectralAir';
import {
  ancientBonePileName,
  bonePileName,
  shanluFoothillsName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../locations/locationNames';
import { domainOfGhouls } from '../locations/soulShard/domainOfGhouls';
import { boneWitch } from '../monsters/soulshard/ghoul/boneWitch';
import { buddingGuimancer } from '../monsters/soulshard/ghoul/buddingGuimancer';
import { profaneLich } from '../monsters/soulshard/ghoul/profaneLich';
import { spectralThanaturge } from '../monsters/soulshard/ghoul/spectralThanaturge';
import { bossStage } from './roomDefs/stageHelpers';

export const ghoulShardKey = 'ghoulShard';

const thresholdEvent1: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `Space twists around you before a cacophony of conversational noise suddenly erupts around you. You find yourself standing outside an imposing office marked with the familiar sigils of the grand noble houses. Two individuals are standing on the front steps, speaking solemnly as your hearing returns and you pick up on what they are saying.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [nobleEnforcerFemale.name],
      right: [nobleEnforcerMale2.name],
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'angry',
      nameOverride: tr('???', {}, 'characterName'),
      text: '"These minor sects are getting bold. How dare they advance foolishly, defying the command of the noble houses? Claiming that we suppress the masses, and that they are just trying to ascend to glory like any other? How laughable, they don\'t know their actions damn us all, and still proclaim righteousness."',
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'weary',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"Every year the reports increase, fools who don't know what they've done, blinded by their ignorance." She sighs and kicks the dirt a bit before looking up at the man next to her. "What about you, I heard you've been working hard to get a foothold for your family, any success?"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale2.name,
      pose: 'weary',
      text: `"Well, you've put me in quite the spot... I don't want to rile you up further, but since you've asked... Yes."`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'weary',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"No, another one? So soon after the last example...?" The woman sighs and you watch her stress worn face fall just that little bit further.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale2.name,
      pose: 'weary',
      text: `"I can hardly feel much joy as well... It was a truly huge contribution and my family could very well be elevated above all but the grand three. But the cost of such a find... How could all six of the elders of the Starry Fate sect have broken through at once?"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'worried',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"You said.... <i>six</i>?? What demonic path have they followed for such a tiny sect to acheive this?! Even for the Gian and their vast stores it would prove impossible to support six at once!"`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `The scene ripples and you fall backwards flipping through twisted space before landing on soft grass far from any city.`,
    },
    {
      kind: 'location',
      location: shanluFoothillsName,
    },
    {
      kind: 'text',
      text: `You look around to find four enforcers surrounding a tiny cage. Within are 6 old men crammed in, with barely any space to move.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [nobleEnforcerFemale.name, nobleEnforcerMale2.name],
      right: [nobleEnforcerMale.name, nobleEnforcerFemale2.name],
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale.name,
      pose: 'stern',
      text: `"Your ignorance fed your greed, and your overconfidence told you that we wouldn't be able to do anything once you broke through? Truly a comical sight seeing all of you packed in there. Does it feel real yet?"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale2.name,
      pose: 'stern',
      text: `"Stop prodding them already, they can't even speak with how thoroughly they've been sealed, so why bother provoking them. Let's just hurry this up. None of us have any idea how much of an impact their shattering will have on the surroundings, so let's take some precautions."`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      nameOverride: tr('???', {}, 'characterName'),
      text: `"Let me, I'll make it deep. We don't want whatever freak spawns they started making climbing out and threatening anyone."`,
    },
    {
      kind: 'setCharacter',
      character: nobleEnforcerFemale.name,
    },
    {
      kind: 'text',
      text: `You watch as the woman slowly rises into the air and lifts a sword just as tall as herself above her head. She calms her breathing and tightens her grip on the sword. As she does you can feel qi being pulled in towards her at an astonishing rate. The intensity only continues to climb until the qi even begins to condense somewhat while streaking across the sky into the sword.`,
    },
    {
      kind: 'text',
      text: `When the sword is glowing incandescently, an unthinkable amount of qi contained within it, she roughly swings it down at the earth. The resulting sword strike flies eerily silent before colliding with the ground resulting in a blast that sweeps the landscape flat. The sword swipe shoots deep into the earth in just a moment before exploding, blasting out a massive crater that stretches down for miles.`,
    },
    {
      kind: 'text',
      text: `Your vision begins to fade and distort once more. As it does you watch the woman slowly drift down while casting glares toward the despondent caged men.`,
    },
  ],
};

const thresholdEvent2: GameEvent = {
  location: ancientBonePileName,
  steps: [
    {
      kind: 'text',
      text: `Your vision starts folding in on itself until you fall into an abysslike darkness. You blink rapidly while looking around and your eyes slowly adjust to your surroundings.`,
    },
    {
      kind: 'text',
      text: `Surrounded by bones and an uncomfortable qi, your acclimated eyes reveal more and more until you spot a female cultivator crouched some distance away.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      nameOverride: tr('???', {}, 'characterName'),
      text: `"Hmm... The formations are still functioning, and the channels are flawless... What is going on?"`,
    },
    {
      kind: 'text',
      text: `You continue to watch as she flies back and forth uncovering a concealed array node, assessing it, and flying off to the next one. With each node passed her expression drops further and further.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'worried',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"At this rate the whole array will burn out... At this rate these beasts will proliferate faster and faster... I must report this immediately!"`,
    },
    {
      kind: 'text',
      text: `Your vision starts spinning as you watch her stand and shoot off into the distance.`,
    },
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `The space around you coalesces and you find yourself in an imposing room. Looking out the windows you recognize it to be extremely similar to ${shenHendaCityName}.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [nobleEnforcerFemale.name],
      right: [nobleEnforcerMale.name],
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'worried',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"Yes... Yes, all nodes were accounted for and the channels were pristine. I checked all of them and they are reaching a point where qi density burnout is imminent. If we don't do something then within a few years the formations will fail completely."`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale.name,
      pose: 'weary',
      text: `The man sighs while flipping through some notes before speaking solemnly. "It is as we feared, we were overconfident to think we could inscribe something to contain that vast of an undertaking..."`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale.name,
      text: `He stands and walks around the desk and hands a paper to the woman. "Thank you for the report, it has been decided that we must handle it as if it's the worst case. The houses have collectively decided on this posting. I wasn't sure who to send, but you've always been proactive about this case, so I hope you won't decline."`,
    },
    {
      kind: 'text',
      text: `You watch the woman fall silent as she stares dumbfounded at the paper. Peering over her shoulder you realize it is similar to a military assignment document. Whoever receives it would spend the following decades personally culling the beasts within the pit, while laying more formations to send the excess qi deeper into the earth.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale.name,
      pose: 'stern',
      text: `"This isn't a permanent post by the way, have no fear. We do need someone skilled enough to at least start the work however... Given you were also the one to carve out the chasm, we hope for you to take some responsibility."`,
    },
    {
      kind: 'text',
      text: `Watching the woman's expression you can tell she was dejected but understanding. At least, until the final statement left the man's lips. A flash of disbelief and rage appear, before she hurriedly hides it with a bow.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'worried',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"Ahh... Y-Yes, I humbly accept this role... About how long will I be stationed there?"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale.name,
      text: `"Well let's just worry about that later, we can slowly handle the details. In the meantime you should head back, I'll send someone with the formation designs shortly. Ah! Speaking of, take solace, the faster you set those up, the faster I can have you transferred back. A gift for your hard work."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `You watch the woman become resigned to her fate, touting an expression full of discontentment. The world slowly begins to spin and you are pulled from the vision.`,
    },
  ],
};

const thresholdEvent3: GameEvent = {
  location: bonePileName,
  steps: [
    {
      kind: 'text',
      text: `Space twists and you find yourself looking up at the night sky, with towering dirt and stone walls on all sides. You are laying flat on the ground feeling the cold stone chilling your back. Looking around you see countless bones from all matter of creature and man accumulated around you.`,
    },
    {
      kind: 'text',
      text: `You sit up and notice a woman not far away in a similar state to you. As you stand you hear the sound of a scream echo down from above, followed by a sickening crunch not far away. Shocked, you turn and find that a man, or what was a man, landed no more than a few feet away.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'weary',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"Another one... this one too was only <rlm>Pillar Creation</rlm> as well..." You turn and inspect the man and realize she's right. In that short span of time she ascertained his level. As if in a trance she continues with a voice tinged with despair. "This... this isn't what was supposed to happen..."`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'worried',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"I thought it was madmen rambling, a final attempt to be spared after cast within... But even from the first oddity I knew... They were all sealed just the same as the sinners, but they were <rlm>Core Formation</rlm>, <rlm>Pillar Creation</rlm>..."`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'sad',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"At first I was simply upset because their deaths released more qi I had to clean up... But as the sinners stopped being sent, and these low level cultivators took their place I realized something had changed. The purpose.... changed..."`,
    },
    {
      kind: 'text',
      text: `You approach the woman and you see barely a shadow of the woman she was previously. Her eyes completely bloodshot, her cheeks sunken, and skin completely devoid of color. Just as you are speculating how severe her condition is, she rolls over and crawls to the mess that landed nearby.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      nameOverride: tr('???', {}, 'characterName'),
      text: `"As expected... Another of the bestowed qither sources the house gives to their talents." She curls up and clutches her knees shaking as if crying, and yet no tears stain her face.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'sad',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"They were telling the truth... All those thrown in died with dense killing intent, blaming their competitors... A kidnapping before being sealed, a lover's invite before being crippled and thrown in, even a young boy's master told him to arrive here for a rare treasure, only to be cast in like waste..."`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'weary',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"What... what am I doing here anymore... This sickening practice, this jealousy... this can't go on." With each passing word her voice regains a bit of power before she snaps her head up and looks at the man's remains.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemale.name,
      pose: 'worried',
      nameOverride: tr('???', {}, 'characterName'),
      text: `"Perhaps... No, no I can't... If I do, I'll be no better than those who are destined for this place." She pauses, her eyes shaking as she continues staring at the corpse. "But... They've strayed, someone needs to correct this path, and it isn't like <i>I</i> have unstable foundations. There is a good chance I could survive..."`,
    },
    {
      kind: 'text',
      text: `As the woman's deranged mumblings slowly grow quieter and quieter, the world begins to shimmer. You slowly see everything fade to black just as you see her approach the corpse once more.`,
    },
  ],
};

const thresholdEvent4: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `Your vision twists and you are plunged into blackness. A pinpoint of light appears and expands rapidly revealing an imposing room ordained with the nobles' insignias. The dense pressure of a <rlm>Life Flourishing</rlm> cultivator presses down universally around you.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [nobleEnforcerFemaleLF.name],
      right: [nobleEnforcerMale.name],
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale.name,
      pose: 'afraid',
      text: `"Y-y-you.. what have you done?! Are you crazy? You know better than anyone what they do to people who break through!"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemaleLF.name,
      pose: 'stern',
      text: `"That's something you don't need to concern yourself over. Now. Before I do anything I may regret, I'll ask some questions, and you'll answer them. Understand?"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale.name,
      pose: 'afraid',
      text: `"W-what do you think you're doing? I-if you try anything I'll call enforcers to restrain you immediately! If you stop here I'll let you flee, I won't tell anyone!"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemaleLF.name,
      pose: 'stern',
      text: `"So you don't understand then. Nobody will be coming. I've already subdued all the enforcers currently in the capital. I've been holding back because you were just as passionate as I was when this started, but you've changed. Now sit down and answer my questions."`,
    },
    {
      kind: 'text',
      text: `The man's face is a combination of shock, disbelief, and terror. He slowly stumbles and sinks back into his chair and the woman continues to glare down at him before continuing to speak.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemaleLF.name,
      pose: 'stern',
      text: `"There have been disappearances in the city. Men and women, clearly at a cultivation stage that doesn't warrant exile into the pit, and yet the occurences only continued to climb. Did you know of this?"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale.name,
      text: `"What nonsense... I wou-"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemaleLF.name,
      pose: 'stern',
      text: `The woman drastically increases the pressure, shoving the man deeper into his seat. "Did you or did you not know of this?"`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerMale.name,
      pose: 'afraid',
      text: `"I-I-I... I'm so-sorry, they threatened me, no they threatened my family, a-and uhm, also my parents!"`,
    },
    {
      kind: 'text',
      text: `The energy takes a dark turn, exploding further and unrestrained. From behind the woman a manifestation of a ${profaneLich.name} appears and grabs the man in the chair. Slowly the creature tightens it's grip, contorting the man to the brink before he bursts apart!`,
    },
    {
      kind: 'setCharacter',
      character: nobleEnforcerFemaleLF.name,
    },
    {
      kind: 'text',
      text: `The woman continues to breath heavily, barely reeling in the raging fury within her. The qi ripples exude fiercely from her, shaking the entire building and throwing all the paper within into the air. As time passes, she slowly manages to calm herself down before staring blankly at the mess that the man became.`,
    },
    {
      kind: 'speech',
      character: nobleEnforcerFemaleLF.name,
      pose: 'stern',
      text: `"What could possibly be worth betraying the world like this... Has everyone just accepted the end...?"`,
    },
    {
      kind: 'text',
      text: `The manifestation fades from behind the woman, and your vision begins to blur. In the final moments you see a group of elders burst in and force the woman to her knees.`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'location',
      location: bonePileName,
    },
    {
      kind: 'text',
      text: `Your sight slowly returns and you see that you've returned to the ${bonePileName}. The woman who just caused the scene in the city is kneeling on the ground with nails driven into her forehead, back, and dantian. Three decrepit old men surround her, exuding deathly qi, almost as dense as the ${bonePileName}'s inherent death qi.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [genericOldMan.name],
      right: [genericOldMan2.name, genericOldMan5.name],
    },
    {
      kind: 'speech',
      character: genericOldMan.name,
      pose: 'stern',
      nameOverride: tr('Gian Ancestor', {}, 'characterName'),
      text: `"Losing your mind, murdering your colleague, and breaking through to <rlm>Life Flourishing</rlm>. You've pushed the world one step closer to damnation. You have committed acts so egregious that we will henceforth seal you down here until your fracturing."`,
    },
    {
      kind: 'speech',
      character: genericOldMan2.name,
      pose: 'stern',
      nameOverride: tr('Jinshu Ancestor', {}, 'characterName'),
      text: `"Had you simply reported the offenses this would have been resolved cleanly, yet you took it upon yourself to make the worst choice at every turn. Us old men are astounded at how foolish you are."`,
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      nameOverride: tr('Gian Ancestor', {}, 'characterName'),
      text: `"And your breakthrough will only extend your suffering. With the state you left this pit, we can't even permit your execution, lest it overpower the already strained formations. You will continue being a problem now, and even after your passing! How insidious!"`,
    },
    {
      kind: 'text',
      text: `You watch the woman's blank expression, lamenting the false charges that continue to pile onto her. Yet despite her fierce resolve in the city, she has seemingly completely broken down between then and now.`,
    },
    {
      kind: 'text',
      text: `The space behind the woman starts to ripples, as if someone or something is trying to appear behind her. Whatever seal has been inflicted on the woman has also succeeded in preventing her manifestations from appearing alongside her.`,
    },
    {
      kind: 'speech',
      character: genericOldMan.name,
      pose: 'smug',
      nameOverride: tr('Gian Ancestor', {}, 'characterName'),
      text: `"It's no use, you freakish abomination. Patiently wait for her passing. If you are lucky, you won't be destroyed in her fracturing and may have a chance at life after her." The man smirks before continuing under his breath. "Not like we'd let you, though."`,
    },
    {
      kind: 'text',
      text: `With the deed done, the sinner sealed, banished, and non-responsive, the three elders give one final look at the woman before flying up and out of the pit. Your final scenes as the vision fades is of the blank stare the woman affixes on your location just before vanishing.`,
    },
  ],
};

export const ghoulShardConfig: SoulShardDelveConfig = {
  key: ghoulShardKey,
  location: domainOfGhouls.name,
  thresholdEvents: [thresholdEvent1, thresholdEvent2, thresholdEvent3, thresholdEvent4],
  rechargeMonths: 6,
  monsters: {
    mob: [boneWitch, spectralThanaturge],
    elite: [buddingGuimancer],
    boss: [profaneLich],
  },
  boss: {
    name: 'ProfaneLich',
    displayName: tr('Profane Lich', {}, 'delveRoom'),
    description: 'Defeat the original consciousness bound within this shard.',
    stages: [bossStage()],
  },
  intensityRewards: [
    {
      intensity: 40,
      minorAspectId: spectralAir.id,
    },
    {
      intensity: 80,
      physicalStat: 'eyes',
      amount: 2,
    },
    {
      intensity: 120,
      reward: {
        name: frigidSoulPillRecipe.name,
      },
    },
    {
      intensity: 160,
      reward: {
        name: boneThroneRecipe.name,
      },
    },
  ],
};
