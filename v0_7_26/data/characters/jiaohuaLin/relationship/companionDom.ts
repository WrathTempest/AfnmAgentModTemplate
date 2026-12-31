import { CharacterRelationshipDefinition } from '../../../../types';
import { jiaohuaLinName } from '../jiaohuaLinFlags';
import { jiaohuaLinDomTraits } from './dualCultivationTraits';
import { tombOfLuBuLinName, tombSealedChamberName } from '../../../locations/locationNames';

export const companionDom: CharacterRelationshipDefinition = {
  requiredApproval: 5,
  relationshipCategory: 'Intimate',
  name: 'Companion',
  tooltip: 'You and Jiaohua Lin are lovers. She chose to let you lead.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `She falls into step beside you, close enough that her shoulder brushes yours. "Shall we?"`,
      },
    ],
    duration: 'permanent',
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
        stabilityCostReduction: { value: 10, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'qiflow',
      rarity: 'empowered',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `"Find me when you are ready." She catches your hand and presses her cheek against your palm, her eyes closing for a breath before she lets go. "Soon, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Sealed Wing',
    tooltip:
      'Jiaohua Lin wants to show you something in the tomb. She says no one else has seen it.',
    requirement: undefined,
    locationOverride: tombOfLuBuLinName,
    event: [
      {
        kind: 'location',
        location: tombSealedChamberName,
      },
      {
        kind: 'text',
        text: `Jiaohua is pacing at the base of the western staircase, a formation lantern in one hand and a leather satchel bouncing against her hip, her cheeks flushed and her eyes bright. She pushes the lantern into your hands the moment you reach her.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Come, come, you need to see this." You follow her past the chalk marks and survey shelves into a corridor between two pillars, lengthening your stride to match her pace. Her hand finds a groove in the stone and a formation plate pulses pale gold under her palm before a seam grinds open in the rock beside it. "Watch the lintel, it is low."`,
      },
      {
        kind: 'text',
        text: `Cold air hits your face as the passage slopes down. Formation channels line the walls in colours you have not seen in the upper tomb: deep violet, copper-gold, pale green. Jiaohua opens two more sealed chambers ahead of you, each one colder and quieter than the last, before the passage opens into a wide room. Formation diagrams cover every wall from floor to ceiling, the grooves deep enough to catch under your fingertips. A stone workbench sits against the near wall with transcription sheets pinned above it in Jiaohua's handwriting, and the floor beside it is worn pale from sitting.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'pointing',
        text: `"Look at this, {forename}. Look at all of this." You walk to the nearest wall and run your fingers along a section of the diagram. Jiaohua follows, tracing a groove beside yours. "The formations in here are recording something. Every section I decode leads deeper, and deeper, and deeper." She taps the stone. "Nobody besides me knows this wing exists." She glances at you. "Nobody except you, now."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What do you think they were recording?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"I do not know yet." She grins. "Isn't that delightful? All of this, and I cannot tell you what it says. The deeper I go, the more there is. The answer is down there, {forename}, past a seal I cannot open alone."`,
              },
            ],
          },
          {
            text: `"Show me what you have decoded."`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                text: `You move from wall to wall and she follows, pointing. "Geography here, see? And this section describes cultivation methods I cannot find in any Lin text." She taps a dense knot of channels near the floor. "And here is where it all stops. Everything past this point is sealed, {forename}, every last section."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `You walk past the workbench to where the chamber narrows into a final passage. The walls here are bare stone, formation channels running uninterrupted toward a dead end. The passage ends at a smooth wall with a single dark formation plate at its center. Channels feed into the plate from both sides, ending without connecting. Three half-used ink sticks and a stack of failed transcription attempts sit on the floor, and the stone in front of the plate is scuffed from Jiaohua's boots.`,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
      {
        kind: 'text',
        text: `You set the lantern on the floor and press your palm to the dark plate, pushing qi into it. The channels on your side glow copper-gold, but the plate stays dark.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `Jiaohua steps up beside you. "It takes two inputs from opposing sides. My helpers cannot make it past the first sealed chamber, and I am not about to let Elder Hao down here." She looks at you. "But you can, {forename}."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Nod her toward the other side.`,
            children: [
              {
                kind: 'text',
                text: `She moves to the opposite side and presses her palms into the channels, the grooves glowing faint violet under her hands.`,
              },
            ],
          },
          {
            text: `"What happens when the frequencies do not match?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `"The qi scatters. Strength does not matter, only that both sides match."`,
              },
              {
                kind: 'text',
                text: `You nod her toward the other side. She presses her palms into the channels and the grooves glow faint violet under her hands.`,
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'serious' },
      {
        kind: 'text',
        text: `You both push qi into the grooves. The channels light up in stuttering pulses, yours copper-gold, hers violet, both running toward the center plate. The two streams scatter against each other at the convergence point and the plate flickers once before going dark.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Ha!" She pulls her hands from the wall, qi traces glowing along her forearms where she touched the stone.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Which meridian points?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `She touches her own shoulder, then her wrist, then the small of her back.`,
              },
            ],
          },
          {
            text: `"Face the wall. I will set the frequency."`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'sensuous',
                text: `Her chin lifts and her mouth curves. "Tell me where you want me, {forename}."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `You turn her to face the wall and press her palms flat against the formation grooves, the channels glowing faint violet under her hands. You pull the sash from her robe and wind it twice around her wrists, binding them to the stone above the grooves. She pulls once, testing the knot, and her breath catches when it holds.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'flushed',
        text: `"The arm channels are responding." The sash creaks as she shifts against it. "The robe is in the way, {forename}."`,
      },
      {
        kind: 'text',
        text: `You pull your own robe open and work the clasp at her collar, pushing the fabric down to where the sash holds her wrists. Her bare back presses {flat against your chest/into the softness of your chest} as you step close and flatten your palm against the center of her spine, and she leans back against you as you push qi through the contact. The formation grooves under her bound hands flare bright, her back arching into you.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `"That is the frequency." She is breathing hard, her forehead against the stone, the sash taut around her wrists. "Hold it steady, {forename}. Hold me steady."`,
      },
      {
        kind: 'text',
        text: `Your free hand finds her hip and pins her against the wall as the formation channels on both sides of the plate glow steady for the first time, copper-gold and violet feeding toward the dark center in matched pulses.`,
      },
      {
        kind: 'dualCultivation',
        character: jiaohuaLinName,
        success: [
          {
            kind: 'qi',
            amount: 'maxqi * 0.4',
          },
          {
            kind: 'approval',
            character: jiaohuaLinName,
            amount: '1',
          },
          {
            kind: 'text',
            text: `You set the frequency and hold it. Her qi locks to yours through every point where skin meets skin: your palm on her spine, her back pressed {flat against your chest/into the softness of your chest}, her bound hands trembling in the grooves. The matched pulses feed into the formation channels and the plate brightens. A fracture splits across its surface and light floods through the crack. The wall shudders hard enough to send dust from the ceiling, and your arm circles her waist and holds her against the stone as the qi feedback surges through both of you. She pulls hard against the sash, her whole body going taut against yours, and the fracture spreads another inch before the synchronization breaks and the plate goes dark.`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: `Her qi surges against yours and the channels stutter, copper-gold and violet scattering before they snap back together in a ragged pulse. The plate cracks, a single fracture splitting across the surface, but the synchronization breaks before the crack can spread.`,
          },
          {
            kind: 'speech',
            character: jiaohuaLinName,
            pose: 'blushing',
            text: `"I lost it." She sags against the stone, the sash pulling taut around her wrists. "But look, {forename}. Look at the plate."`,
          },
        ],
        traits: jiaohuaLinDomTraits,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
      {
        kind: 'text',
        text: `The formation channels dim to a faint glow as you untie the sash. Jiaohua turns in your arms, her robe hanging from her elbows, and you take her wrists in your hands, your thumbs tracing the inside of each one before you draw them in against your chest. The cracked plate still has light flickering behind the fracture line.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `"The sash nearly snapped." She grins. "If you are going to keep tying me to walls, {forename}, bring something that does not fray."`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `She reaches up and runs her finger along the crack. "We fractured the seal, {forename}." She grins. "When we can sustain the synchronization longer, we break through. Whatever is behind this wall, we are going to find it."`,
      },
      {
        kind: 'progressRelationship',
        character: jiaohuaLinName,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'offering',
        text: `She pulls parchment from the satchel and pushes it into your hands, her robe still hanging from her elbows. "Hold this. I need both hands free." She is already pulling ink from the bag, her brush moving across a second sheet. "Nobody in my family has come this close to opening a sealed section, {forename}. Nobody." The brush steadies. "We are going to need a great deal more practice. I suggest we start soon."`,
      },
    ],
  },
  dualCultivation: {
    condition: '1',
    traits: jiaohuaLinDomTraits,
    intro: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `She turns from what she is doing the moment she hears you and crosses the room, stopping just within reach, chin tilted up. "Finally." Her mouth curves. "Tell me what you want, {forename}."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.4',
      },
      {
        kind: 'approval',
        character: jiaohuaLinName,
        amount: '1',
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `She breathes against your shoulder, her grip on your robe loosening finger by finger. "I want that again, {forename}." Her head tips back so she can see your face, her eyes bright and warm.`,
      },
    ],
    failure: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `Her qi flares against yours before she can stop it. She exhales, half-frustrated. "Every single time." She settles closer to you. "Again, {forename}. I nearly had it."`,
      },
    ],
  },
};
