import { LocationEvent } from '../../types/location';
import { genericGuard } from '../characters/genericGuard';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMaleCultivator3 } from '../characters/genericMaleCultivator3';
import { genericWoman7 } from '../characters/genericWoman7';
import { heXiaobo } from '../characters/heXiaobo';
import { pengFu } from '../characters/pengFu';
import { shenHendaGuard } from '../characters/shenHendaGuard';
import { weakOldMan5 } from '../characters/weakOldMan5';
import { crimsonDewFlower } from '../items/material/crimsonDewFlower';
import { moonmeldDistillation } from '../items/material/moonmeldDistillation';
import { pressureEssenceCrystal } from '../items/material/pressureEssenceCrystal';
import { voidLotus } from '../items/material/voidLotus';
import { zongshiIngot } from '../items/material/zongshiIngot';
import {
  northernWastesName,
  shanluFoothillsName,
  shenHendaCityName,
} from '../locations/locationNames';
import {
  bothNoblesExposed,
  heXiaboChosen,
  merchantHarassed,
  nobleRepeatableMonth,
  nobleRivalsEncountered,
  pengFuChosen,
  womanAbducted,
} from './encounterFlags';

//two lesser noble rivals fighting as soon as you arrive
export const mausoleumNobleRivalsEncounter: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Shortly after walking through the gates, you notice a team of guards rushing past you towards the gate you just entered from.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Return to the gate and end the fight.`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'location',
              location: shanluFoothillsName,
            },
            {
              kind: 'text',
              text: `The two nobles exchange techniques outside the gate. You step between them. Both techniques collapse against your skin, leaving heat on one sleeve and frost on the other. The nobles land several paces apart and drop to their knees.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'bowing',
              text: `The guard captain salutes you, then points through the gate. "You will enter separately, give your names to the registrar, and pay for every stone you damaged."`,
            },
            {
              kind: 'flag',
              flag: nobleRivalsEncountered,
              value: '1',
              global: true,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `Follow behind to see what's going on.`,
          children: [],
        },
        {
          text: `Ignore them.`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'location',
      location: shanluFoothillsName,
    },
    {
      kind: 'text',
      text: `Returning to the gate just after the guards arrive, you see the cause of the commotion. Two well dressed cultivators already engaged in short exchanges of combat, just outside the walls of the city.`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'shouting',
      text: `"Stop this instant! You dare cause a disturbance here of all places?"`,
    },
    {
      kind: 'text',
      text: `The two cultivators separate and look over, and you catch a hint of displeasure in their eyes before returning to normal.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      pose: 'bowing',
      text: `"Pardon my rudeness, but I just couldn't let what this nobody said slide. For such an upright noble house as mine to be besmirched by him was an affront to my honor and the dignity of my family as a whole."`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'smug',
      text: `"Oh <i>please</i>. Your house being upright is as likely as a garden herb gaining sentience! I only spoke the truth when I saw your despicable figure appear before one so honest as myself."`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'stern',
      text: `"Break it up already. You've done no major harm, and you should be thankful you didn't. Not only you, but both of your houses would be in hot water if you had. Now get moving and don't hold up the line any longer."`,
    },
    {
      kind: 'flag',
      flag: nobleRivalsEncountered,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: `Both cultivators pale slightly, before quickly moving into the city. With the commotion gone, much of the crowd dispersed and the flow returned to normal.`,
    },
  ],
  rarity: 'incandescent',
  condition: `${nobleRivalsEncountered} != 1`,
};

export const nobleRivalMerchantHarassment: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Taking a trip around the rest stop, you find yourself in a smaller market. It appears many small stalls, individually ran are hosted in this area of the safe zone.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      pose: 'stern',
      text: `"You old fool, you know the rules. I've been made to wait too many times. Either you part with the items you have here, or this stall won't be welcome in the city any longer."`,
    },
    {
      kind: 'text',
      text: `Overhearing a familiar voice, you stop while deciding if you want to get involved.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Step beneath the stall awning.`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            { kind: 'pose', character: genericMaleCultivator3.name, pose: 'startled' },
            {
              kind: 'text',
              text: `Peng Fu turns toward you with the merchant's cashbox under one arm. His grip opens. The box strikes the counter, and spirit stones spill around his hands.`,
            },
            {
              kind: 'speech',
              character: pengFu.name,
              pose: 'bowing',
              text: `He presses both palms to the counter and bows over them. "Senior {forename}. I was collecting a debt owed to my family."`,
            },
            {
              kind: 'speech',
              character: weakOldMan5.name,
              text: `The merchant picks one of his stones from beside Peng Fu's hand. "He calls it protection, Senior. We pay him, then pay the city guard to do the protecting."`,
            },
            {
              kind: 'speech',
              character: pengFu.name,
              text: `Peng Fu sets the cashbox upright and pushes it toward the merchant. "The account is closed." He backs out from beneath the awning, still bent at the waist.`,
            },
            {
              kind: 'flag',
              flag: merchantHarassed,
              value: '1',
              global: true,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Confront the pompous noble.',
          children: [],
        },
        {
          text: 'Ignore the commotion and leave.',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `Steeling your resolve, you step forward between the merchant and the noble.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      pose: 'angry',
      text: `"Are there nothing but fools in these parts? Who are you to step in the way of my business? Do you not know who I am??"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"No? In my travels, I haven't made much effort to socialize with people so arrogant as yourself."`,
          children: [],
        },
        {
          text: `"I'm afraid not, nor do I care."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      pose: 'stern',
      text: `"So you know not of the error you've just made. I am Peng Fu, of the Peng family. That should be enough for you to get the hell out of here, I'll let you off this once."`,
    },
    {
      kind: 'text',
      text: `The surrounding merchants, despite being scared, urge you to leave after hearing the name of the family uttered again. It seems this minor noble family have exerted control over this little market.`,
    },
    {
      kind: 'speech',
      character: pengFu.name,
      pose: 'stern',
      text: `"As for you, old man. I'll be taking everything here, next time don't miss your payment or you'll be losing more than merchandise. And the rest of you? Keep your mouths shut and you can keep living your lives just fine."`,
    },
    {
      kind: 'flag',
      flag: merchantHarassed,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: `As ${pengFu.name} walks away you take note of what happened today, and thank the merchants for their considerations.`,
    },
  ],
  rarity: 'incandescent',
  condition: `(${nobleRivalsEncountered} == 1) && (${merchantHarassed} != 1)`,
};

export const nobleRivalWomanAbducted: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `While traveling through Shen Henda, you find yourself in a district adjacent to the red light district. Just before you make your leave, you see a shocking scene out of the corner of your eye.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'stern',
      text: `"Hurry up! The patriarch assigned you to me to get what I demand done. If you are so damned slow, we might get caught!"`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'bowing',
      text: `"Right away young master!"`,
    },
    {
      kind: 'text',
      text: `The guard quickly carries a bound and gagged young woman around the nobleman, and nearly enters a building to the evil chuckling of his young master.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'smug',
      text: `"You could've just agreed easily, but here we are. You didn't know your place but I'll have all the time to teach you that now..."`,
    },
    {
      kind: 'text',
      text: `Seeing this unfold, you quickly come to a decision about what to do.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Step into the doorway and release your cultivation.`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            { kind: 'pose', character: genericMaleCultivator.name, pose: 'startled' },
            {
              kind: 'text',
              text: `The paving stones press into the soil beneath your feet. The guard's knees strike the street, and the bound woman slips from his arms. He Xiaobo reaches for the doorframe, but the wood splits under his fingers and drops him beside his guard.`,
            },
            {
              kind: 'speech',
              character: heXiaobo.name,
              pose: 'bowing',
              text: `He Xiaobo keeps his forehead against the stones. "Senior {forename}. I did not know this matter had drawn your notice."`,
            },
            {
              kind: 'text',
              text: `You lift the pressure enough to kneel beside the woman. The rope falls apart beneath your fingers. She pulls the gag free, gathers her torn sleeve across her chest, and runs toward the lamps of the main street.`,
            },
            {
              kind: 'speech',
              character: heXiaobo.name,
              text: `"The city guard will have my statement, Senior. My family will not contest it."`,
            },
            {
              kind: 'flag',
              flag: womanAbducted,
              value: '1',
              global: true,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `Approach and stop them.`,
          children: [],
        },
        {
          text: `Leave quickly, to avoid getting tangled up.`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `As you approach, the guard drops the woman and blocks your path.`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'shouting',
      text: `"Stop there! Come no closer, what are you doing in these parts? This territory has been temporarily blocked off for the He family!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'angry',
      text: `"Get out of here! If you're so displeased complain to the guard, they'll tell you that He Xiaobo has paid to utilize this sector at this hour!"`,
    },
    {
      kind: 'speech',
      character: heXiaobo.name,
      pose: 'worried',
      text: `"And if you don't want my family hunting you down, you'll forget whatever you saw or heard here."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Never heard of your family, and even if I did, I'd still step in to stop what's about to happen."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'stern',
      text: `"Bold to stick around, or maybe foolish. I'll teach you what it means to cross my young master then."`,
    },
    {
      kind: 'fightCharacter',
      character: genericGuard.name,
      victory: [
        {
          kind: 'text',
          text: `The guard falls to his knees in agony, while ${heXiaobo.name} trembles.`,
        },
        {
          kind: 'speech',
          character: heXiaobo.name,
          pose: 'worried',
          text: `"Why is someone as strong as you bothering with something as little as this?"`,
        },
        {
          kind: 'text',
          text: `You step forward and release the woman from her bonds. She shoves you away, then runs off crying and trembling.`,
        },
        {
          kind: 'flag',
          flag: womanAbducted,
          value: '1',
          global: true,
        },
        {
          kind: 'text',
          text: `Sighing to yourself, you notice ${heXiaobo.name} and his guard quickly pick themselves up and hastily disappear into the alleys of the city.`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: `As you fall in defeat, the guard scoffs before approaching you.`,
        },
        {
          kind: 'speech',
          character: genericGuard.name,
          pose: 'stern',
          text: `"You were hardly the effort and you dare to oppose us? Be glad you're in the city, otherwise today would've been your last."`,
        },
        {
          kind: 'flag',
          flag: womanAbducted,
          value: '1',
          global: true,
        },
        {
          kind: 'text',
          text: `With a final sneer, ${heXiaobo.name} and his guard pick up the woman and disappear into the alleys of the city, leaving you crumpled in pain.`,
        },
      ],
    },
  ],
  rarity: 'incandescent',
  condition: `(${nobleRivalsEncountered} == 1) && (${womanAbducted} != 1)`,
};

export const nobleRivalCityFight: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Loud rumbling and sounds of clashing interrupt what you were doing.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Investigate the noises`,
          children: [],
        },
        {
          text: `Ignore and go the opposite direction.`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    { kind: 'setMultiCharacter', left: [pengFu.name], right: [heXiaobo.name] },
    {
      kind: 'speech',
      character: pengFu.name,
      pose: 'angry',
      text: `"I'm sick of your disgusting actions! You've been a thorn in my side and constantly damage my business practices! Do you know how many shopkeepers refuse to pay me after telling me another girl on their street has gone missing??"`,
    },
    {
      kind: 'speech',
      character: heXiaobo.name,
      pose: 'angry',
      text: `"Oh, like your 'protection fees' went to actually protecting anybody? And how dare they complain!? It is an honor to be chosen by a noble like us, is it not?"`,
    },
    {
      kind: 'speech',
      character: pengFu.name,
      pose: 'angry',
      text: `"I don't give a damn about the women! I care that you are ruining my income!"`,
    },
    {
      kind: 'text',
      text: `With that final outcry, both men continue exchanging moves, the intensity of their fight growing as they grow more unrestrained.`,
    },
    {
      kind: 'text',
      text: `Out of the corner of your eye you spot the city guards finally arriving due to the ruckus.`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'shouting',
      text: `"Stop right this instant! You dar-" The guard's words catch in his throat, before a dark fury begins to build on his face. "<b><i>YOU TWO AGAIN??</i></b> I thought I had made it perfectly clear that if you did this again you AND your families are going to be in deep trouble."`,
    },
    {
      kind: 'text',
      text: `Panic appears on both the mens faces.`,
    },
    {
      kind: 'speech',
      character: heXiaobo.name,
      pose: 'worried',
      text: `"Oh no sir! It's not like that, this time I was simply defending myself! He attacked me as soon as he saw me, and I was doing all I could to minimize damages while staying alive! Ask around here!"`,
    },
    {
      kind: 'speech',
      character: pengFu.name,
      pose: 'angry',
      text: `"You!! Sir guard, he is lying! It was he who attacked me first, and if not for my actions, many of these people and buildings would be in shambles due to his rampage! Ask the crowd for justice!"`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'angry',
      text: `"Shut it! If both of you are so confident then I'll do just that! Anyone may come forth, if it is as either as they say, so be it. The guards will protect you from retribution, so have no fear stepping forward!"`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'stern',
      text: `"However, if it comes out that either of you are lying, whoever is will be dealt the full force of justice allowed by us guards!"`,
    },
    {
      kind: 'text',
      text: `Both noble's faces go even paler, while the guard awaits the crowd's response.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Peng Fu extorts the lower markets. He Xiaobo abducts women from this district."`,
          showCondition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'text',
              text: `You cross the street and stop between them. Peng Fu's weapon technique breaks into loose sparks against your shoulder. He Xiaobo's fist stops against your open palm. You close your fingers around it. Both men sink to the stones as the street falls quiet.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'bowing',
              text: `The guard captain salutes you, then looks from you to the kneeling nobles. "Bind both. Send officers to the market and the woman's street for statements."`,
            },
            {
              kind: 'reputation',
              amount: `4`,
              name: shenHendaCityName,
            },
            {
              kind: 'flag',
              flag: bothNoblesExposed,
              value: `1`,
              global: true,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `Defend ${heXiaobo.name}'s claim and reveal the wrongdoings you witnessed ${pengFu.name} commit.`,
          children: [
            {
              kind: 'speech',
              character: heXiaobo.name,
              text: `"Aha! See that sir? Just as I said, and he's even worse than I imagined!"`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `"Is that so... So there are still honest people in this city after all" The guard looks at you pleased before turning to ${pengFu.name}. "As for you, you've got quite the syndicate brewing in these walls, bullying the people and starting fights. I wonder if your family will protect you after all this."`,
            },
            {
              kind: 'reputation',
              amount: `1`,
              name: shenHendaCityName,
            },
            {
              kind: 'text',
              text: `As the guard hauls ${pengFu.name} away, ${heXiaobo.name} approaches and stops shocked when he sees your face.`,
            },
            {
              kind: 'speech',
              character: heXiaobo.name,
              pose: 'worried',
              text: `"Ah... You, You're that cultivator from that night..." ${heXiaobo.name} trembles slightly. "Was this planned, why did you give him away and not me?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"He looks like someone I know, and I wanted you to owe me."`,
                  children: [],
                },
                {
                  text: `"Looks like you don't want the guards to know about that night."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: heXiaobo.name,
              text: `"I see what this is... Very well. I'll be sure to... thank you whenever I can." ${heXiaobo.name} walks away dejected.`,
            },
            {
              kind: 'flag',
              flag: heXiaboChosen,
              value: '1',
              global: true,
            },
            {
              kind: 'text',
              text: `Despite exposing ${pengFu.name}, some residents look strangely at your interactions with ${heXiaobo.name}. Sighing internally, you move on with your tasks.`,
            },
          ],
        },
        {
          text: `Defend ${pengFu.name}'s claim and reveal the wrongdoings you witnessed ${heXiaobo.name} commit`,
          children: [
            {
              kind: 'speech',
              character: pengFu.name,
              pose: 'angry',
              text: `"See that sir? I told you he was lying. What are you waiting for? Take him away!"`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'stern',
              text: `"I see that." The guard scoffs and moves toward ${heXiaobo.name}. "You shouldn't have lied, now all of this has come to light, you better hope your family cares to help."`,
            },
            {
              kind: 'speech',
              character: heXiaobo.name,
              pose: 'worried',
              text: `"No! No, they're lying! I didn't do any of that plea-"`,
            },
            {
              kind: 'text',
              text: `As the sounds of ${heXiaobo.name} getting hauled away trail off, you see ${pengFu.name} approach before looking shocked.`,
            },
            {
              kind: 'reputation',
              amount: `1`,
              name: shenHendaCityName,
            },
            {
              kind: 'speech',
              character: pengFu.name,
              text: `"You're that cultivator the market members were murmuring about for days... Why did you stay quiet about me?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I didn't like the perverted look on his face. Plus, I wanted you to see what could happen to you."`,
                  children: [],
                },
                {
                  text: `"Those shopkeepers deserve better, and I think one of us might use those resources seized better than the other."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: pengFu.name,
              pose: 'bowing',
              text: `"I understand. If that's what it takes to keep this under wraps, so be it." ${pengFu.name} says before sulking away.`,
            },
            {
              kind: 'flag',
              flag: pengFuChosen,
              value: '1',
              global: true,
            },
            {
              kind: 'text',
              text: `Despite exposing ${heXiaobo.name}, some residents look strangely at your interactions with ${pengFu.name}. Sighing internally, you move on with your tasks.`,
            },
          ],
        },
        {
          text: `Refute both, and explain the actions you've seen both commit in and around the city.`,
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'angry',
              text: `"So the both of you think you can try to pull the wool over my eyes? Well, with your fighting, lying, and these recent crimes these people claim you committed, I can assure you that you and your families are not long for this city. Men! Grab the both of them!"`,
            },
            {
              kind: 'speech',
              character: pengFu.name,
              pose: 'worried',
              text: `"No no! Sir this is all a misunderstanding, please have mercy!"`,
            },
            {
              kind: 'speech',
              character: heXiaobo.name,
              pose: 'worried',
              text: `"Right! We weren't actually fighting, it was just a minor argument, we're very sorry!"`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'stern',
              text: `"Too little, too late. Take them away." The guard says before turning to you. "Your willingness to step forward is very brave and I commend you. I must warn you, the nobles tend to not take well to their authority being questioned, even if its nobodies like these. Take care."`,
            },
            {
              kind: 'reputation',
              amount: `4`,
              name: shenHendaCityName,
            },
            {
              kind: 'flag',
              flag: bothNoblesExposed,
              value: `1`,
              global: true,
            },
            {
              kind: 'text',
              text: `The people of the city look at you much more favorably, however you can tell some in the crowd have a much more aggressive gleam in their eyes than before. Sighing inwardly, you return to your tasks.`,
            },
          ],
        },
      ],
    },
  ],
  rarity: 'incandescent',
  condition: `(${womanAbducted} == 1) && (${merchantHarassed} == 1) && (${heXiaboChosen} != 1) && (${pengFuChosen} != 1) && (${bothNoblesExposed} != 1)`,
};

export const heXiaboChosenRepeatable: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Hearing a familiar vulgar voice, you turn to see a pale monkey-esque face recognize you.`,
    },
    {
      kind: 'speech',
      character: heXiaobo.name,
      pose: 'worried',
      text: `"{forename}! Ah... Al- Always a pleasure to see you..." ${heXiaobo.name} stutters out with difficulty. "I have here some items as t-thanks again."`,
    },
    {
      kind: 'addMultipleItem',
      items: [
        {
          item: zongshiIngot,
          amount: `7`,
        },
        {
          item: pressureEssenceCrystal,
          amount: `2`,
        },
      ],
    },
    {
      kind: 'speech',
      character: heXiaobo.name,
      text: `"My family has a small operation retrieving materials from the ${northernWastesName} chasm. I hope this can help you, I even included some of the rarer goods we collect with much difficulty."`,
    },
    {
      kind: 'flag',
      flag: nobleRepeatableMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'text',
      text: `Assessing the goods, you give ${heXiaobo.name} one final look before scoffing and continuing the tasks that were interrupted.`,
    },
  ],
  rarity: 'resplendent',
  condition: `(${heXiaboChosen} == 1) && realm < pillarCreation && ${nobleRepeatableMonth} != 0 && (month - ${nobleRepeatableMonth} >= 6)`,
};

export const pengFuChosenRepeatable: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `The sounds of snobby chiding is heard to your side, and you turn to see a familiar face.`,
    },
    {
      kind: 'speech',
      character: pengFu.name,
      pose: 'worried',
      text: `"Mind your own busi-" ${pengFu.name}'s words grind to a halt before continuing might lighter. "Ah! {forename}! Excuse me, I hadn't realized my savior was here now, I must thank you again for helping me back then."`,
    },
    {
      kind: 'text',
      text: `While handing you a storage ring, ${pengFu.name} quickly turns and dusts off a shopkeepers clothes and smiles at him.`,
    },
    {
      kind: 'addMultipleItem',
      items: [
        {
          item: crimsonDewFlower,
          amount: `3`,
        },
        {
          item: voidLotus,
          amount: `4`,
        },
        {
          item: moonmeldDistillation,
          amount: `10`,
        },
      ],
    },
    {
      kind: 'speech',
      character: pengFu.name,
      text: `"True to my word, I treat everyone like a close friend!" he says while sweating a little.`,
    },
    {
      kind: 'flag',
      flag: nobleRepeatableMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'text',
      text: `Taking the offering, you give ${pengFu.name} one last look before continuing the tasks that were interrupted.`,
    },
  ],
  rarity: 'resplendent',
  condition: `(${pengFuChosen} == 1) && realm < pillarCreation && ${nobleRepeatableMonth} != 0 && (month - ${nobleRepeatableMonth} >= 6)`,
};

export const bothNoblesExposedRepeatable: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `An elderly man and his daughter break your attention by walking in front of you.`,
    },
    { kind: 'setMultiCharacter', left: [weakOldMan5.name], right: [genericWoman7.name] },
    {
      kind: 'speech',
      character: weakOldMan5.name,
      text: `"Are you perhaps {forename}?"`,
    },
    {
      kind: 'text',
      text: `Nodding your head, both individuals visibly brighten their mood.`,
    },
    {
      kind: 'speech',
      character: weakOldMan5.name,
      pose: 'smiling',
      text: `"I knew it, I thought I recognized you! I can't thank you enough for exposing those two dirty noble boys. Their tyranny was ruining our lives, my shop was in shambles, and I didn't know if or when my daughter would be next to go missing."`,
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      text: `"I was told to hide away well before sundown and to cover my face if I had to go out. It's a small step, but it feels much safer, thank you so much!"`,
    },
    {
      kind: 'speech',
      character: weakOldMan5.name,
      pose: 'smiling',
      text: `"Without those fools around, my shop is booming, and I owe it all to you. You may not like it, but I must give you this as thanks, and this won't be the last of it!" Says the old man while chuckling.`,
    },
    {
      kind: 'addMultipleItem',
      items: [
        {
          item: crimsonDewFlower,
          amount: `2`,
        },
        {
          item: voidLotus,
          amount: `2`,
        },
        {
          item: moonmeldDistillation,
          amount: `7`,
        },
      ],
    },
    {
      kind: 'speech',
      character: weakOldMan5.name,
      pose: 'offering',
      text: `"It may not be much to one so powerful as yourself, but whenever I can I'd like to give thanks like this. It's all thanks to you I have this wealth now afterall!"`,
    },
    { kind: 'clearCharacter' },
    {
      kind: 'flag',
      flag: nobleRepeatableMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'text',
      text: `The father and daughter make their leave while waving happily, and you similarly wave while moving to complete your interrupted tasks.`,
    },
  ],
  rarity: 'resplendent',
  condition: `(${bothNoblesExposed} == 1) && (realm < pillarCreation) && ${nobleRepeatableMonth} != 0 && (month - ${nobleRepeatableMonth} >= 6)`,
};
