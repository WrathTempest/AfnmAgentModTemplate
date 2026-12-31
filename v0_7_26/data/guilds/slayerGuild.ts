import { Guild } from '../../types/guild';

import background from '../../assets/guilds/immortalFangSocietyBg.png';
import icon from '../../assets/ui/location/buildings/immortal-fang-society.png';
import largeIcon from '../../assets/guilds/immortal-fang-society-large.png';
import { immortalFangSocietyName } from '../locations/locationNames';
import { lenYueying } from '../characters/lenYueying';
import { trialOfNineFangs } from '../quests/immortalFangSociety/promotion/trialOfNineFangs';
import { regenPillSMap } from '../items/pills/combatPills/regenPill';
import { innerFuryPillSMap } from '../items/pills/combatPills/innerFuryPill';
import { impactDriver } from '../techniques/none/immortalFang/rank1/impactDriver';
import { healingSwarm } from '../techniques/none/immortalFang/rank1/healingSwarm';
import { shieldReinforcer } from '../techniques/none/immortalFang/rank1/shieldReinforcer';
import { qiVialIII, qiVialIV, qiVialVI } from '../items/concoctions/qiVial';
import { blueprintMap } from '../items/blueprints/blueprints';
import { qiVialRoomIV, qiVialRoomV, qiVialRoomVI } from '../house/qiVialRoom';
import { rank1 } from '../quests/immortalFangSociety/tasks/rank1';
import {
  realmHuntersRegaliaIIIRecipe,
  realmHuntersRegaliaIVRecipe,
} from '../items/recipes/clothing/realmHuntersRegaliaRecipe';
import {
  vialReplenishmentTalismanIV,
  vialStorageTalismanIII,
  vialStorageTalismanIV,
} from '../items/talisman/vialStorageTalisman';
import { thirdFangSpearRecipe } from '../items/recipes/artefact/thirdFangSpearRecipe';
import { immortalFangSecretary } from '../characters/immortalFangSecretary';
import { genericMaleCultivator3 } from '../characters/genericMaleCultivator3';
import { firstToFourth } from '../quests/immortalFangSociety/promotion/firstToFourth';
import { secondToThird } from '../quests/immortalFangSociety/promotion/secondToThird';
import { rank2 } from '../quests/immortalFangSociety/tasks/rank2';
import { breakerMalletRecipe } from '../items/recipes/artefact/breakerMalletRecipe';
import { envelopingShield } from '../techniques/none/immortalFang/rank2/envelopingShield';
import { reutiliseVials } from '../techniques/none/immortalFang/rank2/reutiliseVials';
import { shatterBlast } from '../techniques/none/immortalFang/rank2/shatterBlast';
import { realmbreakerCoreMap } from '../items/material/realmbreakerCore';
import { rank3 } from '../quests/immortalFangSociety/tasks/rank3';
import { qiVialV } from '../items/concoctions/qiVial';
import {
  vialStorageTalismanV,
  vialReplenishmentTalismanV,
} from '../items/talisman/vialStorageTalisman';
import { realmHuntersRegaliaVRecipe } from '../items/recipes/clothing/realmHuntersRegaliaRecipe';
import { heavensGuardianArrayRecipe } from '../items/recipes/artefact/heavensGuardianArrayRecipe';
import { cascadeProtocol } from '../techniques/none/immortalFang/rank3/cascadeProtocol';
import { failsafeProtocol } from '../techniques/none/immortalFang/rank3/failsafeProtocol';
import { perfectPreparation } from '../techniques/none/immortalFang/rank3/perfectPreparation';
import { realmbreakerMapByRealm } from '../items/localMaps/localMaps';
import { fangToken } from '../items/tokens/fangToken';
import { rank4 } from '../quests/immortalFangSociety/tasks/rank4';
import { thirdToFourth } from '../quests/immortalFangSociety/promotion/thirdToFourth';
import {
  vialReplenishmentTalismanVI,
  vialStorageTalismanVI,
} from '../items/talisman/vialStorageTalisman';
import { reciprocalCirculation } from '../techniques/none/immortalFang/rank4/reciprocalCirculation';
import { fractureInjection } from '../techniques/none/immortalFang/rank4/fractureInjection';
import { contingencyBulwark } from '../techniques/none/immortalFang/rank4/contingencyBulwark';

export const slayerGuild: Guild = {
  name: immortalFangSocietyName,
  description:
    'The elite cultivators of the Immortal Fang Society stand vigilant against monstrous threats that breach the barriers between realms, their legendary fang techniques capable of subduing even ascended beasts. Within these halls, members hone their unique abilities and plan perilous hunts, each mission an opportunity to protect the mundane world and push themselves to greater heights of power.',
  icon: icon,
  largeIcon,
  image: background,
  backgroundLocation: immortalFangSocietyName,
  screenEffect: 'dust',
  ranks: {
    0: '<i>Aspirant</i>',
    1: 'Fang Initiate',
    2: 'Mist Walker',
    3: 'Void Striker',
    4: "Heaven's Fang",
  },
  token: fangToken,
  rankShop: {
    1: [
      {
        name: regenPillSMap.qiCondensation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: innerFuryPillSMap.qiCondensation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: impactDriver.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: healingSwarm.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: shieldReinforcer.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: qiVialIII.name,
        stacks: 20,
        tokenCost: 1,
      },
      {
        name: realmHuntersRegaliaIIIRecipe.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: vialStorageTalismanIII.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: thirdFangSpearRecipe.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: realmbreakerMapByRealm.qiCondensation.name,
        stacks: 5,
        tokenCost: 1,
      },
    ],
    2: [
      {
        name: blueprintMap[qiVialRoomIV.name].name,
        stacks: 1,
        tokenCost: 9,
      },
      {
        name: vialStorageTalismanIV.name,
        stacks: 1,
        tokenCost: 9,
        hiddenPotential: 4,
      },
      {
        name: vialReplenishmentTalismanIV.name,
        stacks: 1,
        tokenCost: 6,
      },
      {
        name: qiVialIV.name,
        stacks: 20,
        tokenCost: 1,
      },
      {
        name: regenPillSMap.coreFormation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: innerFuryPillSMap.coreFormation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: realmHuntersRegaliaIVRecipe.name,
        stacks: 1,
        tokenCost: 6,
      },
      {
        name: breakerMalletRecipe.name,
        stacks: 1,
        tokenCost: 9,
      },
      {
        name: envelopingShield.name,
        stacks: 1,
        tokenCost: 9,
      },
      {
        name: reutiliseVials.name,
        stacks: 1,
        tokenCost: 9,
      },
      {
        name: shatterBlast.name,
        stacks: 1,
        tokenCost: 9,
      },
      {
        name: realmbreakerCoreMap.qiCondensation.name,
        stacks: 3,
        tokenCost: 1,
      },
      {
        name: realmbreakerMapByRealm.coreFormation.name,
        stacks: 5,
        tokenCost: 6,
      },
    ],
    3: [
      {
        name: blueprintMap[qiVialRoomV.name].name,
        stacks: 1,
        tokenCost: 20,
      },
      {
        name: vialStorageTalismanV.name,
        stacks: 1,
        tokenCost: 20,
        hiddenPotential: 5,
      },
      {
        name: vialReplenishmentTalismanV.name,
        stacks: 1,
        tokenCost: 20,
        hiddenPotential: 5,
      },
      {
        name: qiVialV.name,
        stacks: 30,
        tokenCost: 1,
      },
      {
        name: regenPillSMap.pillarCreation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: innerFuryPillSMap.pillarCreation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: realmHuntersRegaliaVRecipe.name,
        stacks: 1,
        tokenCost: 15,
      },
      {
        name: heavensGuardianArrayRecipe.name,
        stacks: 1,
        tokenCost: 20,
      },
      {
        name: realmbreakerCoreMap.coreFormation.name,
        stacks: 3,
        tokenCost: 1,
      },
      {
        name: cascadeProtocol.name,
        stacks: 1,
        tokenCost: 20,
      },
      {
        name: failsafeProtocol.name,
        stacks: 1,
        tokenCost: 20,
      },
      {
        name: perfectPreparation.name,
        stacks: 1,
        tokenCost: 20,
      },
      {
        name: realmbreakerMapByRealm.pillarCreation.name,
        stacks: 5,
        tokenCost: 15,
      },
    ],
    4: [
      {
        name: blueprintMap[qiVialRoomVI.name].name,
        stacks: 1,
        tokenCost: 30,
      },
      {
        name: vialStorageTalismanVI.name,
        stacks: 1,
        tokenCost: 30,
        hiddenPotential: 6,
      },
      {
        name: vialReplenishmentTalismanVI.name,
        stacks: 1,
        tokenCost: 30,
        hiddenPotential: 6,
      },
      {
        name: qiVialVI.name,
        stacks: 40,
        tokenCost: 1,
      },
      {
        name: regenPillSMap.lifeFlourishing.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: innerFuryPillSMap.lifeFlourishing.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: realmbreakerCoreMap.pillarCreation.name,
        stacks: 3,
        tokenCost: 1,
      },
      {
        name: reciprocalCirculation.name,
        stacks: 1,
        tokenCost: 30,
      },
      {
        name: fractureInjection.name,
        stacks: 1,
        tokenCost: 30,
      },
      {
        name: contingencyBulwark.name,
        stacks: 1,
        tokenCost: 30,
      },
      {
        name: realmbreakerMapByRealm.lifeFlourishing.name,
        stacks: 5,
        tokenCost: 25,
      },
    ],
  },
  rankQuests: {
    1: [
      ...rank1.map((e) => ({
        quest: e.name,
        condition: '1',
      })),
    ],
    2: [
      ...rank2.map((e) => ({
        quest: e.name,
        condition: '1',
      })),
    ],
    3: [
      ...rank3.map((e) => ({
        quest: e.name,
        condition: `1`,
      })),
    ],
    4: [
      ...rank4.map((e) => ({
        quest: e.name,
        condition: '1',
      })),
    ],
  },
  reputationToPromote: {
    0: 0,
    1: 10,
    2: 10,
    3: 15,
    4: 15,
    5: 15,
  },
  promotionQuests: {
    0: {
      title: 'Joining the Fang',
      steps: [
        {
          kind: 'text',
          text: 'The great halls of the Immortal Fang Society are a sight to behold, the grandeur of the architecture and the opulence of the decor a testament to the power and prestige of the society. Figures of power stride here and there, the pressure from their cultivation pounding down upon you like a physical force.',
        },
        {
          kind: 'text',
          text: 'Then, a power greater than even those slams into you. Turning, you see a group of figures approaching, their faces hidden behind masks of silver and jade. Just as they are about to pass you, the leader of the group halts, raising a hand and turning towards you. For a moment, they cock their head, then gesture at the others, the group dispersing in moments.',
        },
        {
          kind: 'text',
          text: 'With careful precision, the figure reaches up and removes the mask to reveal a handsome young face behind. A face that radiates with power.',
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'smug',
          text: `"You. There is something..." He sniffs deeply, eyes fluttering closed for a moment. "The firmament. You have been touched." Shuddering, his gaze focuses back upon you, his eyes blazing with an inner fire that chills you to the bone. "What are you doing here?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I want to join the society."`,
              children: [
                {
                  kind: 'speech',
                  character: lenYueying.name,
                  pose: 'smug',
                  text: `A wolfish grin spreads across his face. "And so you shall. You will join us, you will fight, and you will crush those who seek to break our world." He points a finger at you. "With that touch of the heavens upon you, you can do naught else."`,
                },
              ],
            },
            {
              text: `"Just looking around."`,
              children: [
                {
                  kind: 'speech',
                  character: lenYueying.name,
                  pose: 'smug',
                  text: `A wolfish grin spreads across his face. "Wrong. Fate has brought you here, to the heart of the Fang. You will join us, you will fight, and you will crush those who seek to break our world." He points a finger at you. "With that touch of the heavens upon you, you can do naught else."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          text: `"Go to the halls, undergo the Trial of Nine Fangs. If you have truly come into that power you hold, then you will emerge victorious." He begins to turn away, then pauses, looking back over his shoulder. "And if you do not, then you will be crushed beneath the weight of your own ambition."`,
        },
        {
          kind: 'text',
          text: 'With that, he turns and strides away, leaving you standing in the great hall of the Immortal Fang Society, the eyes of the assembled elite upon you.',
        },
        {
          kind: 'quest',
          quest: trialOfNineFangs.name,
        },
      ],
    },
    1: {
      title: 'Blood and Beasts',
      steps: [
        {
          kind: 'speech',
          character: immortalFangSecretary.name,
          pose: 'smiling',
          text: `"Hey, {forename}! Get over here!" Comes a shout as you enter the grand halls of the Immortal Fang Society. You turn to see the secretary waving you over, a grin on her face. "The First Fang is doing a talk, it's about time you joined in. Come on."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What sort of talk?"`,
              children: [
                {
                  kind: 'speech',
                  character: immortalFangSecretary.name,
                  text: `"Well it hardly matters, does it. It's the <i>First Fang</i>. You should be there." She gives you a shove towards the door. "Now move, we're going to be late!"`,
                },
              ],
            },
            {
              text: `"Lead on."`,
              children: [],
            },
          ],
        },
        {
          kind: 'text',
          text: 'Together, you slip through a door adjoining the main hall and into a large circular antechamber. The room is filled with the elite of the elite, the qi thick in the air. At the center of the room stands the First Fang, a quiet power radiating from him that makes your skin crawl.',
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'smiling',
          text: `"Welcome, brothers and sisters of the Fang." His voice is deep, resonant, and it fills the room. "Some of you are new, some old. But all of you are here for the same reason. To protect the world from the beasts that would tear it asunder."`,
        },
        {
          kind: 'setMultiCharacter',
          left: [lenYueying.name],
          right: [genericMaleCultivator3.name],
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'smiling',
          text: `"Now, the beasts. Their drive, and what we know. That which was found by our-" A loud groan rumbles through the room from a full half of the audience, cutting off his words. Immediately he grins and raises a hand, the sound dying away. "Yes, yes. I know. Some of you have heard this before."`,
        },
        {
          kind: 'speech',
          character: genericMaleCultivator3.name,
          pose: 'shouting',
          text: `"Like a thousand times boss!"`,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'stern',
          text: `"And you will listen to it a thousand times more, as that means you have achieved our core tenet. To..." He pauses for a moment, raising an expectant hand. A moment later, the room echoes with the words of the assembled elite. "<b>Stay Alive</b>."`,
        },
        { kind: 'clearCharacter' },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'pointing',
          text: `"Exactly!" He says, punctuating the words with a thrust of his finger. "Now, to let those who haven't heard this before learn, shut up."`,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          text: `"Now, the beasts. Most think they are mindless, nothing more than animals granted power from their birth, without sense and without knowledge. <i>We know better</i>. Yes, some may be dumb, but there are a few that have true cunning, true drive. True power."`,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'stern',
          text: `"I say this, because I see many of you lack the respect for their strength. You think them nothing, and so you are caught off guard when they strike. You think them weak, and so you are caught off guard when they fight. You think them beneath you, until they stand over your lifeless corpse, growing stronger by consuming everything you are."`,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          text: `"The lowlier the origins they rose from, the more dangerous they are. For humble beginnings mean they have had to fight for every scrap of power they have. And they will fight to keep it. Fear not the beast born of the seventh realm, radiant with power and glory. Fear the beast that rose from the first."`,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'pointing',
          text: `"I have reports of a Ratascar Realmbreaker, on the outskirts of the boiling lake. It is said that is has begun on forming a core, wields qi droplets, and has a cunning that has allowed it to evade capture for weeks. It is unspeakably dangerous, and it must be stopped. This task is for the Fang Initiates. Remember our tenets, and bring me its head."`,
        },
        {
          kind: 'quest',
          quest: firstToFourth.name,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          text: `"For the rest of you, a Linghun Torchbearer Realmbreaker is ravaging the edges of the Northern Wastes. You all know what it means. Work together, and keep safe. And remember, <b>Stay Alive</b>."`,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'stern',
          text: `"Dismissed!"`,
        },
      ],
    },
    2: {
      title: 'Ascension to the Void',
      steps: [
        {
          kind: 'speech',
          character: immortalFangSecretary.name,
          pose: 'smiling',
          text: `"Well, well. Look who's made quite the name for themselves." The secretary grins as you approach her desk. "A horde of Core Formation realmbreakers stopped in their tracks. That's impressive work, even for a Mist Walker. And that draws attention."`,
        },
        {
          kind: 'speech',
          character: immortalFangSecretary.name,
          text: `"The First Fang has been asking about you specifically. Something about 'cascading manifestations' and 'fundamental threats'. We've gotten disturbing reports from the Valley of Hungry Souls, spirit beasts appearing in unprecedented numbers. He thinks you might be ready to understand what's really happening."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What does he want with me?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: immortalFangSecretary.name,
          pose: 'smiling',
          text: `"Promotion, from the sound of it. Void Striker rank. But this isn't just about fighting stronger beasts." Her expression grows serious. "He wants you to understand the true nature of what we're facing. The source of it all."`,
        },
        {
          kind: 'speech',
          character: immortalFangSecretary.name,
          text: `"This investigation is different from anything we've done before. Start by checking out the disturbances at the Valley of Hungry Souls, that's where the reports are coming from. You'll need to understand the enemy before you can truly defeat it." She pauses. "The First Fang believes this knowledge will either make you one of our most valuable Void Strikers... or drive you to despair. Good luck."`,
        },
        {
          kind: 'quest',
          quest: secondToThird.name,
        },
      ],
    },
    3: {
      title: 'The Hollow Realms',
      steps: [
        {
          kind: 'speech',
          character: immortalFangSecretary.name,
          text: `The secretary catches you before you reach her desk. "There you are. The First Fang asked for you. He's in his office, and he told me not to send anyone else in until you come out."`,
        },
        {
          kind: 'text',
          text: "You follow the corridor behind the secretary's desk to Len Yueying's office. Bundles of patrol reports cover his desk and the chair opposite it. More have been stacked on the floor against the wall, their paper seals marked with dates from the last few months.",
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          text: `Len lifts the bundled reports from the chair and sets them beside his desk. "Close the door. Sit."`,
        },
        {
          kind: 'text',
          text: 'You lower yourself into a chair, careful not to knock the piles of papers filling the floor.',
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'pointing',
          text: `"So, our Void Striker. Been putting on an impressive display, I hear." He gestures at a pile of papers covered with a dense scrawl. "That stack there? That's you. Well done."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Thank you, First Fang"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'smiling',
          text: `"Eh, no need for that. Call me Len. You are more than strong enough to be my equal. No, I asked you here to talk to you."`,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'shrugging',
          text: `He sits back in his chair, eyes going to the ceiling. "You've been fighting the realmbreakers a while now. What have you noticed about them?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"They are nothing but beasts"`,
              children: [
                {
                  kind: 'speech',
                  character: lenYueying.name,
                  text: `"True, to an extent. Limited. Some would say mindless. Controlled by base desires, rage, and hate. But no less dangerous for it. Remember that."`,
                },
              ],
            },
            {
              text: `"There seems to be an endless number"`,
              children: [
                {
                  kind: 'speech',
                  character: lenYueying.name,
                  pose: 'sad',
                  text: `"That is sadly true. As long as the spirit beasts come, as long as the soul shards remain, there will be realmbreakers. The qi of our world... it makes it inevitable. It has a touch of transformation. The influence of the firmament."`,
                },
              ],
            },
            {
              text: `"They are stronger than I expected"`,
              children: [
                {
                  kind: 'speech',
                  character: lenYueying.name,
                  text: `"Yes. Such is their nature. Those who survive, no, thrive to become realmbreakers are the strongest of their species. Born with an unnatural affinity. One could even argue that you and I are a similar sort."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'smug',
          text: `"You are right. But also missing one detail. They are growing. Year on year, century on century, their numbers grow. Beyond even that which one would expect from the increasing waves of beasts. Something is strengthening them."`,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'worried',
          text: `"What that is... That much is unclear. But nonetheless people like you, me, and all our comrades in Fang are needed more than ever. Without us, I fear our world may eventually be overrun."`,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'weary',
          text: `He sighs, before pulling out a map. "There is a beast reported out here, in the Buzzing Ruins. It has slain nearly three dozen core formation cultivators so far. Destroy it. We need those men and women if we are to survive."`,
        },
        {
          kind: 'quest',
          quest: thirdToFourth.name,
        },
        {
          kind: 'speech',
          character: lenYueying.name,
          pose: 'smiling',
          text: `"Good luck. And stay alive."`,
        },
      ],
    },
  },
};
