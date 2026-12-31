import { GameLocation } from '../../../types/location';
import { fallingStarObservatory } from './fallingStarObservatory';
import { fallingStarObservatoryName, starDrapedPeakName, theAscentName } from '../locationNames';

import icon from '../../../assets/locations/icon/theAscent.png';
import bg from '../../../assets/locations/bg/theAscent.png';
import {
  shanwonuiCulling,
  xuanBianCulling,
} from '../../quests/meridianOpeningLocations/theAscentMissions';
import { xuanBian } from '../../monsters/meridianOpening/xuanBian';
import { shanwonui } from '../../monsters/meridianOpening/shanwonui';
import { starDrapedPeak } from './starDrapedPeak';
import { alpha } from '../../../util/alphaBuff';
import { getNumericReward } from '../../../util/getNumericReward';
import { martyredZealTalisman } from '../../items/talisman/martyredZealTalisman';
import { smallScale } from '../../items/material/scale';
import { smallBone } from '../../items/material/bone';
import { smallClaw } from '../../items/material/claw';
import { thinFur } from '../../items/material/fur';
import { thinHide } from '../../items/material/hide';
import { starDrapedPeakDiscovered } from '../../quests/questFlags';
import { shuffleArray } from '../../../util/shuffleArray';

import { martyredZealTalismanFound } from '../../flags/eventFlags';

export const theAscent: GameLocation = {
  name: theAscentName,
  battleArena: 'highlandSlate',
  description:
    'The climb to the peak that rises tall atop the already towering Gaoyu Plateau is fraught with dangers, yet the unknown waiting above draws ever more cultivators to brave the cliffs.',
  image: bg,
  icon: icon,
  screenEffect: 'mist',
  music: 'Ascending',
  ambience: 'HighPass',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  size: 'small',
  position: { x: 3329, y: -541 },
  unlocks: [
    {
      distance: 2,
      location: fallingStarObservatory,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: 'The dome of a great observatory rises at one of the highest points of the peak, the barrel of a colossal telescope jutting out from its core.',
        },
        {
          kind: 'unlockLocation',
          location: fallingStarObservatoryName,
        },
      ],
    
      waypoints: [{ x: 3224, y: -609 }, { x: 3073, y: -686 }, { x: 3203, y: -774 }, { x: 3097, y: -784 }],
},
    {
      distance: 4,
      location: starDrapedPeak,
      exploration: 2,
      event: [
        {
          kind: 'text',
          text: 'The light overhead grows darker and darker as you approach the peak of The Ascent, before finally the towering rock walls stop and instead are replaced with an expanse of star draped rock.',
        },
        {
          kind: 'flag',
          flag: starDrapedPeakDiscovered,
          value: `1`,
          global: true,
        },
        {
          kind: 'unlockLocation',
          location: starDrapedPeakName,
        },
      ],
    
      waypoints: [{ x: 3225, y: -610 }, { x: 3073, y: -686 }, { x: 3203, y: -775 }, { x: 3242, y: -812 }, { x: 3409, y: -877 }],
},
  ],
  missions: [
    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: xuanBianCulling.name,
      condition: '1',
    },
    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: shanwonuiCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: xuanBian,
      intro: [
        {
          kind: 'text',
          text: 'The heavy flapping of great wings pounds over the howl of the winds battering the Ascent, before a large figure slams down onto the precarious path ahead of you. The creatures beady eyes focus on you, and it lets out an ear-piercing shriek.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: shanwonui,
      intro: [
        {
          kind: 'text',
          text: 'A vast shell blocks the tiny path ahead, with no option to get around it but to climb over it, or turn back. As you step closer, a furred leg pushes its way out of its interior, followed by a horned head, and a bulbous, furred body. Soon, the beast is standing on the path, a low growl rumbling from its throat and savage hunger blazing in its eyes. Eyes that are fixed on you.',
        },
      ],
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'ascentWaystoneEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You haul yourself onto a wide ledge halfway up the climb and find a waystone set into the cliff face, its surface inscribed with a formation that the early climbers used to anchor their tethers against the wind that hammers the Ascent. Two iron pegs sit driven into the rock above the carving, each linked by a thin channel to a sigil at a corner of the formation that the climbers would have clipped into. The source at the foot of the carving still pulses, but the two corner sigils sit dark and the pegs sit slack in their seats.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Climb past it.',
              children: [
                {
                  kind: 'text',
                  text: 'You skirt the ledge and continue up. The next handhold is colder than the last.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Set the anchor.',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch at the foot of the waystone and brush dust out of the channels at the base.',
                },
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'ascentWaystone',
                  displayName: "Climber's Anchor",
                  layout: `
  o5:< . B . o5:>
  .    . . . .
  .    . . . .
  .    . . . .
  .    . . . .
  s3   . . . s3
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'addOne', count: 2 },
                      { nodeId: 'turnRight', count: 11 },
                      { nodeId: 'turnLeft', count: 11 },
                      { nodeId: 'splitTwo', count: 3 },
                      { nodeId: 'mergeOpposite', count: 3 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'o5', minActivated: 2 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the iron pegs draw tight in their seats as both corner sigils take. The formation settles against the rock at your back, the channels glowing steady under your palms. At the base of the waystone, a flat plate shifts in its slot. A small pouch of spirit stones drops out and rolls against your boot.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(3000, 'meridianOpening', 'Middle'),
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You feel one of the sigils flicker out as soon as you ease off the source. The pegs stay slack and the wind keeps pulling at your tether as you straighten up.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      rarity: 'transcendent',
      condition: `${martyredZealTalismanFound} == 0`,
      pity: true,
      event: [
        {
          kind: 'text',
          text: "You spot it wedged into a crevice at the path's edge. A talisman, still active, held in a frozen hand. The rest of the cultivator is gone, claimed by the cliff winds, but the hand remains. Fingers locked in a fighting grip. Not the way you die quietly. The way you die mid-strike.",
        },
        {
          kind: 'text',
          text: "You go to pull the talisman free but the grip is tight. Evidently, the talisman still holds some power even after the cultivator's death. More than strength will be needed to make it yours.",
        },
        {
          kind: 'text',
          text: 'You look more carefully at the grip. Every finger is locked in sequence. A full strike arc, stopped mid-execution. You know this sequence. A true strike has five stages. Intent is where thought narrows to the target and nothing else moves yet. Buildup is where qi floods the striking limb without direction. Transition is the pivot held between accumulation and release. Impact is where everything discharges at once. Follow-through is where qi carries past the point of contact and disperses. The formation reads each stage. To release it, you would need to match each finger exactly.',
        },
        {
          kind: 'flag',
          flag: 'mztQuality',
          value: '1',
          global: false,
        },
        // Stage 1: Intent
        {
          kind: 'text',
          text: 'You press your qi into the first finger. Every tendon is drawn hard, the whole joint locked at full tension.',
        },
        {
          kind: 'choice',
          choices: shuffleArray([
            {
              text: 'Focus on the target.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality + 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The first finger eases back, the tension releasing cleanly.',
                },
              ],
            },
            {
              text: 'Focus on the strike.',
              children: [
                {
                  kind: 'text',
                  text: 'The first finger shifts but does not release. Getting ahead of the moment.',
                },
              ],
            },
            {
              text: 'Focus on your form.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality - 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The first finger locks tighter. There was nothing passive about this moment.',
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'mztQuality < 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'The hand clamps shut, every finger locking back. It will need time before it opens to anyone again.',
                        },
                        { kind: 'exit' },
                      ],
                    },
                  ],
                },
              ],
            },
          ]),
        },
        // Stage 2: Buildup
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'mztQuality >= 2',
              children: [
                { kind: 'text', text: 'The first finger uncurls. You move to the second.' },
              ],
            },
            {
              condition: 'mztQuality == 1',
              children: [
                {
                  kind: 'text',
                  text: 'The first finger holds, but the tension in it has shifted. You press on.',
                },
              ],
            },
            {
              condition: 'mztQuality <= 0',
              children: [{ kind: 'text', text: 'The first finger tightens back. You press on.' }],
            },
          ],
        },
        {
          kind: 'text',
          text: 'The second finger holds more tension than the first, distributed through the whole joint rather than focused at a point. Less like a pulled cord, more like something swollen against its own casing.',
        },
        {
          kind: 'choice',
          choices: shuffleArray([
            {
              text: 'Send qi to the striking limb.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality + 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The second finger releases. The swollen tension unwinds as the qi matches what was held there.',
                },
              ],
            },
            {
              text: 'Send qi to the point of impact.',
              children: [
                {
                  kind: 'text',
                  text: 'The second finger shifts but holds. It has not reached the limb yet, let alone past it.',
                },
              ],
            },
            {
              text: 'Send qi back to your core.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality - 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The second finger resists. The qi was already in the limb. Pulling back inverts the stage.',
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'mztQuality < 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'The hand clamps shut. The formation closes entirely. It will need time before it opens to anyone again.',
                        },
                        { kind: 'exit' },
                      ],
                    },
                  ],
                },
              ],
            },
          ]),
        },
        // Stage 3: Transition
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'mztQuality >= 3',
              children: [{ kind: 'text', text: 'Two fingers have eased. You move to the third.' }],
            },
            {
              condition: 'mztQuality >= 2',
              children: [{ kind: 'text', text: 'The formation gives slightly.' }],
            },
            {
              condition: 'mztQuality <= 1',
              children: [{ kind: 'text', text: 'The hand holds against you.' }],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You move to the third finger. The resistance here is more evenly distributed through the joint, tension coming from both sides rather than one.',
        },
        {
          kind: 'choice',
          choices: shuffleArray([
            {
              text: 'Hold qi at the pivot.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality + 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The third finger releases. The balance point, held exactly as it was.',
                },
              ],
            },
            {
              text: 'Hold qi through the release.',
              children: [
                {
                  kind: 'text',
                  text: 'The third finger shifts but does not yield. The release comes after this, not here.',
                },
              ],
            },
            {
              text: 'Hold qi in the limb.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality - 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The third finger locks harder. The buildup stage has already passed.',
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'mztQuality < 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'The hand clamps shut. The formation closes entirely. It will need time before it opens to anyone again.',
                        },
                        { kind: 'exit' },
                      ],
                    },
                  ],
                },
              ],
            },
          ]),
        },
        // Stage 4: Impact
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'mztQuality >= 4',
              children: [
                { kind: 'text', text: 'Three fingers have eased. You move to the fourth.' },
              ],
            },
            {
              condition: 'mztQuality >= 2',
              children: [{ kind: 'text', text: 'The hand is giving ground.' }],
            },
            {
              condition: 'mztQuality <= 1',
              children: [{ kind: 'text', text: 'The formation resists more than it yields.' }],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You move to the fourth finger. More tension than the other three combined, the joint straining hard against it.',
        },
        {
          kind: 'choice',
          choices: shuffleArray([
            {
              text: 'Release qi all at once.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality + 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The fourth finger snaps straight. Total discharge, everything that was held there gone at once.',
                },
              ],
            },
            {
              text: 'Release qi in a wave.',
              children: [
                {
                  kind: 'text',
                  text: 'The fourth finger shifts. The direction is right, but impact does not guide itself.',
                },
              ],
            },
            {
              text: 'Release qi in a controlled stream.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality - 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The fourth finger locks tighter. Shaping is for before the moment, not during.',
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'mztQuality < 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'The hand clamps shut. The formation closes entirely. It will need time before it opens to anyone again.',
                        },
                        { kind: 'exit' },
                      ],
                    },
                  ],
                },
              ],
            },
          ]),
        },
        // Stage 5: Follow-through
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'mztQuality >= 5',
              children: [
                { kind: 'text', text: 'Four fingers have eased back. Only the thumb holds now.' },
              ],
            },
            {
              condition: 'mztQuality >= 3',
              children: [{ kind: 'text', text: 'The grip is loosening. You move to the thumb.' }],
            },
            {
              condition: 'mztQuality <= 2',
              children: [{ kind: 'text', text: 'The formation is barely moving.' }],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You move to the thumb. Less tension than the fourth finger, but it runs deeper, down into the wrist.',
        },
        {
          kind: 'choice',
          choices: shuffleArray([
            {
              text: 'Let qi carry past the contact.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality + 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The thumb releases. The grip falls open. The talisman is free.',
                },
              ],
            },
            {
              text: 'Let qi stop at the contact.',
              children: [
                {
                  kind: 'text',
                  text: 'The thumb shifts but holds. The strike did not end at contact.',
                },
              ],
            },
            {
              text: 'Let qi return from the contact.',
              children: [
                {
                  kind: 'flag',
                  flag: 'mztQuality',
                  value: 'mztQuality - 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The thumb locks back. Retracting inverts the follow-through.',
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'mztQuality < 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'The hand clamps shut completely. The formation closes. It will need time before it opens to anyone again.',
                        },
                        { kind: 'exit' },
                      ],
                    },
                  ],
                },
              ],
            },
          ]),
        },
        // Final: quality-based reward
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'mztQuality >= 6',
              children: [
                {
                  kind: 'text',
                  text: 'The grip opens completely, every joint releasing in sequence. The talisman rises into your palm. The bond settles deep and clean, as though the formation had been waiting for exactly this approach.',
                },
                {
                  kind: 'addItem',
                  item: { name: martyredZealTalisman.name, dropQuality: 6 },
                  amount: '1',
                },
                { kind: 'flag', flag: martyredZealTalismanFound, value: '1', global: true },
              ],
            },
            {
              condition: 'mztQuality == 5',
              children: [
                {
                  kind: 'text',
                  text: 'The grip opens, each joint releasing in turn. The talisman drops into your palm, still warm. The bond forms solid, carrying most of what was there.',
                },
                {
                  kind: 'addItem',
                  item: { name: martyredZealTalisman.name, dropQuality: 5 },
                  amount: '1',
                },
                { kind: 'flag', flag: martyredZealTalismanFound, value: '1', global: true },
              ],
            },
            {
              condition: 'mztQuality == 4',
              children: [
                {
                  kind: 'text',
                  text: 'The grip gives way, most of the joints releasing cleanly. The talisman falls into your palm. The bond holds well.',
                },
                {
                  kind: 'addItem',
                  item: { name: martyredZealTalisman.name, dropQuality: 4 },
                  amount: '1',
                },
                { kind: 'flag', flag: martyredZealTalismanFound, value: '1', global: true },
              ],
            },
            {
              condition: 'mztQuality == 3',
              children: [
                {
                  kind: 'text',
                  text: 'The grip opens unevenly, some joints releasing cleanly, others requiring more persuasion. The talisman drops free. The bond forms, solid at its core.',
                },
                {
                  kind: 'addItem',
                  item: { name: martyredZealTalisman.name, dropQuality: 3 },
                  amount: '1',
                },
                { kind: 'flag', flag: martyredZealTalismanFound, value: '1', global: true },
              ],
            },
            {
              condition: 'mztQuality == 2',
              children: [
                {
                  kind: 'text',
                  text: 'The grip yields, reluctantly. The talisman drops free, cooler than it was. The bond forms thin but holds.',
                },
                {
                  kind: 'addItem',
                  item: { name: martyredZealTalisman.name, dropQuality: 2 },
                  amount: '1',
                },
                { kind: 'flag', flag: martyredZealTalismanFound, value: '1', global: true },
              ],
            },
            {
              condition: 'mztQuality == 1',
              children: [
                {
                  kind: 'text',
                  text: 'The grip finally releases, the last resistance giving way. The talisman drops cold into your palm. The bond holds, barely.',
                },
                {
                  kind: 'addItem',
                  item: { name: martyredZealTalisman.name, dropQuality: 1 },
                  amount: '1',
                },
                { kind: 'flag', flag: martyredZealTalismanFound, value: '1', global: true },
              ],
            },
            {
              condition: 'mztQuality == 0',
              children: [
                {
                  kind: 'text',
                  text: 'The grip releases, all resistance exhausted. The talisman drops into your palm, almost cold. The bond is shallow and tight, but it forms.',
                },
                {
                  kind: 'addItem',
                  item: { name: martyredZealTalisman.name, dropQuality: 0 },
                  amount: '1',
                },
                { kind: 'flag', flag: martyredZealTalismanFound, value: '1', global: true },
              ],
            },
          ],
        },
      ],
    },
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'theAscentXuanBianNestEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'The handhold you reach for is occupied. A Xuan Bian has wedged a claw into the same crack, pressed flat against the cliff above a deep alcove you nearly climbed past. As you pull back, it turns its head. The nest fills the alcove behind it, seasons of accumulated material, defended by it and its brood. There is room to go around. There is also room to go through.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Continue climbing past the nest',
              children: [
                {
                  kind: 'text',
                  text: 'You edge out along the cliff face and find another hold. The Xuan Bian watches but does not follow.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Raid the nest',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(xuanBian), alpha(xuanBian), alpha(xuanBian)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The beasts go over the edge. You pull yourself into the alcove and work through the nest, materials gathered over seasons, the kind of haul that accumulates slowly and can only be taken by force.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1500, 'meridianOpening', 'Middle'),
                    },
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: {
                            name: smallScale.name,
                          },
                          amount: '18',
                        },
                        {
                          item: {
                            name: smallBone.name,
                          },
                          amount: '18',
                        },
                        {
                          item: {
                            name: smallClaw.name,
                          },
                          amount: '18',
                        },
                        {
                          item: {
                            name: thinFur.name,
                          },
                          amount: '18',
                        },
                        {
                          item: {
                            name: thinHide.name,
                          },
                          amount: '18',
                        },
                      ],
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'They push you off the approach. You catch yourself two meters below and hang there until they stop looking.',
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
