import { CharacterRelationshipDefinition } from '../../../../types';
import { jiaohuaLinName } from '../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombSealedChamberName } from '../../../locations/locationNames';

export const bloodSibling: CharacterRelationshipDefinition = {
  requiredApproval: 15,
  relationshipCategory: 'Friendly',
  name: 'Blood Sibling',
  tooltip:
    'Jiaohua Lin shares her research, her resources, and her plans with you before anyone else in House Lin.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Shall we? Oh, I have missed this." She falls into step beside you with a wide smile.`,
      },
    ],
    duration: 6,
    buff: {
      canStack: false,
      stats: {
        bloodBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        blossomBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        celestialBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        cloudBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        fistBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        weaponBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.231,
            scalesWithCharisma: true,
            stat: 'power',
          },
        },
      ],
      stacks: 1,
    },
    craftingBuff: {
      canStack: false,
      stats: {
        stabilityCostReduction: { value: 10, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Until next time. And there will always be a next time, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Workshop Below',
    tooltip:
      'Jiaohua Lin wants to show you something in the tomb. She says no one else has seen it.',
    locationOverride: tombOfLuBuLinName,
    event: [
      {
        kind: 'location',
        location: tombSealedChamberName,
      },
      {
        kind: 'text',
        text: `Jiaohua is waiting at the base of the western staircase with a formation lantern and a leather satchel. She pushes the lantern into your hands the moment you reach her and starts walking, leading you past the chalk marks and survey shelves into a corridor between two pillars where her fingers find a groove in the stone. A formation plate pulses pale gold under her palm and a seam grinds open in the rock beside it.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        text: `"Quickly. Watch the lintel."`,
      },
      {
        kind: 'text',
        text: `The passage slopes down into colder air, formation channels lining the walls in colors you have not seen in the upper tomb: deep violet, copper-gold, pale green. The stone underfoot has been worn to a glassy smoothness by the time the passage opens into a chamber tall enough that your lantern light does not reach the ceiling.`,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
      {
        kind: 'text',
        text: `Formation diagrams cover every wall, dense and interlocking, but Jiaohua walks past all of it and leads you through two more chambers, each sealed with a formation plate that pulses to life at her touch. The last chamber ends in a dead wall: smooth stone with a single formation plate at its center, still dark, the channels feeding into it from both sides ending at the plate without connecting. Three half-used ink sticks and a stack of failed transcriptions sit on the floor beside it.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `"This is what I brought you for." She pushes qi into the dark plate and the channels on her side flare bright, but the plate stays dead. She pulls her hands back and reaches into her satchel, producing a flat disc of dark jade etched with formation lines. "Two inputs, {forename}. It needs both sides at once." She presses the disc against the center of the plate and the formation lines glow faint violet. "This amplifier took me four months to build. It will bridge the gap between our frequencies so we do not need direct contact."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Where do I put my hands?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                text: `"Here." She pulls you to the opposite side and presses your palms flat against the grooves. "Follow my lead."`,
              },
            ],
          },
          {
            text: `Study the channels on your side of the plate.`,
            children: [
              {
                kind: 'text',
                text: `You trace the grooves with your fingers. The channels on your side mirror hers, spiraling inward where hers spiral out.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"You see it?" She sets her hands on her side. "Ready when you are, {forename}."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `You set the lantern on the floor and press your palms to the stone, pushing qi into the grooves while Jiaohua does the same from the opposite side. The amplifier disc hums between you, smoothing the frequencies where they would otherwise scatter. The channels light up in steady pulses, yours copper-gold, hers violet, both racing toward the center plate.`,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'startled' },
      {
        kind: 'text',
        text: `A hairline fracture splits across the plate as the two streams meet at its center, and light floods through the crack, white and blinding. The wall grinds apart and cold air rushes past your face from the space beyond.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'startled',
        text: `Jiaohua grabs the lantern off the floor and holds it through the gap before the dust settles. "Oh. Oh, {forename}. Look at this."`,
      },
      {
        kind: 'text',
        text: `The ceiling stops you. A carving covers every span of it: mountain ranges scratched deep into stone, rivers traced in silver, coastlines, settlement marks in gold. You find the Nine Mountains range south of center and the Jade Forest east of it. Gold marks cluster thick around both, but your fingers trace the spot where Shen Henda should stand and find bare stone. The pass where the sect keeps its gate is the same.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'startled',
        text: `Jiaohua walks into the center of the chamber with the lantern raised above her head. She stops beneath the Nine Mountains carving, where three settlement clusters sit in places you have never heard of. "{forename}, none of these match."`,
      },
      {
        kind: 'text',
        text: `Your fingers follow the coastline east past the Jade Forest. It curves into a peninsula thick with gold marks, then opens onto a second landmass, mountain ranges and silver river networks feeding into junction points. A third beyond that. A fourth. The carvings run all the way to the far wall.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        text: `Jiaohua is already at the far wall, lantern held high. Her finger jumps across the ceiling, continent to continent. "One, two, three..." She keeps counting. "Eight." She looks at you. "{forename}, there are eight."`,
      },
      {
        kind: 'text',
        text: `You walk the perimeter together. The fourth landmass has peaks scratched so deep your fingertips catch in the grooves. The sixth has a river delta that fills half the wall, gold marks crowding its banks.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'pointing',
        text: `"Hold the light here." She pulls a measuring cord from her satchel and stretches it between two carved cities on the fourth continent, then walks it across to the Nine Mountains. She holds the cord up for you to see. The span is the same.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Where did it all go?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `She lowers the cord. "I have no idea." Her eyes stay on the ceiling.`,
              },
            ],
          },
          {
            text: `Point out that the settlement marks on the known landmass do not match any existing city.`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'serious',
                text: `"I saw." She runs her thumb across where Shen Henda stands and finds bare stone under her fingertip.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `She sets the lantern on the floor and pulls parchment and ink from her satchel, her hands shaking enough that the first ink line wavers before it steadies into a clean copy of the nearest section of ceiling.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `She does not look up from the parchment. "Years, {forename}. Years at that wall." Her brush dips and returns to the stone. "I should have brought you down here months ago." She grins without looking up. "Hao is going to lose his mind when I present this to the council."`,
      },
      {
        kind: 'progressRelationship',
        character: jiaohuaLinName,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'offering',
        text: `She holds the parchment out to you. The ink is still wet. "Hold this. I need both hands free." She is already pulling a second sheet from the satchel. "We are going to be here all night. I hope you were not planning on sleeping."`,
      },
    ],
  },
};
