import { TreasureTile } from '../../../../types/expedition';
import { ceremonialWickblade } from '../../../items/artefacts/ceremonialWickBlade';
import { illumeCrucible, illumeCruciblePlus } from '../../../items/cauldron/illumeCrucible';
import { lanternFestivalRobe } from '../../../items/clothing/lanternFestivalRobe';
import { flaringConcoction } from '../../../items/concoctions/flaringConcoction';
import { lostEraTotemDevices } from '../../../items/device/lostEraTotem';
import { flaringEnergiesFormationMap } from '../../../items/formation/qiDensity/flaringEnergiesFormation';
import { aegisLeaf } from '../../../items/material/aegisLeaf';
import { bloomingBrilliance } from '../../../items/material/bloomingBrilliance';
import { divineFuryLotus } from '../../../items/material/divineFuryLotus';
import { burningEmberLotus } from '../../../items/mount/burningEmberLotus';
import { emberFlamePill } from '../../../items/pills/combatPills/emberflamePill';
import { ancientFlaringPillMap } from '../../../items/pills/combatPills/flaringPill';
import { ancientHealingPillMap } from '../../../items/pills/combatPills/healingPill';
import { shiningPill } from '../../../items/pills/consumablePills/shiningPill';
import { explosivePill } from '../../../items/pills/craftingPills/explosivePill';
import { ragingPill } from '../../../items/pills/craftingPills/ragingPill';
import { taiKongReagentMap } from '../../../items/pills/craftingReagents/taiKongReagent';

import apprenticeIcon from '../../../../assets/expedition/alchemyApprentice.png';
import masterIcon from '../../../../assets/expedition/alchemyMaster.png';
import gardenIcon from '../../../../assets/expedition/ancientGarden.png';
import decrepitIcon from '../../../../assets/expedition/crumbledTemple.png';
import solitaryIcon from '../../../../assets/expedition/isolatedTemple.png';
import shrineIcon from '../../../../assets/expedition/shrineRuins.png';

import {
  ancientGardenName,
  crumbledFurnaceDenName,
  decrepitTempleName,
  masterAlchemistChamberName,
  ripplingDistortionsName,
  sealedCraftingChamberName,
  shrineRuinsName,
  solitaryTempleName,
} from './taiKongLocations/taiKongLocationNames';
import { portalEntrance } from '../../../items/pillarShards/pc/channelling/heavenlySword/portalEntrance';
import { portalExit } from '../../../items/pillarShards/pc/channelling/heavenlySword/portalExit';
import { getCraftSkillCap } from '../../../../util/getCraftSkillCap';
import { marbledBone } from '../../../items/material/bone';
import { marbledClaw } from '../../../items/material/claw';
import { witheringFiber } from '../../../items/material/witheringFiber';
import { marbledScale } from '../../../items/material/scale';

import ripplingDistortionIcon from '../../../../assets/expedition/ripplingDistortionIcon.png';
import crumbledFurnaceIcon from '../../../../assets/expedition/crumbledFurnaceIcon.png';

import ripplingBG from '../../../../assets/expedition/backgrounds/ripplingDistortionsBG.png';
import crumbledBG from '../../../../assets/expedition/backgrounds/crumbledFurnaceBG.png';
import sealedCraftingChamberBG from '../../../../assets/expedition/backgrounds/sealedCraftingChamberBG.png';
import masterAlchemistBG from '../../../../assets/expedition/backgrounds/masterAlchemistBG.png';
import ancientGardenBG from '../../../../assets/expedition/backgrounds/ancientGardenBG.png';
import decrepitTempleBG from '../../../../assets/expedition/backgrounds/decrepitTempleBG.png';
import isolatedTempleBG from '../../../../assets/expedition/backgrounds/isolatedTempleBG.png';
import shrineBG from '../../../../assets/expedition/backgrounds/shrineRuinsBG.png';

export const portalTreasureTile: TreasureTile = {
  kind: 'treasure',
  name: ripplingDistortionsName,
  icon: ripplingDistortionIcon,
  bg: ripplingBG,
  description:
    'This region winds your senses back and forth. At times you feel yourself both ahead of and behind you, and others the distance ahead feels like it drags on endlessly.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `You can't remember when the world stopped making sense. Staring at yourself from across a river did not make that any easier. Look behind, you see yourself walking away. Look to the left, you're corking your canteen. You turn your footing and find yourself in a clearing, the river far in the distant past behind you. Or maybe ahead of you.`,
    },
    {
      kind: 'text',
      text: `You go left and find yourself in front of a mountain. You go right and see the exact same mountain, only it's night instead of day. You stare at the jagged rocks long enough that your future self has decided to try scaling it, then stay until your past self meets your shoulder. Both of you look confused.`,
    },
    {
      kind: 'text',
      text: `At some point, the conclusion arrives that doing nothing might be the best course of action. You make a campfire as the moon settles above. Within moments, a whole dozen {forename} {surname}'s stare at the newcomer to the group. As one, you all shrug, and go your separate ways.`,
    },
    {
      kind: 'text',
      text: `You also can't remember when the world <b>started</b> making sense again. Maybe it was around the fourteenth time you saw the same bush. Or maybe it was a few seconds ago. Regardless, the shard in your hand feels like it has the same properties as your experience. You don't know why you think that, exactly. Or how you found it.`,
    },
    {
      kind: 'text',
      text: `Mulling over the bespoke experience, you pocket the shard and set out to forget this whole ordeal ever happened. Maybe it never did, or maybe it hasn't happened yet.`,
    },
    {
      kind: 'addToFound',
      items: [
        {
          item: { name: portalEntrance.name },
          count: 1,
        },
        {
          item: { name: portalExit.name },
          count: 1,
        },
      ],
    },
  ],
};

export const alchemlyBranchTreasureTile: TreasureTile = {
  kind: 'treasure',
  name: crumbledFurnaceDenName,
  icon: crumbledFurnaceIcon,
  bg: crumbledBG,
  description:
    'A complex of buildings centered around a massive decayed and split cauldron. It looks to have been a gathering hub for alchemists long ago.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `The crumbled outline of a once great structure dominates the dry, dusty landscape. Easily seen from a distance, its stonework streets have been worn rough by wind and time. Rusted iron matches poorly with tarnished silver and gold on barely upright frames, with each only growing more ornate the closer it gets to the central structure.`,
    },
    {
      kind: 'text',
      text: `The central structure is of better make than the surrounding ruins. That has not stopped it from decaying. Intuition guides you towards the giant cauldron at the center, past tables and counters made of beautiful marble long since cracked.`,
    },
    {
      kind: 'text',
      text: `The whole space is large enough to have accommodated dozens of crafting rooms. Each would've been resplendent in its day. You can't help but reminisce of what great works must have taken place here, what works of art this society must have created.`,
    },
    {
      kind: 'text',
      text: `One room catches your attention. Sheltered within the inner structure, it escaped the worst of time's erosion. You spot a well preserved container among the decay, and a furnace that looks like it has one more good use left before it joins the ghosts of its peers. The craft looks like it was half-finished.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Take the salvageable contents`,
          children: [
            {
              kind: 'text',
              text: `You take the survivng contents. Perhaps you can put the reagents within to better use than whatever the original intent would have been. Satisfied with your gains, you wander the halls for a bit before setting out.`,
            },
            {
              kind: 'addToFound',
              items: [
                {
                  item: { name: ancientFlaringPillMap.pillarCreation.name },
                  count: 2,
                },
                {
                  item: { name: ancientHealingPillMap.pillarCreation.name },
                  count: 3,
                },
                {
                  item: { name: shiningPill.name },
                  count: 1,
                },
                {
                  item: { name: flaringConcoction.name },
                  count: 2,
                },
                {
                  item: { name: taiKongReagentMap.pillarCreation.name },
                  count: 3,
                },
              ],
            },
          ],
        },
        {
          text: `Recondense the remnants anew`,
          condition: {
            kind: 'socialStatistic',
            stat: 'craftskill',
            amount: getCraftSkillCap('pillarCreation', 'Early'),
          },
          children: [
            {
              kind: 'text',
              text: `Maintaining the flame's balance takes considerable effort. By the end, you're left with the last legacy of a now forgotten civilization of alchemists. The furnace cracks, its last function performed and purpose fulfilled. Satisfied with your gains, you wander the halls for a bit before setting out.`,
            },
            {
              kind: 'addToFound',
              items: [
                {
                  item: { name: ancientFlaringPillMap.pillarCreation.name },
                  count: 4,
                },
                {
                  item: { name: ancientHealingPillMap.pillarCreation.name },
                  count: 3,
                },
                {
                  item: { name: shiningPill.name },
                  count: 2,
                },
                {
                  item: { name: flaringConcoction.name },
                  count: 5,
                },
                {
                  item: { name: taiKongReagentMap.pillarCreation.name },
                  count: 4,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const alchemyApprenticeAlcoveTreasureTile: TreasureTile = {
  kind: 'treasure',
  name: sealedCraftingChamberName,
  icon: apprenticeIcon,
  bg: sealedCraftingChamberBG,
  description:
    'The only surviving room in the ruins of a massive construct. Many of the remnant signs indicate an alchemy apprentice resided within.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `The building was meant to be seen for miles around, or so it would have been described before it collapsed. At the edge of where the plains turn into a series of rolling hills, you could mistake its rubble for just another outcrop of rocks. Few, if any, of its rooms have survived.`,
    },
    {
      kind: 'text',
      text: `You make towards the ruins anyway, seeking salvage or lost history. From the crumbled remains you can piece together how beautiful the structure would have been in its prime. It's near the center of the structure that you find what you had hoped. A single room that has managed to survive until your search.`,
    },
    {
      kind: 'text',
      text: `The door is still on its hinges. That was, until you opened it. Setting it down gently next to the frame, you enter and study what must have once been an apprentice alchemist's retreat. Books whose writings have long since turned to dust, shattered glass of cases, vials, and bottles. A fractured teacup. All you can do is salvage what remains.`,
    },
    {
      kind: 'addToFound',
      items: [
        {
          item: { name: emberFlamePill.name },
          count: 2,
        },
        {
          item: { name: ragingPill.name },
          count: 3,
        },
        {
          item: { name: explosivePill.name },
          count: 1,
        },
        {
          item: { name: flaringConcoction.name },
          count: 1,
        },
      ],
    },
    {
      kind: 'text',
      text: `At the center you find one last treasure. Extracting it is a harrowing process of carefully assessing fracture points and where it needs repair. With delicate precision it comes away from its resting place. The lasting legacy of whomever once called this place home. Their cauldron, now yours.`,
    },
    {
      kind: 'addToFound',
      items: [
        {
          item: { name: illumeCrucible.name },
          count: 1,
        },
      ],
    },
    {
      kind: 'text',
      text: `You lift the cauldron free and carry it out, taking one last look around and imagining who once worked their art here.`,
    },
  ],
};

export const alchemyMasterAlcoveTreasureTile: TreasureTile = {
  kind: 'treasure',
  name: masterAlchemistChamberName,
  icon: masterIcon,
  bg: masterAlchemistBG,
  description:
    'The only surviving room in the ruins of a massive construct. Many of the remnant signs indicate an alchemy master resided within.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `What once was a grand structure lies in rubble ahead. The ornate and gilded pillars lie fallen and split, the jade etched tiles left in pieces. In the center of it all stands walls that glow sporadically.`,
    },
    {
      kind: 'text',
      text: `As you approach closer you recognize them to be what once were interior walls, this standing portion was a room! You trace along the walls until you find a door which suprisingly opens with little resistance. It's as if time took everything but this room.`,
    },
    {
      kind: 'text',
      text: `Stepping within you find a preserved alchemy workshop. Tools, bins, ingredients, and receipts are everywhere. While the formations preserved the walls, it seems time still found it's way in, as much of the items are brittle and useless.`,
    },
    {
      kind: 'text',
      text: `That is until you find a table in the very back, still glowing incandescently. Protected within the glowing array is a cauldron like you've never seen before. You gingerly remove the lid to find that it had been protecting its contents ever since it was left alone.`,
    },
    {
      kind: 'addToFound',
      items: [
        {
          item: { name: illumeCruciblePlus.name },
          count: 1,
        },
        {
          item: { name: emberFlamePill.name },
          count: 4,
        },
        {
          item: { name: ragingPill.name },
          count: 5,
        },
        {
          item: { name: explosivePill.name },
          count: 3,
        },
        {
          item: { name: flaringConcoction.name },
          count: 3,
        },
      ],
    },
    {
      kind: 'text',
      text: `With your hands full of all sorts of lost era alchemical creations, you do a final pace before leaving.`,
    },
  ],
};

export const ancientGarden: TreasureTile = {
  kind: 'treasure',
  name: ancientGardenName,
  icon: gardenIcon,
  bg: ancientGardenBG,
  description:
    'A dry and arid field once used for growing medicinal herbs. A select few spots still retain some qi undulations.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `With walls large enough to survive the world's collapse, you stumble into an area, flat and clear. What these walls sheltered seems to have once been a flourishing garden, now reduced to dry, arid earth and empty beds.`,
    },
    {
      kind: 'text',
      text: `Wandering the beds, one space stands out. A standalone hill that leads into a deep cellar. The stairs lead down for several minutes until the earth cools and darkness envelops you. Sacks of goods that have long since rotted line the storage space. You take stock of the find, resolved to find something worth salvaging.`,
    },
    {
      kind: 'text',
      text: `In the far back, you locate something that has managed to survive. A metal box that holds sealed containers, each labeled with the names of recognizable rare herbs. Additionally a scroll case and a smaller box hidden beneath it all. The scroll seems to depict a formation, of which you can\'t immediately ascertain.`,
    },
    {
      kind: 'text',
      text: `Within the smaller box, you find a construct that carries an aura of time. Inspecting it further, it bears a minor resemblance to the devices used in garden plots to this day.`,
    },
    {
      kind: 'text',
      text: `With some trifling rewards recovered, you pack your things and head back into the wasteland.`,
    },
    {
      kind: 'addToFound',
      items: [
        {
          item: { name: flaringEnergiesFormationMap.pillarCreation.name },
          count: 1,
        },
        {
          item: { name: lostEraTotemDevices.pillarCreation.name },
          count: 1,
        },
        {
          item: { name: bloomingBrilliance.name },
          count: 2,
        },
        {
          item: { name: aegisLeaf.name },
          count: 4,
        },
        {
          item: { name: divineFuryLotus.name },
          count: 6,
        },
      ],
    },
  ],
};

export const crumbledTemple: TreasureTile = {
  kind: 'treasure',
  name: decrepitTempleName,
  icon: decrepitIcon,
  bg: decrepitTempleBG,
  description:
    "A shattered and crumbling temple of sorts. Clearly of high status, although it didn't overcome the test of time.",
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `The ruins of a once grand temple are all that is left in this area. Sagging beams, missing portions of roofing, and entire walls indicate centuries, or even millennia, have passed since anyone has seen this place.`,
    },
    {
      kind: 'text',
      text: `As you wander through the rubble filled halls you find occasional surviving murals. They all share the same theme, dancing flames of all kinds. The closer you get to the center of the temple the larger and more intense these flames are depicted.`,
    },
    {
      kind: 'text',
      text: `Passing through a final grand archway you arrive at the central chamber. A massive statue stands in the center point, a gargantuan flame, and despite large portions having crumbled away, it's grandeur is untouched. Surrounding it are all sorts of smaller flame statues, almost as if... prostrating towards royalty.`,
    },
    {
      kind: 'text',
      text: `Situated on an altar just below lies a large box. Through thick layer of dust and fallen chunks of stone you can make out faded designs. Each one more ornate than the last, these gilded inset patterns scream of the attention to detail that went into making this case.`,
    },
    {
      kind: 'text',
      text: `Curious of what such a precious box may contain, you slowly shift the lid away to find the interior was inscribed with extremely condensed preservation formations. The decadence used for the contents is above anything you've seen. Unwrapping the contents you find the offerings that were so dearly treasured.`,
    },
    {
      kind: 'addToFound',
      items: [
        {
          item: { name: burningEmberLotus.name },
          count: 1,
        },
        {
          item: { name: aegisLeaf.name },
          count: 3,
        },
        {
          item: { name: witheringFiber.name },
          count: 2,
        },
        {
          item: { name: marbledScale.name },
          count: 3,
        },
      ],
    },
    {
      kind: 'text',
      text: `An item fashioned into an intricate lotus, crafted with function as seemingly an after thought. It give the impression it was used for religious purposes above all else. Unsure if you can put it to use, you store it away for now. Paying respects to whatever being oversaw this temple, you take a final glance before turning and leaving.`,
    },
  ],
};

export const isolatedTemple: TreasureTile = {
  kind: 'treasure',
  name: solitaryTempleName,
  icon: solitaryIcon,
  bg: isolatedTempleBG,
  description:
    'A mountaintop temple. Despite being highly exposed perched upon the peak of a mountain, this temple has largely survived untouched.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `You spot a massive structure resting atop a far mountain, even from afar the walls gleam and reflect light, and signs of damage are few and far between. Changing directions, you quickly find yourself heading towards it.`,
    },
    {
      kind: 'text',
      text: `As the minutes turn into hours, you realize you've been traveling at breakneck speeds, but the structure has only gotten marginally closer. From afar the mountain didnt seem this big, and the distance manageable. Landing at the base of the mountain, you look up trying to solve the issue.`,
    },
    {
      kind: 'text',
      text: `Just as you land you feel a ripple pass through you and a nauseating twist in your gut that slowly vanishes. Warily looking around, nothing else seems to have changed, but the mist that hung around the temple has disappeared.`,
    },
    {
      kind: 'text',
      text: `You pace around while inspecting for any incongruity before glancing up at the temple. Suddenly, you realize that the simple range you've traversed during your investigation has brought you closer to the temple than hours of flight.`,
    },
    {
      kind: 'text',
      text: `Shocked and intrigued, you realize that perhaps some sort of limit on flight was imposed. With a final glance around, you begin hiking to the temple. Within the hour you find yourself at the gates at the peak, not a soul disturbing your ascent.`,
    },
    {
      kind: 'text',
      text: `It seems whatever restrictions in place barring flight also work to fend off the unstable creatures of this world as well. Pushing open the ornate doors, you find the interior is a massive single hall. Thousands could be housed comfortably, and hundreds of pews are setup to face a raised stage at the rear end.`,
    },
    {
      kind: 'text',
      text: `A massive statue spanning wall to wall, floor to ceiling, made of materials you have never seen dominates the space atop the stage. Glowing red at times, shifting to a fierce orange, and then to a mellow yellow, the statue depicts a burning flame and the grandeur emanating from it is unmatched. A plaque at the base reads: "Our mother flame, all encompassing and loving, protecting and warm to us all. Fierce and strict to those who transpire against Tai Kong. May her flame burn forevermore."`,
    },
    {
      kind: 'text',
      text: `The residents here clearly worshipped some sort of flame, but it isn't clear if this being still exists, or existed at all. Turning to look around, you find a compartment in the lecturn center stage. Opening it up, you find carefully wrapped goods, ones perhaps used by whoever lead the clergy.`,
    },
    {
      kind: 'addToFound',
      items: [
        {
          item: { name: lanternFestivalRobe.name },
          count: 1,
        },
        {
          item: { name: bloomingBrilliance.name },
          count: 2,
        },
        {
          item: { name: divineFuryLotus.name },
          count: 7,
        },
        {
          item: { name: marbledClaw.name },
          count: 3,
        },
      ],
    },
    {
      kind: 'text',
      text: `These robes appear to be fashioned after more practical designs, but modified for use in a ceremonial context. Despite that, you store it and the remaining offerings safely away. You briefly glance once more at the idol before turning and leaving.`,
    },
  ],
};

export const shrineRuins: TreasureTile = {
  kind: 'treasure',
  name: shrineRuinsName,
  icon: shrineIcon,
  bg: shrineBG,
  description:
    'The ruins of a small shrine. Scattered debris leaves much to the imagination of what once stood here.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `The dusty rubble that covers the area reminds you of volcanic valleys post eruption. The stones so brittle a light step causes more collapse.`,
    },
    {
      kind: 'text',
      text: `With every step dust is kicked up inviting a foreboding feeling. Your senses are taut straining to catch the slightest sign of oddity.`,
    },
    {
      kind: 'text',
      text: `Just as you reach the center of what once was the primary building, a loud booming noise resounds and you jump up to prepare for combat, only to find that all it was, was a wall succumbing to time and crashing to the ground.`,
    },
    {
      kind: 'text',
      text: `Landing and walking towards it you realize it was hiding a room. Perhaps at one time there was a release to allow the wall to spin open. Now revealed you walk forth and investigate what was kept within.`,
    },
    {
      kind: 'text',
      text: `Most everything has crumbled to dust, useless after millennia untouched. You quickly spend time gathering what survived amongst the shelves.`,
    },
    {
      kind: 'addToFound',
      items: [
        {
          item: { name: bloomingBrilliance.name },
          count: 3,
        },
        {
          item: { name: divineFuryLotus.name },
          count: 5,
        },
        {
          item: { name: marbledBone.name },
          count: 2,
        },
      ],
    },
    {
      kind: 'text',
      text: `With the extremities cleared, you turn your attention to the main focal point of the room. An altar stands with a peculiar blade resting within a glass case. Waxy hilt and a razor sharp blade, its design is so foreign but alluring.`,
    },
    {
      kind: 'text',
      text: `You slowly remove the glass and pick up the blade. The handguard and pommel are not suited for your hand and you can't tell who or what it was designed for. Regardless, your typical method of artefact utilization isn't hand to hand combat anyway.`,
    },
    {
      kind: 'addToFound',
      items: [
        {
          item: { name: ceremonialWickblade.name },
          count: 1,
        },
      ],
    },
    {
      kind: 'text',
      text: `You quickly wrap and store the blade away and turn to leave the desolate surroundings.`,
    },
  ],
};

export const taiKongTreasureTiles: TreasureTile[] = [
  portalTreasureTile,
  alchemlyBranchTreasureTile,
  alchemyApprenticeAlcoveTreasureTile,
  alchemyMasterAlcoveTreasureTile,
  ancientGarden,
  crumbledTemple,
  isolatedTemple,
  shrineRuins,
];
