import { Quest } from '../../../types';

import { firstElder } from '../../characters/firstElder';
import { innerFemaleSectDiscipleActor } from '../../sect/sectEventDiscipleActors';
import { zuangFu } from '../../characters/zuangFu';
import { plateauTeamFlag } from '../../events/exaltedTrigger/exaltedflags';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { barrierEffectivenessPillPlusMap } from '../../items/pills/combatPills/barrierEffectivenessPill';
import { barrierPillPlusMap } from '../../items/pills/combatPills/barrierPill';
import { ironskinPillPlusMap } from '../../items/pills/combatPills/ironskinPill';
import {
  firstMountainName,
  gaoyuPlateauName,
  liangTiaoVillageName,
} from '../../locations/locationNames';
import { houlu } from '../../monsters/meridianOpening/houlu';
import { piLipName } from '../../characters/piLip/piLipFlags';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { feathzui } from '../../monsters/meridianOpening/feathzui';
import { feathzuiBeak } from '../../items/treasure/feathzuiBeak';
import { houluHorn } from '../../items/treasure/houluHorn';
import { smallClaw } from '../../items/material/claw';
import { thinFur } from '../../items/material/fur';
import { insaneDemonicCultivatorEnemy } from '../../monsters/exaltedEnemies/insaneDemonicCultivatorEnemy';
import { exaltedMountainArmorRecipe } from '../../items/recipes/clothing/exaltedMountainArmorRecipe';
import { exaltedMountainCleaverRecipe } from '../../items/recipes/mount/exaltedMountainCleaverRecipe';
import { curatorName } from '../../characters/characterNames';
import { curatorUnlocked } from '../../characters/curator';
import { unsettledPlateauCuratorMonth } from '../questFlags';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';

export const unsettledPlateau: Quest = {
  name: 'Unsettled Plateau',
  description: `${zuangFu.name} has informed you that strange happenings are occurring around the Village, and asked you to investigate.`,
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: `Explore ${gaoyuPlateauName} for ${liangTiaoVillageName} and discover whats causing the oddities in the area.`,
      event: {
        location: gaoyuPlateauName,
        steps: [
          {
            kind: 'text',
            text: `As you enter the territory of the ${gaoyuPlateauName} you're assailed by an overwhelming stench of blood. The area is silent in a way it shouldn't be.`,
          },
          {
            kind: 'text',
            text: `After searching for hours, you find a pack of ${houlu.name}. These normally fierce creatures are emaciated and rabid, their infighting reduced to fighting over scraps. Their flames burn low and their eyes are bloodshot, the bones pressing sharp beneath matted hide.`,
          },
          {
            kind: 'combat',
            enemies: [houlu, houlu, houlu],
            victory: [
              {
                kind: 'text',
                text: `After barely putting up much of a fight, the ${houlu.name} fall to your attacks. Just as you'd observed, these beasts are barely hanging on.`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `Be it poor planning, preparation, or prior wounds, somehow the ${houlu.name} bests you in the engagement. Regardless, the fight took all their energy, and they tremble trying to approach. Using that window you backpedal and retreat.`,
              },
            ],
          },
          {
            kind: 'text',
            text: `Your findings are the kind of discovery that must be reported to the sect elders. The dwindling population and state of these beasts is drastically different than normal. Typically one can't go far without getting pounced on, and something or someone is causing this.`,
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: `Your findings at ${gaoyuPlateauName} are significant, inform the <name>First Elder</name> of your worries.`,
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'smiling',
          text: `"You've arrived. I felt your hurried approach, so how can I help you?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"There are strange happenings at ${gaoyuPlateauName}."`,
              children: [],
            },
            {
              text: `"Something is happening to the beasts at ${gaoyuPlateauName}."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"Go ahead and explain it, I believe you wouldn't have arrived, if it were not serious."`,
        },
        {
          kind: 'text',
          text: `You begin explaining what you found at the plateau: the stench of blood that met you at the boundary, the absence of spirit beasts where there should have been dozens, the few emaciated survivors still picking at scraps. The more you describe, the deeper the lines set around the elder's eyes.`,
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'serious',
          text: `"I see... This is a very serious issue indeed. There are a number of villages nearby, are they affected negatively as well?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Yes, the ${liangTiaoVillageName} has noticed and sent word."`,
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'weary',
                  text: `"And yet, things have still gotten to this point? We defend these villages so they may become our strength in the years to come with new recruits, and yet some members amongst us still find the time to beat the weak down..."`,
                },
              ],
            },
            {
              text: `"No sir"`,
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  text: `"There are plenty of villages quite close to the plateau, you're telling me none of them have noticed anything amiss? I find that hard to believe..."`,
                },
                {
                  kind: 'reputation',
                  name: liangTiaoVillageName,
                  amount: `-1`,
                },
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'thoughtful',
                  text: `"It begs the question how you stumbled on this conspiracy in that case... Well, no matter, its far more pressing to get this solved."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: `"Thank you for your report {forename}. Go and see the curator, I'll let him know to reward you for your finding. Once I've organized a team, I'll have you join to explain and show them as well."`,
        },
        {
          kind: 'flag',
          flag: curatorUnlocked,
          value: '1',
          global: true,
        },
      ],
    },
    {
      kind: 'speakToCharacter',
      character: curatorName,
      hint: `The ${firstElder.name} directed you to the ${curatorName} for a reward.`,
      event: [
        {
          kind: 'flag',
          flag: unsettledPlateauCuratorMonth,
          value: 'month',
          global: true,
        },
        {
          kind: 'speech',
          character: curatorName,
          pose: 'smiling',
          text: `"Ah, Welcome {forename}. You really reported something big, the ${firstElder.name} told me to prepare this for you. Whatever it was, they're attaching great importance to it to give this away. Keep up the good work."`,
        },
        {
          kind: 'addMultipleItem',
          items: [
            {
              item: barrierEffectivenessPillPlusMap['meridianOpening'],
              amount: `3`,
            },
            {
              item: barrierPillPlusMap['meridianOpening'],
              amount: `3`,
            },
            {
              item: ironskinPillPlusMap['meridianOpening'],
              amount: `5`,
            },
            {
              item: condensedQiElixirMap['meridianOpening'],
              amount: `2`,
            },
          ],
        },
        {
          kind: 'speech',
          character: curatorName,
          text: `"The ${firstElder.name} also told me to remind you that a team is being prepared, and a notice will go out when the team is ready to set out. Take care disciple {forename}, and good work once again."`,
        },
      ],
    },
    {
      kind: 'wait',
      hint: `The ${firstElder.name} will inform you when his assembled team is ready to set out.`,
      months: 1,
    },
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: `The ${firstElder.name} has sent word that the team is ready. Go and speak with him.`,
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'smiling',
          text: `"Perfect, all we were waiting on was your arrival {forename}. I created a task calling for capable disciples, and I'm sure a few of them are familiar faces."`,
        },
        {
          kind: 'text',
          text: `Taking a glance at the assembled members, you notice ${piLipName} and ${aeiMaName} are a part of the investigative team.`,
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'serious',
          text: `"Your goal for now is simple, move as teams and systematically inspect the region. We already received reports from disciple {forename} that the spirit beast population is oddly thinned. Furthermore, a lingering stench of blood with no source is ever present."`,
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'stern',
          text: `"Do not take needless risks, this is a peculiar situation, and for it to go so long without notice or source is telling. Gather information and periodically send it back so the sect can get a clearer picture. Now depart and good luck disciples!"`,
        },
        {
          kind: 'text',
          text: `As everyone makes their way off the ${firstMountainName}, ${piLipName} and ${aeiMaName} catch up to you.`,
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'thoughtful',
          text: `"So whats all this about {forename}? We got some basic info from the sect request, but only you really know what to look out for. Will we get the chance to discover some major secret, oh! Or maybe we will fight some powerful culprit?"`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `Off to the side ${piLipName} looks thoughtful, before murmuring what you think is: "Well in that case, maybe I can test my automatons on something other than sect disciples..."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I'm not sure, the beasts are much weaker and I didn't find anything when I was last there."`,
              children: [],
            },
            {
              text: `"I hope so, plus the sooner we find the source, the sooner we help the villages."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: aeiMaName,
          pose: 'serious',
          text: `"Well, whatever we run into, just be careful. Tempering through hardships only benefits us if we stay alive. I hope when we get there, we get teamed up together, {forename}. See you there!"`,
        },
        {
          kind: 'text',
          text: `${aeiMaName} and ${piLipName} fly off, catching up to the rest of the departing disciples.`,
        },
      ],
    },
    {
      kind: 'event',
      hint: `Meet at ${gaoyuPlateauName} to be assigned to a team.`,
      event: {
        location: gaoyuPlateauName,
        steps: [
          {
            kind: 'text',
            text: `As you arrive at the rendezvous, you notice fewer members than there were on the ${firstMountainName}. Another disciple breaks from a small group near the perimeter and comes toward you.`,
          },
          {
            kind: 'speech',
            character: innerFemaleSectDiscipleActor,
            pose: 'bowing',
            text: `"Disciple {forename}. You've arrived a bit behind everyone else, many have already started their search. We're still waiting on others however, so I'll give you a choice. Given your familiarity with the circumstances, would you rather wait and team up, or go solo and continue your search that way?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I'll go alone."`,
                children: [
                  {
                    kind: 'flag',
                    flag: plateauTeamFlag,
                    value: `1`,
                    global: true,
                  },
                  {
                    kind: 'speech',
                    character: innerFemaleSectDiscipleActor,
                    text: `"Understood. Anything of note you find, pass on to us and we will add it to our intelligence collective. Good luck and stay safe disciple."`,
                  },
                ],
              },
              {
                text: `"I'd like to join a team."`,
                children: [
                  {
                    kind: 'speech',
                    character: innerFemaleSectDiscipleActor,
                    text: `"That's a smart choice, much safer within a team. As for the team.... ah, I'll assign you with these two, they've been waiting for one more. I'll call them over."`,
                  },
                  {
                    kind: 'text',
                    text: `You wait, and two figures appear on the horizon a few minutes later. Both ${piLipName} and ${aeiMaName} land in front of you, ${aeiMaName} grinning before she has fully touched down, ${piLipName} exhaling sharply.`,
                  },
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'smiling',
                    text: `"{forename}! What luck, we were a little worried we'd get someone untrustworthy."`,
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'smiling',
                    text: `"Your strength is a huge guarantee, and we won't have to worry about trust with you. And I won't have to worry about keeping ${aeiMaName} from thrashing some fool who can't pull his weight at least..."`,
                  },
                  {
                    kind: 'flag',
                    flag: plateauTeamFlag,
                    value: `2`,
                    global: true,
                  },
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'serious',
                    text: `"${piLipName} and I will gather some more supplies and will wait here for you. Let us know when you're ready and we will head out."`,
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: `Begin your search of the ${gaoyuPlateauName}.`,
      event: {
        location: gaoyuPlateauName,
        steps: [
          {
            kind: 'text',
            text: `You arrive prepared and ready and you've confirmed your assigned sector of the ${gaoyuPlateauName}.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                showCondition: `${plateauTeamFlag} == 1`,
                text: `Begin the search.`,
                children: [
                  {
                    kind: 'text',
                    text: `You start your search by starting where you left off. Returning to the location of the massacred spirit beasts, you begin scouting the land in search of something that has changed since your last visit. And with a little digging, your search turns up a new clue. After re-analyzing the region over the course of your search you discover that the degree of carnage seems to get worse the closer you move towards a hidden crack in the plateau. The bloodlust you can feel there is significantly more dense, almost palpable.`,
                  },
                  {
                    kind: 'text',
                    text: `Arriving at the cave, you steel yourself to enter and discover if this is what you're looking for. The moment you step into the crevice, you pass through an illusion, blinding you briefly before you find yourself standing on a teleportation formation that covers the entire room, already mostly activated. Without time to leave, you take solace in the fact that it won't harm you, at least not the formation.`,
                  },
                  {
                    kind: 'text',
                    text: `With a blinding flash of light, the disorientation fades, and you find yourself in an expansive hollow. It's a massive cave, dimly lit by Glimmerstones set at even intervals throughout the cavern. As your eyes adjust, you realize this is someone's cultivation chamber. The cave is silent. You move to look around.`,
                  },
                ],
              },
              {
                showCondition: `${plateauTeamFlag} == 2`,
                text: `Assemble with ${piLipName} & ${aeiMaName}.`,
                children: [
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'smiling',
                    text: `"{forename} over here! You look like you've prepared, we just finished up ourselves."`,
                  },
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    text: `"You took your time too, a lot of the other teams already left! Let's hurry up, I'm itching to get to the bottom of this. I'm sure we'll get the chance to test ourselves against <i>something</i> while we're out there."`,
                  },
                  {
                    kind: 'text',
                    text: `The three of you head off to the sector you've been assigned, slowly scanning all oddities you find and the surrounding areas until hours later you come across a particularly well hidden crack along the wall of the plateau. Since your last visit to the region you can tell the spirit beasts are further dwindled and the bloodlust hanging in the area is denser than before. This crack, in particular, is emanating a pressure higher than anywhere else yet.`,
                  },
                  {
                    kind: 'setMultiCharacter',
                    left: [aeiMaName],
                    right: [piLipName],
                  },
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'serious',
                    text: `"This has got to be it {forename}! The whole area has this dense evil feeling and this place is pretty well hidden, no wonder it hasn't been found yet. Lets hurry in, we can end this now!"`,
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'shouting',
                    text: `"Wait ${aeiMaName}! We need to report this, we don't know whats in there, we should get this info to the rest before doing anything."`,
                  },
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    text: `"But... Oh! You can go! {forename} and I will stand guard and wait for you to return then."`,
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'startled',
                    text: `"We're a team, we should go toget-"`,
                  },
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'stern',
                    text: `"Just hurry up and go! If you won't let us go in, at least hurry and deliver the message and get back here. What if other disciples show up and steal our credit?"`,
                  },
                  {
                    kind: 'text',
                    text: `${piLipName} turns and pushes back through the undergrowth, heading the way you came.`,
                  },
                  {
                    kind: 'clearCharacter',
                  },
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    text: `"Finally. Alright, now lets go check out that crevice. It won't hurt to just check out the entrance, we can escape if we need to. Sometimes that prude is just a bit to worried. He needs more guts!"`,
                  },
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: `${getPartyUpFlag(aeiMaName)} == 1`,
                        children: [
                          {
                            kind: 'text',
                            text: `As ${aeiMaName} rushes forward, you follow her through the illusion masking the entrance. The moment it drops, you are both standing on a teleportation formation that is already activating. You reach for ${aeiMaName}, but the formation completes before either of you can get clear and takes you both with it.`,
                          },
                          {
                            kind: 'text',
                            text: `With a blinding flash of light, the disorientation fades, and you find yourself in an expansive hollow with ${aeiMaName} beside you. Glimmerstones set at even intervals dimly light the massive cave. As your eyes adjust, you realize this is someone's cultivation chamber. The cave is silent.`,
                          },
                        ],
                      },
                      {
                        condition: '1',
                        children: [
                          {
                            kind: 'text',
                            text: `As ${aeiMaName} rushes forward, you follow her through the illusion masking the entrance. The moment it drops, you are both standing on a teleportation formation that is already activating. You shove ${aeiMaName} beyond the circle's edge, then try to follow. The formation completes before you can get clear and takes you with it.`,
                          },
                          {
                            kind: 'text',
                            text: `With a blinding flash of light, the disorientation fades, and you find yourself alone in an expansive hollow. Glimmerstones set at even intervals dimly light the massive cave. As your eyes adjust, you realize this is someone's cultivation chamber. The cave is silent.`,
                          },
                          {
                            kind: 'text',
                            text: `${aeiMaName} is not here. You scan the cave for another way out.`,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'clearCharacter',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: `Making a short lap around the chamber, you find a book laying open, a number of spirit beast parts from the plateau, and a secondary chamber that is filled with blood and remains.`,
          },
          {
            kind: 'label',
            label: 'caveExamining',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Examine the book.`,
                showCondition: 'caveDiary == 0',
                children: [
                  {
                    kind: 'text',
                    text: `Stepping forward you examine the book. There appears to be date keeping involved, leading to the belief that this must be a diary of the owner of this cave.`,
                  },
                  {
                    kind: 'text',
                    text: `<i>"7th day of the 9th Month<br> I have spent months here, doing things as cautiously as I can but the progress I'm making is miserable! How on earth can anyone possibly see this as a valid cultivation path?! I need strength to continue, but I can't get strength without risking my life!"</i>`,
                  },
                  {
                    kind: 'text',
                    text: `<i>"I've kidnapped a small number of elderly members from the nearby villages, but I've barely made any progress despite that unending, soul-wrenching pain. I can't keep up with this. It seems I'll finally have to seek out weak cultivators. Hopefully they make this all worth it."</i>`,
                  },
                  {
                    kind: 'text',
                    text: `<i>"26th day of the 11th Month<br> <b>BLAST THOSE LIARS!!</b> Who in their right minds can be so unilaterally devoted as to believe this bullshit! I finally got my hands on a number of cultivators. Sure assimilating their soul brought me understanding and power, but that damned wretched pain was even worse than before!"</i>`,
                  },
                  {
                    kind: 'text',
                    text: `<i>"Every damned day now, I worry those Nine Mountain bastards will catch on and hunt me down, and for <b>WHAT?</b> There must be a better way to do this. I can put up with the pain, albeit barely, but the more disappearances the sooner I'm hunted down. And at the rate I'm going, I won't even be a piddling Meridian Opening figure before I'm crushed ruthlessly for what I'm doing. I must find an alternative..."</i>`,
                  },
                  {
                    kind: 'text',
                    text: `<i>"18th day of the 2nd Month<br> I can't believe this works! How have these fools not thought of this? If people are too much of a risk, simply consume the beasts instead!"</i>`,
                  },
                  {
                    kind: 'text',
                    text: `<i>"It's so obvious, and no one cares if those creatures vanish, rather they'll laude me with praise! Hahaha just watch, I'll advance leaps and bounds without a care in the world, then I'll return and mock those other demonic cultivators for blindly following! Haha!"</i>`,
                  },
                  {
                    kind: 'text',
                    text: `<i>"9th day of the..<br> Screw the date! I'm almost a Meridian Opening expert! I've been so focused and diligent, no one can compete with me! Alas, at this stage I still have to eat, but who knew that spirit beasts were so.... delicious?"</i>`,
                  },
                  {
                    kind: 'text',
                    text: `<i>"13th....<br>My breakthrough.... was a success.... but I'm still..... hungry."</i>`,
                  },
                  {
                    kind: 'text',
                    text: `The remaining pages of writing are at times singular words amongst scribbles at best, and barely full letters and smears of blood.`,
                  },
                  {
                    kind: 'flag',
                    flag: `caveDiary`,
                    value: `1`,
                    global: false,
                  },
                  {
                    kind: 'text',
                    text: `Pondering the implications of what you just read, you return to where you were.`,
                  },
                  {
                    kind: 'gotoLabel',
                    label: `caveExamining`,
                  },
                ],
              },
              {
                text: `Take the beast parts.`,
                showCondition: `caveBeastParts == 0`,
                children: [
                  {
                    kind: 'text',
                    text: `You move to the table and collect a small number of parts from the pile of ${feathzui.name} and ${houlu.name} gore.`,
                  },
                  {
                    kind: 'addMultipleItem',
                    items: [
                      {
                        item: feathzuiBeak,
                        amount: `4`,
                      },
                      {
                        item: houluHorn,
                        amount: `3`,
                      },
                      {
                        item: smallClaw,
                        amount: `9`,
                      },
                      {
                        item: thinFur,
                        amount: `7`,
                      },
                    ],
                  },
                  {
                    kind: 'flag',
                    flag: 'caveBeastParts',
                    value: `1`,
                    global: false,
                  },
                  {
                    kind: 'text',
                    text: `With the materials stored, you move to examine the remainder of the room.`,
                  },
                  {
                    kind: 'gotoLabel',
                    label: `caveExamining`,
                  },
                ],
              },
              {
                text: `Examine the side chamber.`,
                showCondition: 'caveSideChamber == 0',
                children: [
                  {
                    kind: 'text',
                    text: `As you step into the side chamber, you see what your earlier glance did not catch. The first stretch is familiar: scattered spirit beast parts, torn and bloody. Deeper in, the remains change. The bodies here are whole and undismembered, but collapsed inward, the hides pulled tight against the bone as if something has been drawn out of them.`,
                  },
                  {
                    kind: 'text',
                    text: `A careful examination shows that while most are dead, there are still a few that <b><i>seem</i></b> alive. There is no light in their eyes, no reaction when you pass your hand before their faces. Further in, past the last of the spirit beasts, there are people. Mortals and cultivators, arranged the same as the beasts behind you: collapsed inward, dry, their mouths still open. They are not dead.`,
                  },
                  {
                    kind: 'flag',
                    flag: `caveSideChamber`,
                    value: `1`,
                    global: false,
                  },
                  {
                    kind: 'text',
                    text: `You make your way back to the main chamber.`,
                  },
                  {
                    kind: 'gotoLabel',
                    label: `caveExamining`,
                  },
                ],
              },
              {
                text: `Look around for an exit.`,
                showCondition: `caveDiary == 1 && caveSideChamber == 1`,
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: `Without much success, you can't find anything that would allow you to escape this cave. Lacking another option, you move on to drawing a formation that would send you to the sect's rendezvous position.`,
          },
          {
            kind: 'text',
            text: `With a lack of materials, the dim lighting, and not knowing where you currently are, the progress is slow. Calculations are extensive and extraordinarily difficult. As you're finishing the beginning layout, you are interrupted. A muted light is leaking from beneath the prayer mat at the far side of the room. Preparing yourself for anything, you wait, only to see a figure appear above the mat. A man covered in blood and gore, his eyes wild and glazed, he looks as if he's acting purely on instinct.`,
          },
          {
            kind: 'text',
            text: `Noticing you across the cave, this man roars with a noise a human should never make, before rushing forward at you.`,
          },
          {
            kind: 'combat',
            enemies: [insaneDemonicCultivatorEnemy],
            victory: [
              {
                kind: 'text',
                text: `The fight ends with you striking the man down. Not once did he attempt to communicate or pull back. His entire approach was offense without defense, a body that had replaced one instinct with another.`,
              },
              {
                kind: 'text',
                text: `His arrival revealed the formation hidden under the prayer mat. Stepping into it and activating it, you are transported out to a small rocky outcrop on top of the ${gaoyuPlateauName}.`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `The man's reckless manner of fighting overwhelms you. He ignores all forms of attack, allowing wounds to cover him, solely to injure you grievously in exchange. You pick up on his lacking intelligence. Kicking up a pile of flesh from the spirit beast pile, you rush to the prayer mat to activate the formation.`,
              },
              {
                kind: 'text',
                text: `With the man distracted, the formation activates and you flash out of the cave, landing on a rocky outcrop atop the ${gaoyuPlateauName}.`,
              },
            ],
          },
          {
            kind: 'text',
            text: `You recognize the area. You head to the sect's rendezvous point to report your findings.`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: `Report your findings at the sect rendevous in ${gaoyuPlateauName}.`,
      event: {
        location: gaoyuPlateauName,
        steps: [
          {
            kind: 'text',
            text: `Your arrival at the nearly empty camp goes largely unnoticed. Making your way to the center tent, you enter to make your report.`,
          },
          {
            kind: 'speech',
            character: innerFemaleSectDiscipleActor,
            pose: 'worried',
            text: `"That sounds to be the work of a demonic cultivator. He seems to have been a fool who attempted their dirty arts on not just mortals and cultivators, but on beasts too. Serves him right, given our hunts of these evil beings. Even we know by now that all they care about is assimilating others and reaching their so-called soul resonance."`,
          },
          {
            kind: 'speech',
            character: innerFemaleSectDiscipleActor,
            text: `"Looks like he got impatient and lost his sense of self and reason after absorbing the beasts. Luckily, these sorts of things strip the user of their mind and leave them as mindless as any other beast, so their threat as a demonic cultivator drops significantly. We'll report this and collect a task force and handle anything leftover. Your findings were monumental, but equally dangerous. In the future, be more careful. A seedling like yourself is a valuable asset. You may return to the sect, you'll be rewarded for what you've done."`,
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      hint: `Collect your reward from the sect.`,
      character: curatorName,
      event: [
        {
          kind: 'flag',
          flag: curatorUnlocked,
          value: '1',
          global: true,
        },
        {
          kind: 'speech',
          character: curatorName,
          pose: 'smiling',
          text: `"Well, well. Welcome back {forename}. Who would've thought the one who initially reported the matter would also be the one to solve the problem! Your diligence and care for the surrounding villages is clear to see. You're very commendable {forename}, and the sect thinks so as well, seeing as another impressive reward has been divvied out for you. You're entering the spotlight {forename}, and your actions and ideals are clear for us to see. Keep it up."`,
        },
        {
          kind: 'speech',
          character: curatorName,
          pose: 'serious',
          text: `The curator straightens up from the counter, sets both hands flat on the surface, and nods. "{forename}. For your act of rooting out evil and stopping the loss of life due to the acts of this demonic cultivator, the sect hereby grants you these formulas. Utilizing and wearing these items will be a marker of importance to outsiders, showing the care and interest the sect places upon you!"`,
        },
        {
          kind: 'addRecipe',
          recipe: exaltedMountainArmorRecipe.name,
        },
        {
          kind: 'addRecipe',
          recipe: exaltedMountainCleaverRecipe.name,
        },
        {
          kind: 'speech',
          character: curatorName,
          pose: 'smiling',
          text: `"I look forward to seeing your progress, {forename}. The more I see, the more certain I am that the sect can count on you. Go on now, word has already been sent to the local village chiefs. Thank you for your hard work."`,
        },
      ],
    },
  ],
  rewards: [],
};
