import { GameLocation } from '../../../types/location';
import { jingdiRiseName, mausoleumGateName, shanluFoothillsName } from '../locationNames';
import { jingdiRise } from './jingdiRise';
import { mausoleumGate } from './mausoleumGate';

import icon from '../../../assets/locations/icon/shanluFoothills.png';
import bg from '../../../assets/locations/bg/shanluFoothills.png';
import { caojingCulling } from '../../quests/qiCondensationLocations/shanluFoothillsMissions';
import { caojing } from '../../monsters/qiCondensation/caojing';
import { hucao } from '../../monsters/qiCondensation/hucao';
import { alpha } from '../../../util/alphaBuff';
import { caojingLeaf } from '../../items/treasure/caojingLeaf';
import { hucaoClaw } from '../../items/treasure/hucaoClaw';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { shanluStarRaiderEncounter } from '../../events/fallenStar/shanluStarRaiderEncounter';
import { tidalHarvestCauldronIII } from '../../items/cauldron/tidalHarvestCauldron';

import { tidalCauldronDiscovered } from '../../flags/eventFlags';

export const shanluFoothills: GameLocation = {
  name: shanluFoothillsName,
  battleArena: 'dryScrub',
  description:
    'You pass rolling crop fields and rough grassland on the approach to Shen Henda City. Farmers work small plots beside the road while spirit beasts prowl the fields. Cultivators hunt them for training and sell their hides and parts in the city.',
  realm: 'qiCondensation',
  realmProgress: 'Early',
  image: bg,
  icon: icon,
  screenEffect: 'sun',
  music: 'North',
  ambience: 'Field',
  size: 'normal',
  position: { x: -297, y: -1465 },
  unlocks: [
    {
      location: mausoleumGate,
      distance: 9,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: "Slowly, after what feels like an eternity of travelling, a new shape appears on the horizon. A vast city, full of great spires and pagodas that stretch up towards the sky. Above it, just barely hidden by clouds, floats another city, even more majestic than the one below. A crowd of people stretch out from the great gate at the city's southern extent, eagerly awaiting the opportunity to enter.",
        },
        {
          kind: 'location',
          location: mausoleumGateName,
        },
      ],
    
      waypoints: [{ x: -166, y: -1499 }, { x: -195, y: -1572 }, { x: -126, y: -1656 }, { x: -140, y: -1733 }],
},
    {
      location: jingdiRise,
      distance: 6,
      exploration: 2,
      event: [
        {
          kind: 'text',
          text: 'In the eastern reaches of the Shanlu Foothills rises a great rock, standing out proudly amongst the lesser hills around it. Qi rolls from it in waves, sending a tingling through your body and urging you to go to it, to explore it, to surrender yourself to it.',
        },
        {
          kind: 'location',
          location: jingdiRiseName,
        },
      ],
    
      waypoints: [{ x: 207, y: -1259 }, { x: 647, y: -1281 }, { x: 882, y: -1053 }, { x: 1114, y: -1109 }],
},
  ],
  missions: [
    {
      realm: 'qiCondensation',
      rarity: 'mundane',
      quest: caojingCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: caojing,
      intro: [
        {
          kind: 'text',
          text: 'A low, rumbling growl sounds from the waving grass bordering the road, before what was once vegetation resolves into the form of a Caojing. A Caojing whose eyes are filled with a burning hunger, and focused on you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: hucao,
      intro: [
        {
          kind: 'text',
          text: 'A strange yipping bark splits the air, before a red-furred beast bursts through the waving grass and skids to a stop on the road ahead of you. Flicking its head it bares its teeth, turns towards you, and charges.',
        },
      ],
    },
  ],
  events: [
    shanluStarRaiderEncounter,
    {
      rarity: 'transcendent',
      condition: `${tidalCauldronDiscovered} == 0`,
      pity: true,
      event: [
        {
          kind: 'text',
          text: 'You find the remnants of an old camp at the edge of a stream. The fire pit has gone cold, the provisions rotted to nothing. Set apart from the rest, a cauldron with its carry-lock still engaged. The formation rings along its rim are still turning, two concentric systems cycling with no one tending them.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave it',
              children: [
                {
                  kind: 'text',
                  text: 'You walk on. The cauldron keeps cycling behind you.',
                },
                { kind: 'exit' },
              ],
            },
            {
              text: 'Search the camp before approaching',
              children: [
                {
                  kind: 'text',
                  text: 'You pick through the debris around the fire pit and find a cultivation log, water-damaged and swollen, most of its pages fused together. One near the back is still legible: a diagram of the outer ring with a note scrawled alongside it. "Outer ring draws qi inward as it turns. Lock it during the draw, not after. Lock at the peak and the draw reverses on itself -- the anchor reads garbage. Catch it on the way up or the way down."',
                },
              ],
            },
            {
              text: 'Approach the cauldron',
              children: [],
            },
          ],
        },
        // tcPhase: 1 = locking outer ring, 2 = locking inner ring
        // tcPos: 1–5, current position in the cycle
        { kind: 'flag', flag: 'tcQuality', value: '1', global: false },
        { kind: 'flag', flag: 'tcPhase', value: '1', global: false },
        { kind: 'flag', flag: 'tcPos', value: '1', global: false },
        {
          kind: 'text',
          text: 'You step up to the cauldron. The outer ring is turning slow circles above the rim. As it rotates, qi streams inward along its surface, building and then fading with each revolution. The carry-lock has two trigger points. The outer ring must be anchored first.',
        },
        // === SINGLE LOOP ===
        { kind: 'label', label: 'tcRingCycle' },
        // Outer ring state descriptions
        {
          kind: 'text',
          condition: 'tcPhase == 1 && tcPos == 1',
          text: 'The outer ring begins to turn. A thin current of qi runs inward along the rim as the rotation picks up.',
        },
        {
          kind: 'text',
          condition: 'tcPhase == 1 && tcPos == 2',
          text: 'The outer ring reaches full speed. Qi rushes inward along the rim in a dense, unbroken current. You feel the pull against your outstretched hand.',
        },
        {
          kind: 'text',
          condition: 'tcPhase == 1 && tcPos == 3',
          text: 'The outer ring is slowing. The inward current of qi thins as the ring loses speed.',
        },
        {
          kind: 'text',
          condition: 'tcPhase == 1 && tcPos == 4',
          text: 'The outer ring has stopped. The qi above the rim disperses. The inward current is gone.',
        },
        {
          kind: 'text',
          condition: 'tcPhase == 1 && tcPos == 5',
          text: 'Both rings are still. The cycle has not yet restarted.',
        },
        // Inner ring state descriptions
        {
          kind: 'text',
          condition: 'tcPhase == 2 && tcPos == 1',
          text: 'The outer ring locks with a low hum. The inner ring sits stationary. You study it and see it runs opposite to the outer: instead of drawing qi inward, it pushes outward in short bursts. Right now it has not started moving.',
        },
        {
          kind: 'text',
          condition: 'tcPhase == 2 && tcPos == 2',
          text: 'The outer ring hums in its anchor. The inner ring is still, waiting on its phase.',
        },
        {
          kind: 'text',
          condition: 'tcPhase == 2 && tcPos == 3',
          text: 'The inner ring begins to turn. Short pulses of qi push outward from the rim as it picks up speed.',
        },
        {
          kind: 'text',
          condition: 'tcPhase == 2 && tcPos == 4',
          text: 'The inner ring reaches full speed. Qi bursts outward from the rim in rapid, sharp pulses. You feel each one through the casing.',
        },
        {
          kind: 'text',
          condition: 'tcPhase == 2 && tcPos == 5',
          text: 'The inner ring slows. The outward pulses weaken as the ring loses speed.',
        },
        // THE CHOICE — Lock choices use showCondition on phase;
        // Wait choices use showCondition on pos (one per position so they loop correctly).
        // "Lock inner ring" has no gotoLabel; it falls through to the reward below.
        {
          kind: 'choice',
          choices: [
            // --- LOCK OUTER RING ---
            {
              text: 'Lock the outer ring',
              showCondition: 'tcPhase == 1',
              children: [
                // Quality adjustments
                {
                  kind: 'flag',
                  condition: 'tcPos == 1',
                  flag: 'tcQuality',
                  value: 'tcQuality + 2',
                  global: false,
                },
                {
                  kind: 'flag',
                  condition: 'tcPos == 2',
                  flag: 'tcQuality',
                  value: 'tcQuality - 1',
                  global: false,
                },
                {
                  kind: 'flag',
                  condition: 'tcPos == 3',
                  flag: 'tcQuality',
                  value: 'tcQuality + 1',
                  global: false,
                },
                // Feedback texts
                {
                  kind: 'text',
                  condition: 'tcPos == 1',
                  text: 'You trigger the outer lock as the draw forms. The carry-lock catches it cleanly and sets anchor. The outer ring stills.',
                },
                {
                  kind: 'text',
                  condition: 'tcPos == 2',
                  text: 'You trigger the outer lock at the peak of the draw. The carry-lock engages but the formation jolts, the interrupted draw collapsing back on itself. The rings reset around the anchor.',
                },
                {
                  kind: 'text',
                  condition: 'tcPos == 3',
                  text: 'You trigger the outer lock as the draw winds down. The carry-lock catches the trailing edge and sets anchor. The outer ring settles.',
                },
                {
                  kind: 'text',
                  condition: 'tcPos == 4',
                  text: 'You trigger the outer lock after the draw has already finished. The carry-lock sets anchor, but there was nothing left to read from the cycle.',
                },
                {
                  kind: 'text',
                  condition: 'tcPos == 5',
                  text: 'You trigger the outer lock in the quiet between cycles. The carry-lock anchors, reading nothing from the draw.',
                },
                // Check for collapse on bad lock (pos 2)
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'tcQuality < 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'The disruption is too much. The anchor collapses and the rings go dark. They will need time before they run again.',
                        },
                        { kind: 'exit' },
                      ],
                    },
                  ],
                },
                // Transition to inner ring phase, restart at position 1
                { kind: 'flag', flag: 'tcPhase', value: '2', global: false },
                { kind: 'flag', flag: 'tcPos', value: '1', global: false },
                { kind: 'gotoLabel', label: 'tcRingCycle' },
              ],
            },
            // --- LOCK INNER RING (no gotoLabel — falls through to reward) ---
            {
              text: 'Lock the inner ring',
              showCondition: 'tcPhase == 2',
              children: [
                // Quality adjustments
                {
                  kind: 'flag',
                  condition: 'tcPos == 3',
                  flag: 'tcQuality',
                  value: 'tcQuality + 1',
                  global: false,
                },
                {
                  kind: 'flag',
                  condition: 'tcPos == 4',
                  flag: 'tcQuality',
                  value: 'tcQuality + 2',
                  global: false,
                },
                {
                  kind: 'flag',
                  condition: 'tcPos == 5',
                  flag: 'tcQuality',
                  value: 'tcQuality - 1',
                  global: false,
                },
                // Feedback texts
                {
                  kind: 'text',
                  condition: 'tcPos == 1',
                  text: 'You trigger the inner lock while the outer ring is still in its draw. The carry-lock anchors, but the inner cycle has not started. The bond forms through nothing.',
                },
                {
                  kind: 'text',
                  condition: 'tcPos == 2',
                  text: 'You trigger the inner lock before the release begins. The carry-lock sets anchor but reads only stillness from the inner ring.',
                },
                {
                  kind: 'text',
                  condition: 'tcPos == 3',
                  text: 'You trigger the inner lock as the release starts to build. The carry-lock catches the leading edge and sets anchor. The inner ring stills.',
                },
                {
                  kind: 'text',
                  condition: 'tcPos == 4',
                  text: 'You trigger the inner lock at the peak of the burst. The carry-lock reads the full release and sets anchor in one motion. The inner ring stills, all its energy locked in.',
                },
                {
                  kind: 'text',
                  condition: 'tcPos == 5',
                  text: 'You trigger the inner lock as the release finishes. The carry-lock anchors on the trailing edge. The window was already past.',
                },
                // Check for collapse on bad lock (pos 5 with already-low quality)
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'tcQuality < 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'The disruption is too much. The formation closes and the rings go dark. They will need time before they run again.',
                        },
                        { kind: 'exit' },
                      ],
                    },
                  ],
                },
                // No gotoLabel here — execution falls through to reward below
              ],
            },
            // --- WAIT (one per position; loops 5 → 1) ---
            {
              text: 'Wait',
              showCondition: 'tcPos == 1',
              children: [
                { kind: 'flag', flag: 'tcPos', value: '2', global: false },
                { kind: 'gotoLabel', label: 'tcRingCycle' },
              ],
            },
            {
              text: 'Wait',
              showCondition: 'tcPos == 2',
              children: [
                { kind: 'flag', flag: 'tcPos', value: '3', global: false },
                { kind: 'gotoLabel', label: 'tcRingCycle' },
              ],
            },
            {
              text: 'Wait',
              showCondition: 'tcPos == 3',
              children: [
                { kind: 'flag', flag: 'tcPos', value: '4', global: false },
                { kind: 'gotoLabel', label: 'tcRingCycle' },
              ],
            },
            {
              text: 'Wait',
              showCondition: 'tcPos == 4',
              children: [
                { kind: 'flag', flag: 'tcPos', value: '5', global: false },
                { kind: 'gotoLabel', label: 'tcRingCycle' },
              ],
            },
            {
              text: 'Wait',
              showCondition: 'tcPos == 5',
              children: [
                { kind: 'flag', flag: 'tcPos', value: '1', global: false },
                { kind: 'gotoLabel', label: 'tcRingCycle' },
              ],
            },
          ],
        },
        // === REWARD (reached by falling through from "Lock inner ring") ===
        // Score range: 0 to 5. Map directly to dropQuality 0 to 5.
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'tcQuality >= 5',
              children: [
                {
                  kind: 'text',
                  text: 'The carry-lock reads both anchors and releases without resistance. The rings slow to a quiet hum. You take it from the stand.',
                },
                {
                  kind: 'addItem',
                  item: { name: tidalHarvestCauldronIII.name, dropQuality: 5 },
                  amount: '1',
                },
              ],
            },
            {
              condition: 'tcQuality == 4',
              children: [
                {
                  kind: 'text',
                  text: 'The carry-lock reads both anchors and disengages. The formation acknowledges you, the bond settling cleanly.',
                },
                {
                  kind: 'addItem',
                  item: { name: tidalHarvestCauldronIII.name, dropQuality: 4 },
                  amount: '1',
                },
              ],
            },
            {
              condition: 'tcQuality == 3',
              children: [
                {
                  kind: 'text',
                  text: 'The carry-lock disengages after a pause, working through what it did not read cleanly. The formation accepts you.',
                },
                {
                  kind: 'addItem',
                  item: { name: tidalHarvestCauldronIII.name, dropQuality: 3 },
                  amount: '1',
                },
              ],
            },
            {
              condition: 'tcQuality == 2',
              children: [
                {
                  kind: 'text',
                  text: 'The carry-lock disengages slowly. The bond forms, but the formation did not read you well.',
                },
                {
                  kind: 'addItem',
                  item: { name: tidalHarvestCauldronIII.name, dropQuality: 2 },
                  amount: '1',
                },
              ],
            },
            {
              condition: 'tcQuality == 1',
              children: [
                {
                  kind: 'text',
                  text: 'The carry-lock disengages. You feel the bond form, thin but holding.',
                },
                {
                  kind: 'addItem',
                  item: { name: tidalHarvestCauldronIII.name, dropQuality: 1 },
                  amount: '1',
                },
              ],
            },
            {
              condition: 'tcQuality <= 0',
              children: [
                {
                  kind: 'text',
                  text: 'The carry-lock disengages last. The formation registers you as owner, but barely.',
                },
                {
                  kind: 'addItem',
                  item: { name: tidalHarvestCauldronIII.name, dropQuality: 0 },
                  amount: '1',
                },
              ],
            },
          ],
        },
        {
          kind: 'flag',
          flag: tidalCauldronDiscovered,
          value: '1',
          global: true,
        },
        {
          kind: 'text',
          text: 'You take the cauldron off its stand and leave the camp behind. The rings have gone quiet.',
        },
      ],
    },
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'shanluFoothillsAlphaCaojingEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'The chirping stops, sudden and complete across the whole stretch of road ahead. You have heard enough of the foothills to know what that means. Caojing. Lots of them.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Break through and run',
              children: [
                {
                  kind: 'text',
                  text: 'You break for the gap before they close it and head uphill, as beasts their size do not love the climb. You lose them over the second ridge.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Fight the pack',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(caojing), alpha(caojing), alpha(caojing)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The alphas fall and the other Caojing scatter. You collect from what is left.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Early') * 0.35),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: caojingLeaf.name,
                      },
                      amount: '2',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: hucaoClaw.name,
                      },
                      amount: '3',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1200, 'qiCondensation', 'Early'),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Three is too many in this kind of space. You break off and run while you still can.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
