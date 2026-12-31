import { EventStep, GameEvent, TriggeredEvent } from '../../types/event';
import { getRelPathFlag } from '../../util/getRelPathFlag';
import { flag } from '../../util/flag';
import { lingxiGianName } from '../characters/lingxiGian/lingxiGianFlags';
import { genericMan } from '../characters/genericMan';
import { genericOldMan } from '../characters/genericOldMan';
import { getNumericReward } from '../../util/getNumericReward';
import {
  gateOfSlaughterName,
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../locations/locationNames';

const breakupPath = `${getRelPathFlag(lingxiGianName, 'breakup')} == 1`;
const estrangedFlag = `${flag(lingxiGianName)}_Estranged`;
const estrangedTier = `${breakupPath} && ${estrangedFlag} == 0`;

const approvalStep: EventStep = {
  kind: 'approval',
  character: lingxiGianName,
  amount: '1',
};

const disapprovalStep: EventStep = {
  kind: 'approval',
  character: lingxiGianName,
  amount: '-1',
};

// ── Encounter 1: The Tea House ──

const teaHouseEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `You spot Lingxi through the open front of a tea house on the east side of the market. She is seated alone at a corner table with a pot of white peony tea and a scroll spread flat under her hands, her brush moving in short, precise strokes that leave thin lines of ink drying in the warm air.`,
    },
    {
      kind: 'text',
      text: `The tea house is half-full, and no one else seems to notice her. A vendor outside is frying sesame cakes, the smell of hot oil mixing with the bitter green scent drifting from the tea house doorway.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Go talk to her.',
          children: [
            {
              kind: 'text',
              text: `You step inside and cross to her table. Your shadow falls across the scroll before you reach her, and her brush stops mid-stroke.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"No." Her brush finishes the stroke where it stopped.`,
            },
            {
              kind: 'text',
              text: `She rolls the scroll shut and packs the brush into her satchel with the same tight, efficient movements you have seen her use on reagent bundles. The tea pot is still steaming when she walks out through the back entrance.`,
            },
          ],
        },
        {
          text: 'Ask the owner which blend she ordered.',
          children: [
            {
              kind: 'text',
              text: `You step to the counter and catch the owner's eye. He glances at Lingxi's table and tells you it is white peony, second steep, and that she has been here since midmorning. You ask him to bring a fresh pot to her table when the current one runs dry, paid for already, and to say nothing about who ordered it.`,
            },
            {
              kind: 'speech',
              character: genericMan.name,
              pose: 'smiling',
              text: `The owner tucks the coins into his apron. "She tips well, that one. I will see to it."`,
            },
            {
              kind: 'text',
              text: `You leave through the front and cut back into the market traffic. Three stalls down, the angle through the tea house doorway still gives you a line of sight to her table.`,
            },
            {
              kind: 'text',
              text: `The owner sets the fresh pot beside her scroll. Lingxi's brush stops. She looks at the pot, then at the owner, and he shrugs and moves on. Her gaze lifts past the counter to the open front of the tea house, scanning the street stall by stall, and you turn away before it reaches you.`,
            },
            approvalStep,
          ],
        },
        {
          text: 'Keep walking.',
          children: [
            {
              kind: 'text',
              text: `You turn your head and keep walking. The scratch of her brush and the low murmur of the tea house fade behind you as the market crowd fills in the gap.`,
            },
          ],
        },
      ],
    },
  ],
};

// ── Encounter 2: The Reagent Stall ──

const reagentStallEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `A vendor at the reagent stall flags you down as you pass, holding up a bundle of cloud-thistle wrapped in waxed paper.`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      text: `"You know the Gian girl, yes? She ordered three bundles of this and never came back for them. Been sitting here a week. I cannot hold stock forever. You want to bring them to her, or should I sell them off?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'll bring them to her."`,
          children: [
            {
              kind: 'text',
              text: `You take the bundles and find Lingxi at her workbench. She looks at the cloud-thistle in your hands, then at you.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"I pick up my own orders."`,
            },
            {
              kind: 'text',
              text: `You set the bundles on the bench, and her eyes stay fixed on the cauldron in front of her.`,
            },
          ],
        },
        {
          text: 'Pay the vendor to hold them for her.',
          condition: {
            kind: 'money',
            amount: getNumericReward(500, 'qiCondensation', 'Late'),
          },
          children: [
            {
              kind: 'money',
              amount: '-' + getNumericReward(500, 'qiCondensation', 'Late'),
            },
            {
              kind: 'text',
              text: `You count out coins to cover the holding fee and tell the vendor to keep the bundles under the counter until she comes for them. He asks if you want him to tell her who paid, and you shake your head.`,
            },
            {
              kind: 'speech',
              character: genericMan.name,
              pose: 'smiling',
              text: `The vendor pockets the coins and tucks the bundles back. "Your money, your business."`,
            },
            {
              kind: 'text',
              text: `Two days later you pass the same stall, and the cloud-thistle bundles are gone from behind the counter. The vendor catches your eye and tilts his head toward the street where Lingxi is walking away with her satchel full, one hand resting on the flap.`,
            },
            approvalStep,
          ],
        },
        {
          text: `"Not my problem."`,
          children: [
            {
              kind: 'text',
              text: `The vendor shrugs and starts unwrapping the bundles to sort them back into his general stock.`,
            },
            disapprovalStep,
          ],
        },
      ],
    },
  ],
};

// ── Encounter 3: The Rain ──

const rainEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `Rain breaks over the market district in a sudden sheet, vendors scrambling to drag awnings over their stock. You duck under the nearest overhang and find Lingxi already pressed against the wall, her arms full of reagent bundles she is trying to keep dry. She sees you and shifts her weight away, pulling the bundles closer to her chest.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Let me help with those."`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"I can manage." She turns her shoulder to you, and a bundle slips free before she catches it against her knee.`,
            },
            {
              kind: 'text',
              text: `The rain eases after a few minutes, and Lingxi repacks the bundles and walks out with her gaze fixed on the street ahead.`,
            },
          ],
        },
        {
          text: 'Shrug off your outer robe and hold it over her bundles.',
          children: [
            {
              kind: 'text',
              text: `Rain spatters across the exposed bundles before the cloth catches it, and Lingxi goes still beneath the cover, her hands frozen mid-wrap on a half-sealed packet.`,
            },
            {
              kind: 'text',
              text: `The rain thins after a few minutes, and Lingxi repacks the bundles into her satchel before holding your robe out to you.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"It is wet."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"It'll dry."`,
                  children: [
                    {
                      kind: 'text',
                      text: `You take the robe, and she holds your gaze for a beat before walking out into the drizzle.`,
                    },
                    approvalStep,
                  ],
                },
                {
                  text: `"Keep it."`,
                  children: [
                    {
                      kind: 'speech',
                      character: lingxiGianName,
                      pose: 'stern',
                      text: `"I do not want your things." She drops the robe on the stall counter and walks away.`,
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

// ── Encounter 4: The Training Ground ──

const trainingGroundEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `You pass the open training ground behind the eastern wall and spot Lingxi running forms alone, her movements tighter than you remember, each strike snapping to a dead stop before the next begins.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Walk over and start practicing near her.',
          children: [
            {
              kind: 'text',
              text: `You step onto the training ground and take a position a few paces away, and Lingxi's rhythm breaks mid-form. She lowers her hands, picks up her satchel from the edge of the ground, and leaves.`,
            },
            disapprovalStep,
          ],
        },
        {
          text: 'Practice at the far end of the ground.',
          children: [
            {
              kind: 'text',
              text: `You walk to the opposite end of the training ground and begin your own forms, and Lingxi's rhythm holds steady. Twenty paces of packed earth stretch between you as the two of you practice in silence.`,
            },
            {
              kind: 'text',
              text: `When Lingxi finishes, she picks up her satchel and walks toward the gate, her path taking her past you at the same even stride.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"Your stance is still too wide on the third form."`,
            },
            {
              kind: 'text',
              text: `She is through the gate before you can answer.`,
            },
            approvalStep,
          ],
        },
        {
          text: 'Keep walking.',
          children: [
            {
              kind: 'text',
              text: `You turn away from the training ground and keep moving. The sharp snap of Lingxi's strikes fades behind you as the street noise fills in.`,
            },
          ],
        },
      ],
    },
  ],
};

// ── Encounter 5: The Porter ──

const porterEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `A porter staggers into a stall post ahead of you and a crate of reagent bottles hits the flagstones, glass cracking and liquid spreading across the stone as the porter drops to his knees to save what he can.`,
    },
    {
      kind: 'text',
      text: `Lingxi is three stalls down, and before you can move she has set her satchel aside and knelt beside the porter, righting bottles and sorting the broken ones into a pile.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Call out to Lingxi.',
          children: [
            {
              kind: 'text',
              text: `Lingxi's hands pause on a bottle, and after a moment she resumes sorting, eyes on the wreckage, while the porter glances between the two of you.`,
            },
            {
              kind: 'speech',
              character: genericOldMan.name,
              text: `The porter gestures at the mess. "Ah, friend, if you want to help, help. Standing there shouting names does nothing for my stock."`,
            },
            {
              kind: 'text',
              text: `Lingxi keeps her eyes on the wreckage, hands moving from bottle to bottle, and the porter waves you off before bending back to his work.`,
            },
          ],
        },
        {
          text: 'Kneel and help the porter.',
          children: [
            {
              kind: 'text',
              text: `You kneel on the porter's other side, an arm's length from Lingxi, and the three of you work through the wreckage in silence, gathering intact bottles while the porter mutters thanks.`,
            },
            {
              kind: 'speech',
              character: genericOldMan.name,
              text: `The porter stacks the last salvageable bottles into what remains of the crate. "Two kind souls in this city. I'll tell people it's possible."`,
            },
            {
              kind: 'text',
              text: `Lingxi stands and brushes glass dust from her knees, meeting your eyes before she picks up her satchel and walks away.`,
            },
            approvalStep,
          ],
        },
        {
          text: 'Keep walking.',
          children: [
            {
              kind: 'text',
              text: `You step around the spreading puddle of reagent and broken glass. Behind you, the porter's voice rises in thanks as Lingxi rights another bottle.`,
            },
            disapprovalStep,
          ],
        },
      ],
    },
  ],
};

// ── Encounter 6: The Crowd ──

const crowdEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `An overturned cart blocks the narrow street ahead, spilled grain sacks forcing everyone into a single-file gap between the wreckage and the shop fronts. People press in from both ends, and you are caught in the middle with nowhere to move.`,
    },
    {
      kind: 'text',
      text: `Lingxi is pinned two paces to your left, a merchant's oversized pack grinding into her shoulder and her satchel trapped between her back and the man behind her.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Reach for her arm.',
          children: [
            {
              kind: 'text',
              text: `Your hand closes around her wrist and she wrenches free so fast you feel the chill of her qi through the contact, her eyes finding yours in the press of bodies, flat and hard.`,
            },
            {
              kind: 'text',
              text: `The crowd thins a minute later, and Lingxi is already gone.`,
            },
            disapprovalStep,
          ],
        },
        {
          text: 'Plant your feet and brace against the crowd on her side.',
          children: [
            {
              kind: 'text',
              text: `You set your weight and push back against the merchant's pack without looking at Lingxi, opening a hand's width of space on her side while the merchant swears at you. You hold the gap until the crowd loosens.`,
            },
            {
              kind: 'text',
              text: `The flow breaks and people scatter into side streets, and Lingxi straightens her robes and adjusts the satchel on her shoulder.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'worried',
              text: `"You did not have to do that."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"The crowd was in my way too."`,
                  children: [
                    {
                      kind: 'text',
                      text: `The corner of her mouth twitches before she turns and walks into the thinning crowd.`,
                    },
                    approvalStep,
                  ],
                },
                {
                  text: `"I wasn't going to just stand there."`,
                  children: [
                    {
                      kind: 'speech',
                      character: lingxiGianName,
                      pose: 'sad',
                      text: `"You could have." She walks away.`,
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

// ── Encounter 7: The Corner ──

const cornerEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `You round a corner into a narrow side street and nearly collide with Lingxi coming the other way. She pulls up short, close enough that you can smell the faint bite of reagent dust on her sleeves, her eyes widening a fraction before her jaw sets and her gaze levels.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Lingxi, I-"`,
          children: [
            {
              kind: 'text',
              text: `She sidesteps you and keeps walking, and you stand in the empty lane listening to her footsteps fade.`,
            },
          ],
        },
        {
          text: 'Shoulder past.',
          children: [
            {
              kind: 'text',
              text: `You keep your stride and brush past her. Her shoulder clips yours and she presses flat against the wall to let you through, her satchel scraping the stone.`,
            },
            disapprovalStep,
          ],
        },
        {
          text: 'Step aside to let her pass.',
          children: [
            {
              kind: 'text',
              text: `You press your shoulder against the wall and leave the lane open, and Lingxi walks past. Her footsteps slow three paces beyond you.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Your core pressure is steadier than it was."`,
            },
            {
              kind: 'text',
              text: `She keeps walking, and you stand in the empty lane until her footsteps fade.`,
            },
            approvalStep,
          ],
        },
      ],
    },
  ],
};

// ── Triggers ──
// These encounters only fire during the Estranged tier (first breakup stage).
// Once the player progresses past Estranged, normal interactions re-enable
// with cautious dialogue instead.

export const lingxiBreakupTeaHouseTrigger: TriggeredEvent = {
  event: teaHouseEncounter,
  name: 'lingxiBreakupTeaHouse',
  trigger: estrangedTier,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName, gateOfSlaughterName],
  triggerChance: 0.15,
  usesCooldown: true,
};

export const lingxiBreakupReagentStallTrigger: TriggeredEvent = {
  event: reagentStallEncounter,
  name: 'lingxiBreakupReagentStall',
  trigger: estrangedTier,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName, gateOfSlaughterName],
  triggerChance: 0.15,
  usesCooldown: true,
};

export const lingxiBreakupRainTrigger: TriggeredEvent = {
  event: rainEncounter,
  name: 'lingxiBreakupRain',
  trigger: estrangedTier,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName, gateOfSlaughterName],
  triggerChance: 0.15,
  usesCooldown: true,
};

export const lingxiBreakupTrainingGroundTrigger: TriggeredEvent = {
  event: trainingGroundEncounter,
  name: 'lingxiBreakupTrainingGround',
  trigger: estrangedTier,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName, gateOfSlaughterName],
  triggerChance: 0.15,
  usesCooldown: true,
};

export const lingxiBreakupPorterTrigger: TriggeredEvent = {
  event: porterEncounter,
  name: 'lingxiBreakupPorter',
  trigger: estrangedTier,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName, gateOfSlaughterName],
  triggerChance: 0.15,
  usesCooldown: true,
};

export const lingxiBreakupCrowdTrigger: TriggeredEvent = {
  event: crowdEncounter,
  name: 'lingxiBreakupCrowd',
  trigger: estrangedTier,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName, gateOfSlaughterName],
  triggerChance: 0.15,
  usesCooldown: true,
};

export const lingxiBreakupCornerTrigger: TriggeredEvent = {
  event: cornerEncounter,
  name: 'lingxiBreakupCorner',
  trigger: estrangedTier,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName, gateOfSlaughterName],
  triggerChance: 0.15,
  usesCooldown: true,
};
