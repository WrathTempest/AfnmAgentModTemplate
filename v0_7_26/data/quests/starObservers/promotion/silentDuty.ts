import { Quest } from '../../../../types';
import { gatekeeperName } from '../../../characters/characterNames';
import { genericHeavenlySwordWoman } from '../../../characters/genericHeavenlySwordWoman';
import { genericMaleCultivator2 } from '../../../characters/genericMaleCultivator2';
import { genericLinNoble } from '../../../characters/genericNobleLinMan';
import { observerReceptionist } from '../../../characters/observerReceptionist';
import { starRaiders } from '../../../characters/starRaiders/starRaiders';
import { archiveAccess } from '../../../flags/guildFlags';
import { gateOfSlaughterOpen } from '../../../locations/coreFormation/gateOfSlaughter';
import {
  fallingStarObservatoryName,
  gateOfSlaughterName,
  southernWasteEntranceName,
  starObserversName,
} from '../../../locations/locationNames';
import { prismaticComet } from '../../../monsters/fallenStar/prismaticComet';
import { projectedStellarFragment } from '../../../monsters/fallenStar/stellarFragment';

export const silentDuty: Quest = {
  name: 'Unspoken Duty',
  description: 'Prove yourself to earn the rank of Astral Gatherer.',
  category: 'guild',
  guild: starObserversName,
  steps: [
    {
      kind: 'event',
      hint: `Pass the trial of the Star Observers.`,
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'smiling',
            text: `"Welcome back {forename}. Are you prepared for the trial?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Yes, what am I facing?"`,
                children: [],
              },
              {
                text: `"No, not quite"`,
                children: [
                  {
                    kind: 'speech',
                    character: observerReceptionist.name,
                    pose: 'bowing',
                    text: `"Very well. I await your return when you feel you are ready."`,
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
            kind: 'conditional',
            condition: `1`,
            branches: [
              {
                condition: `firstStarTrialExplained != 1`,
                children: [
                  {
                    kind: 'speech',
                    character: observerReceptionist.name,
                    pose: 'smiling',
                    text: `"If you'll follow me, I'll lead the way. You have a two pronged trial ahead of you, so let me explain the first to you."`,
                  },
                  {
                    kind: 'speech',
                    character: observerReceptionist.name,
                    text: `"As you know, our duties involve collecting the resources of a star, not combatting them. However, getting near a star always brings the risk of encountering their accompanying beasts. As such, you will enter one of our trial chambers which will summon a projection of one of those beasts."`,
                  },
                  {
                    kind: 'speech',
                    character: observerReceptionist.name,
                    pose: 'smiling',
                    text: `"There is no risk to your life, so you can be at ease. Additionally, your goal is not to defeat the beast. In fact, at your level it would simply be impossible to. The beast is a projection, so we in turn also control what it will do. All you need to do is survive one of its onslaughts."`,
                  },
                  {
                    kind: 'flag',
                    flag: `firstStarTrialExplained`,
                    value: `1`,
                    global: true,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            text: `"Alright, here we are. Although it won't be the case in the field, you will have a moment to prepare. Be watchful, and you will see when it will begin its attack. Good luck."`,
          },
          {
            kind: 'combat',
            enemies: [projectedStellarFragment],
            victory: [
              {
                kind: 'text',
                text: `As you endure, the beast's attacks come to a pause, before it slowly fades out of existance.`,
              },
              {
                kind: 'speech',
                character: observerReceptionist.name,
                pose: 'smiling',
                text: `"Impressive showing! The trial has deemed this a pass, you managed to survive its onslaught."`,
              },
              {
                kind: 'speech',
                character: observerReceptionist.name,
                text: `"I will go and record this in our logbooks, at any time you can see me in the lobby and I will start the process for the second trial. Good work today {forename}."`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `Following the impact, a bright flash brings you back to an empty chamber. The ${observerReceptionist.name} greets you as you appear.`,
              },
              {
                kind: 'speech',
                character: observerReceptionist.name,
                pose: 'smiling',
                text: `"A failure? No matter, it is a tough trial. Feel free to return when you feel you are ready once again."`,
              },
              {
                kind: 'exit',
                preventQuestStepCompletion: true,
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: `Pass the second trial of the Star Observers.`,
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'smiling',
            text: `"Its good to see you {forename}. Are you prepared for the next trial?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Yes, I'm ready."`,
                children: [],
              },
              {
                text: `"No, not yet."`,
                children: [
                  {
                    kind: 'speech',
                    character: observerReceptionist.name,
                    pose: 'smiling',
                    text: `"Alright, then I will see you when you are."`,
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
            kind: 'speech',
            character: observerReceptionist.name,
            text: `"Your last trial was one centered on survival, as for this one, it will be-"`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            pose: 'shouting',
            text: `"Ms. ${observerReceptionist.name}! Urgent request for aid has just been received, highest level!"`,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'startled',
            text: `"What!? Quickly, which team?"`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            pose: 'worried',
            text: `"Team nineteen, the ones dispatched to the Northern Wastes. The star there seems to have been more intense than expected, and too few raiders appeared after it's landing to suppress it immediately."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Request for aid?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'worried',
            text: `"This is what I meant by the dangers of our work escalating. It's likely much of the team has been decimated for them to utilize the emergency signal."`,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'worried',
            text: `"Your trial is postponed. For now, meet the rescue team at the Gate of Slaughter. This will be a valuable learning experience for you."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: `Meet the rescue team at the Gate of Slaughter.`,
      event: {
        location: gateOfSlaughterName,
        steps: [
          {
            kind: 'conditional',
            condition: `1`,
            branches: [
              {
                condition: `${gateOfSlaughterOpen} == 1`,
                children: [
                  {
                    kind: 'speech',
                    character: gatekeeperName,
                    pose: 'smiling',
                    text: `"Ah, you again. Head on through, make it quick though. No telling when beasts may attack."`,
                  },
                ],
              },
              {
                condition: `${gateOfSlaughterOpen} != 1`,
                children: [
                  {
                    kind: 'speech',
                    character: gatekeeperName,
                    pose: 'shouting',
                    text: `"Halt, young one. This is no place for the weak. What lies ahead is a truly destitute and dangerous land. You'll have to prove yourself before I let you out there. So quit playing around here, and get back inside the city."`,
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
            kind: 'clearCharacter',
          },
          {
            kind: 'location',
            location: southernWasteEntranceName,
          },
          {
            kind: 'text',
            text: `Despite the holdup, you quickly rendevous just inside the wastes with the rescue team. Their leader steps forward to greet you, and it's the same man who reported the incident to ${observerReceptionist.name}.`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            text: `"You're here, good. We are all gathered now, so lets hurry to where the signal originated."`,
          },
          {
            kind: 'clearCharacter',
          },
          {
            kind: 'text',
            text: `As the group arrives to the location, you see countless beast corpses, desolation, and destruction in the surroundings. A small group of people are sitting close together nursing their wounds, while two much larger groups are arguing nearby.`,
          },
          {
            kind: 'setMultiCharacter',
            left: [genericMaleCultivator2.name],
            right: [genericLinNoble.name, genericHeavenlySwordWoman.name],
          },
          {
            kind: 'speech',
            character: genericLinNoble.name,
            text: `"This is just outside of the city, this is <i>OUR</i> jurisdiction, so what right do you have to butt into our territory?"`,
          },
          {
            kind: 'speech',
            character: genericHeavenlySwordWoman.name,
            pose: 'stern',
            text: `"Last I checked, our sect controlled the Northern Wastes. Just because we don't bicker with you nobles every time you overstep, you suddenly take us as weak?"`,
          },
          {
            kind: 'speech',
            character: genericHeavenlySwordWoman.name,
            pose: 'stern',
            text: `"And by the look of things, those money grubs there would have been entirely wiped out if we didn't step in as well. Seems like you had it <i>totally under control</i>" she says with a mocking look.`,
          },
          {
            kind: 'speech',
            character: genericLinNoble.name,
            pose: 'stern',
            text: `"We were perfectly fine, your interference simply threw our formation out of sync, harming us rather than helping us!"`,
          },
          {
            kind: 'text',
            text: `Throughout this argument, your leader finished admnistering pills to the wounded remnants of the team, and stands up to interrupt the two.`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            text: `"Now is no time for fighting, another group of beasts has broken away from the raiders and is headed our way." He interjects gravely.`,
          },
          {
            kind: 'speech',
            character: genericLinNoble.name,
            pose: 'afraid',
            text: `The nobleman pales before boldly making orders to his troops. "Three lines in front, ranged members behind. I'll drag any stray flankers around back to the front. Do not let any beasts past you to the city."`,
          },
          {
            kind: 'speech',
            character: genericHeavenlySwordWoman.name,
            text: `"Hear that? We have another opportunity to temper ourselves. Listen to your squad captains, if I see any get past us to these pathetic <i>Lin</i>, whoever is responsible will be losing a month of resources!"`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            pose: 'weary',
            text: `Shaking his head in exasperation, he turns back to you and your group. "Sorry about this {forename}, but I noticed too late, you'll have to hold on. Nothing too powerful can get past, but treat this as putting to practice what you learned in the last trial. Stand strong, it will be over soon."`,
          },
          {
            kind: 'clearCharacter',
          },
          {
            kind: 'combat',
            enemies: [
              {
                ...prismaticComet,
                spawnCondition: {
                  hpMult: 0.45,
                  buffs: [],
                },
              },
            ],
            victory: [
              {
                kind: 'text',
                text: `With a final roar, the beast crumbles to your assault. Breathing heavy and bearing many wounds, you rise triumphant in this battle.`,
              },
              {
                kind: 'text',
                text: `As the battle comes to a final close, you notice that almost none of the fighters are even injured. A sense of pride wells up, before the rescue team leader approaches you.`,
              },
              {
                kind: 'speech',
                character: genericMaleCultivator2.name,
                text: `"For you to not only survive, but even strike down one of these beasts... You are far more impressive than I had originally thought. I'll make sure ${observerReceptionist.name} hears of your talents. For now patch yourself up, I need to speak to these two foolish leaders."`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `A devastating assault knocks you to the ground, and just before it strikes you again one of the rescue squad members impales it, saving you.`,
              },
              {
                kind: 'text',
                text: `As the battle comes to a final close, you notice that almost none of the fighters are even injured. A sense of shame wells up, before the rescue team leader approaches you.`,
              },
              {
                kind: 'speech',
                character: genericMaleCultivator2.name,
                text: `"I'm impressed. Even in the heat of combat you stood your ground for that long. You've only had one experience with these beasts and you only made one mistake. I'll be passing on my glowing review when we return. For now patch yourself up, I need to speak to these two foolish leaders."`,
              },
            ],
          },
          {
            kind: 'setMultiCharacter',
            left: [genericMaleCultivator2.name],
            right: [genericLinNoble.name, genericHeavenlySwordWoman.name],
          },
          {
            kind: 'speech',
            character: genericLinNoble.name,
            pose: 'stern',
            text: `"Seems you let more than a couple through your defense, so much for the <i>mighty Heavenly Sword</i>."`,
          },
          {
            kind: 'speech',
            character: genericHeavenlySwordWoman.name,
            text: `"We let you handle the weaks ones, they were beneath us. Even then, look, that {sir/ma'am} over that had to fight some you missed, even considering that!" She says, before pointing to you.`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            pose: 'angry',
            text: `"Will you two knock it off? You are bringing shame to who you represent acting this way in front of so many."`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            text: `"The Noble Lin are the closest to the people, yet you are quibbling over numbers and strength. You and the other nobles' duty is to protect the commoners from these stragglers. You should be celebrating a successful repelling, rather than mocking the ones who bore the brunt of the assault."`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            pose: 'pointing',
            text: `Turning to the swordswoman, he continues. "And you, the Heavenly Sword are peerless sword users. Organized and strict. And yet when you see the Lin family, why do all of you always lose that prestige and result to mockery? Where is that aloofness that comes with mastery of the sword?"`,
          },
          {
            kind: 'speech',
            character: genericHeavenlySwordWoman.name,
            pose: 'stern',
            text: `"We wouldn't have interferred if these pathetic descendents of his showed some backbone. How come the greatest member of our sect has such shameful family members? It doesn't make any sense."`,
          },
          {
            kind: 'speech',
            character: genericLinNoble.name,
            pose: 'stern',
            text: `"You act like your Heavenly Sword was what made him great! Progenitor Lu Bu Lin was powerful before joining your ranks, and would have continued to ascend to the peak with or without joining your dust filled institute."`,
          },
          {
            kind: 'speech',
            character: genericHeavenlySwordWoman.name,
            pose: 'stern',
            text: `"He probably joined our ranks because we value our members, unlike you fools with all that in-fighting and backstabbing!"`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            pose: 'shouting',
            text: `"Enough! Is there any meaning in throwing out these insults? You are just spouting your feelings, no one knows the circumstances from back then. I thank both of your groups, without your interference, perhaps none of the team members I set out to rescue would still be here if not for you. I shall not entertain your bickering any longer however, so I shall make my leave."`,
          },
          {
            kind: 'clearCharacter',
          },
          {
            kind: 'text',
            text: `Just as he steps away, multiple flashes occur as new people appear at the scene.`,
          },
          {
            kind: 'speech',
            character: starRaiders[2].name,
            pose: 'smiling',
            text: `"Ahh, apologies all! That one had quite the army on it! Didn't expect them to be so fierce either. Hope none of you are too injured."`,
          },
          {
            kind: 'speech',
            character: genericHeavenlySwordWoman.name,
            text: `"Nothing too serious venerable raider. We rescued some collectors who were nearly wiped out, but after that no major injuries to speak of."`,
          },
          {
            kind: 'speech',
            character: starRaiders[6].name,
            pose: 'smiling',
            text: `"A Heavenly Sword cultivator? You're quite far from your sect, normally we'd see the nobles in these parts patrolling the routes to villages or towns..."`,
          },
          {
            kind: 'speech',
            character: genericLinNoble.name,
            pose: 'bowing',
            text: `"Responding to senior, our squad was patrolling this route when they jumped in ahead of us."`,
          },
          {
            kind: 'speech',
            character: starRaiders[6].name,
            pose: 'smiling',
            text: `"If I remember correctly, you're from the Lin too, aren't you Ms. Zhao? Seems they got beat to the punch this time!" He says while chuckling.`,
          },
          {
            kind: 'speech',
            character: starRaiders[7].name,
            pose: 'smiling',
            text: `"So it seems. My junior brothers and sisters here may have missed the punch slightly, but they protected the city wonderfully. I am put at ease knowing that even in my absence there are children who step forward like this."`,
          },
          {
            kind: 'speech',
            character: starRaiders[10].name,
            pose: 'laughing',
            text: `"Well said! And haven't we seen that plenty of times regardless, these Lin and Sword fellas are like oil and water. A little competition just means these waves get handled faster and fiercer." He says with a laugh.`,
          },
          {
            kind: 'text',
            text: `Both squad leaders glare at eachother, without daring to speak in the presence of these mighty figures.`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            pose: 'bowing',
            text: `"Thank you seniors for your continued assault of the stars, and protection of this world. As we have injured, we will see ourselves back to tend to our wounded."`,
          },
          {
            kind: 'speech',
            character: starRaiders[2].name,
            pose: 'smiling',
            text: `"Yeah, feel free, take care on your return trip. I'm sure we'll get contacted by those geezers in the nine mountain council about how we messed up and let their members get injured. Some of us will stay here and help a bit with cleanup as an apology."`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            pose: 'shouting',
            text: `"Many thanks. Everyone! Lets head on back! {forename}, you speak with ${observerReceptionist.name} when you return, I'll stay with everyone here and ensure nothing happens on the return trip. Take care."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Return to the Star Observers at the Falling Star Observatory.',
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'smiling',
            text: `"Welcome back {forename}. I've heard of your success in the field, and you continue to impress! Despite the second trial interruption, your actions out there have been deemed a pass in it's place. As such, I'm happy to welcome you to the ranks of the <name>Astral Gatherers</name>!"`,
          },
          {
            kind: 'advanceGuildRank',
            guild: starObserversName,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            text: `"With your new rank, you also gain an additional privilege. Throughout our history, we have had no shortage of great minds and researchers. I previously mentioned we examine the remnants of the beasts we use as tokens, no?"`,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'examining',
            text: `"We keep a collection of their findings and theories here as well. Only those at the <name>Astral Gatherer</name> rank are permitted access, to avoid some of the more concerning ideas from circulating and scaring the masses. Perhaps you may find some of it compelling, or useful to your own exploits or research."`,
          },
          {
            kind: 'flag',
            flag: archiveAccess,
            value: '1',
            global: true,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'bowing',
            text: `"Once again, we appreciate the assistance you've rendered {forename}. We are blessed to have you amongst us, and look forward to our continued cooperation."`,
          },
        ],
      },
    },
  ],
  rewards: [],
};
