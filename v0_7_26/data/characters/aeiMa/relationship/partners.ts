import { CharacterRelationshipDefinition } from '../../../../types/character';
import { aeiMaName } from '../aeiMaFlags';
import { aeiMaDualCultivationTraits } from './dualCultivationTraits';
import { southernWasteEntranceName } from '../../../locations/locationNames';

export const aeiMaPartner: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 5,
  name: 'Partner',
  tooltip:
    'Your paths are forever intertwined, your souls resonating with a fierce, unbreakable bond.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Finally!" Aei Ma grabs your hand. "Let's show these beasts what we can do together."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        critchance: {
          value: 11,
          scalesWithCharisma: true,
          stat: undefined,
        },
        critmultiplier: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.245,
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
        qiCostReduction: { value: 8, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    expeditionRole: {
      role: 'fighter',
      rarity: 'empowered',
    },
    dissolveParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"That was incredible! No one else fights like we do together."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Wild Hunt',
    tooltip:
      'Aei Ma has tracked a corrupted beast pack into the Northern Wastes. She wants you with her.',
    event: [
      {
        kind: 'location',
        location: southernWasteEntranceName,
      },
      {
        kind: 'text',
        text: 'Aei Ma is crouching behind a ridge of fused stone at the edge of the waste, her red hair tied back and her knuckles freshly scraped. Below the ridge, three corrupted beasts are tearing into the carcass of a fourth, their hides mottled with the same wrong-coloured light you saw when the crystal shattered.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Six of them came through the breach point last night. I killed two on the way in. These three haven't noticed me yet." She holds up three fingers and points to each beast in turn. "The big one first. You take the flanker on the left. I'll handle the other two."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"On your signal."`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `Aei Ma's grin is sharp and quick. "Three breaths. Then we go."`,
              },
            ],
          },
          {
            text: `"The big one is twice your size."`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                text: `"Good. I like a challenge." She cracks her knuckles. "Three breaths."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'You hit them at the same time from two angles. The fight is fast and loud, qi flashing off the fused stone walls, and when it is over the three beasts lie still and the waste is quiet again. Aei Ma has a new cut along her forearm where the big one caught her, bleeding freely into the dust as she counts the bodies.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"That's six." She wipes her hands on her trousers and looks at the breach point, a crack in the air above the crater floor where the light bends wrong. "But there will be more. There are always more now."`,
      },
      {
        kind: 'text',
        text: 'She sits on the ridge and dangles her legs over the edge, and you settle beside her as the sun drops toward the horizon and the breach point pulses faintly in the dimming light.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"I keep thinking about what we saw in that vision. The void pressing in, the shell cracking." She turns to look at you. "When everything was falling apart, you were still standing. Right next to me."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You were the same for me."`,
            children: [
              {
                kind: 'text',
                text: 'Aei Ma holds your gaze for a long moment, the cut on her arm already clotting in the dry air.',
              },
            ],
          },
          {
            text: 'Take her hand.',
            children: [
              {
                kind: 'text',
                text: 'Her fingers close around yours, tight and warm, her eyes steady on you.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `Aei Ma lifts your joined hands between you. "I've been feeling it since that night. When we're close like this." Her thumb presses hard against your knuckle. "I don't want to pretend I haven't."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'sensuous',
        text: `Aei Ma turns toward you fully. "I want to cultivate with you. Properly. Completely." Her voice is steady, her eyes direct. "Intimately."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Here? Now?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'blushing',
                text: `She laughs. "When have we ever done things the normal way?"`,
              },
            ],
          },
        ],
      },
      {
        kind: 'dualCultivation',
        character: aeiMaName,
        success: [
          {
            kind: 'qi',
            amount: 'maxqi * 0.4',
          },
          {
            kind: 'text',
            text: 'She pulls you down onto the warm stone and her mouth finds yours before you finish settling. Her hands are rough and sure, pulling at your robes, and the heat between you has nothing to do with the rock beneath your back.',
          },
        ],
        failure: [
          {
            kind: 'text',
            text: 'A distant roar from the breach point snaps your heads up. Aei Ma is on her feet with her fists raised before you register the sound fading.',
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'blushing',
            text: `"Terrible timing." She hauls you up by the front of your robe. "Somewhere with fewer monsters. Soon."`,
          },
        ],
        traits: aeiMaDualCultivationTraits,
      },
      {
        kind: 'text',
        text: 'The stars come out over the waste as Aei Ma lies on her back beside you, one hand behind her head, the other still holding yours, the breach point pulsing faintly in the distance.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `Aei Ma props herself up on one elbow and looks at you. "Whatever sent that vision can come back whenever it wants. I'll be here." Her fingers curl against your chest. "And so will you."`,
      },
      {
        kind: 'progressRelationship',
        character: aeiMaName,
      },
      {
        kind: 'text',
        text: 'You stay on the ridge until the cold drives you both to your feet. She walks close enough that her shoulder bumps yours on the way back, already talking about where the next breach point might open.',
      },
    ],
  },
};
