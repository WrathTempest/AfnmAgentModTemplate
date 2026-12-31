import { CharacterRelationshipDefinition } from '../../../../types';
import { jiaohuaLinName } from '../jiaohuaLinFlags';
import { jiaohuaLinSubTraits } from './dualCultivationTraits';
import { tombOfLuBuLinName, tombSealedChamberName } from '../../../locations/locationNames';

export const companionSub: CharacterRelationshipDefinition = {
  requiredApproval: 5,
  relationshipCategory: 'Intimate',
  name: 'Companion',
  tooltip: 'You and Jiaohua Lin are lovers. She leads, and you follow willingly.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'sensuous',
        text: `"With me, {forename}." She takes your hand, her thumb pressing into your palm. "I have plans for us today."`,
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
        pose: 'flushed',
        text: `She brushes her knuckles across your cheek, her thumb resting at the hollow of your throat for a moment before she steps back. "Stay out of trouble while you are away from me, {forename}." Her eyes move over you once, head to feet. "I will be waiting."`,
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
        text: `Jiaohua is pacing at the base of the western staircase, a formation lantern in one hand and a leather satchel bouncing against her hip, her cheeks flushed and her eyes bright. She pushes the lantern into your hands the moment you reach her and grabs your wrist.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Oh, finally! Come, {forename}, you need to see this." She pulls you past the chalk marks and survey shelves into a corridor between two pillars, her grip tight on your wrist, her pace fast enough that you have to lengthen your stride to keep up. Her free hand finds a groove in the stone and a formation plate pulses pale gold under her palm before a seam grinds open in the rock beside it. "Watch the lintel, it is low."`,
      },
      {
        kind: 'text',
        text: `Cold air hits your face as the passage slopes down. Formation channels line the walls in colours you have not seen in the upper tomb: deep violet, copper-gold, pale green. Jiaohua pulls you through two more sealed chambers, each one colder and quieter than the last, before the passage opens into a wide room. Formation diagrams cover every wall from floor to ceiling, carved deep enough that you can feel the grooves under your fingertips. A stone workbench sits against the near wall with transcription sheets pinned above it in Jiaohua's handwriting, and the floor beside it is worn pale from sitting.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'thoughtful',
        text: `She releases your wrist and spreads her arms at the carved walls. "Look at this, {forename}. Look at all of this." She pulls you to the nearest wall and traces a section of the diagram with her finger. "The formations in here are recording something. Every section I decode leads deeper, and deeper, and deeper." She taps the stone. "Nobody besides me knows this wing exists." She glances at you. "Nobody except you, now."`,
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
                text: `She pulls you from wall to wall. "Geography here, see? And this section describes cultivation methods I cannot find in any Lin text." She taps a dense knot of channels near the floor. "And here is where it all stops. Everything past this point is sealed, {forename}. Every last section."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `She leads you past the workbench to where the chamber narrows into a final passage. The walls here are bare stone, formation channels running uninterrupted toward a dead end. The passage ends at a smooth wall with a single dark formation plate at its center. Channels feed into the plate from both sides, ending without connecting. Three half-used ink sticks and a stack of failed transcription attempts sit on the floor, and the stone in front of the plate is scuffed from Jiaohua's boots.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `She pushes qi into the dark plate. The channels on her side glow violet, but the plate stays dark. She steps back. "The plate takes two inputs from opposing sides. My helpers cannot make it past the first sealed chamber, and I am not about to let Elder Hao down here." She looks at you. "But you can, {forename}. Take the other side."`,
      },
      {
        kind: 'text',
        text: `You set the lantern on the floor and step to the opposite side, pressing your palms into the channels and pushing qi into the grooves. The channels light up in stuttering pulses, yours copper-gold, hers violet, both running toward the center plate. The two streams scatter against each other at the convergence point and the plate flickers once before going dark.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smug',
        text: `"Ha!" She pulls her hands from the wall and grabs your wrist. "Face the wall, {forename}."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What are the contact points?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'stern',
                text: `She touches the small of your back, then your wrist. "I will set the frequency. You hold still and match."`,
              },
            ],
          },
          {
            text: `"You lead. Tell me where to stand."`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'sensuous',
                text: `Her mouth curves. "Face the wall, {forename}. Palms on the grooves. Do not move until I tell you."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `She turns you toward the wall and presses your palms flat against the formation grooves, the channels glowing faint copper-gold under your hands. She pulls the sash from your robe and winds it twice around your wrists, binding them to the stone above the grooves. You pull once, testing the knot, and the silk holds tight.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'flushed',
        text: `"The arm channels are responding." The sash creaks as you shift against it, her breath warm against the back of your neck. "The robe is in the way, {forename}."`,
      },
      {
        kind: 'text',
        text: `Her fingers find the clasp at your collar and work it open, pushing the fabric down to where the sash holds your wrists. She grips your hip and turns you to face her, your back flat against the stone, your bound wrists stretched above your head. Her own robe parts where she presses against you, and the contact of bare skin sends qi surging through both of you at once. The formation grooves under your bound hands flare bright.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `"That is the frequency." The sash pulls taut around your wrists as you arch against her. "Hold still, {forename}. Match my frequency and do not fight it."`,
      },
      {
        kind: 'text',
        text: `Her hand finds your hip and pins you against the wall as the formation channels on both sides of the plate glow steady for the first time, violet and copper-gold feeding toward the dark center in matched pulses.`,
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
            text: `She sets the frequency and holds it. Your qi locks to hers through every point where skin meets skin: her palm over your heart, her breasts against your chest, your bound wrists trembling in the grooves above your head. The matched pulses feed into the formation channels and the plate brightens. A fracture splits across its surface and light floods through the crack. The wall shudders hard enough to send dust from the ceiling, and her grip tightens on the sash as the qi feedback surges through both of you. You pull hard against the silk, your whole body going taut against hers, and the fracture spreads another inch before the synchronization breaks and the plate goes dark.`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: `Your qi surges against hers and the channels stutter, violet and copper-gold scattering before they snap back together in a ragged pulse. The plate cracks, a single fracture splitting across the surface, but the synchronization breaks before the crack can spread.`,
          },
          {
            kind: 'speech',
            character: jiaohuaLinName,
            pose: 'blushing',
            text: `"You fought me." Her palm presses flat between your shoulders, holding you against the stone. "But look, {forename}. Look at the plate."`,
          },
        ],
        traits: jiaohuaLinSubTraits,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
      {
        kind: 'text',
        text: `The formation channels dim to a faint glow as she unties the sash and your arms drop. You lean into her, your robe hanging from your elbows, the cracked plate still flickering behind the fracture line.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `She runs her thumb along the inside of your wrists. "The sash frayed. I felt it slipping halfway through." Her mouth curves. "I may need to find something sturdier for you, {forename}."`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        text: `She reaches past you and runs her finger along the crack. "We fractured the seal, {forename}." Her chin rests on your shoulder. "When we can sustain the synchronization longer, we break through. Whatever is behind this wall, we are going to find it."`,
      },
      {
        kind: 'progressRelationship',
        character: jiaohuaLinName,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'offering',
        text: `She pulls parchment from the satchel and pushes it into your hands before you can pull your robe back up. "Hold this. I need both hands free." She is already pulling ink from the bag, her brush moving across a second sheet. "Nobody in my family has come this close to opening a sealed section, {forename}. Nobody." Her brush dips and returns to the stone. "We are going to need a great deal more practice. I suggest we start soon."`,
      },
    ],
  },
  dualCultivation: {
    condition: '1',
    traits: jiaohuaLinSubTraits,
    intro: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `Jiaohua places two fingers under your chin and tilts your face up to hers. "There you are." Her eyes move over you once, deliberate. "Come, {forename}. You know where I want you."`,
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
        text: `She holds your wrists pinned above your head, breathing hard, her golden hair falling across your face. "Good {boy/girl}, {forename}." Her grip loosens and she draws your hands down between you, her thumb tracing the inside of each wrist. "Beautifully done."`,
      },
    ],
    failure: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'blushing',
        text: `She steadies your qi with a firm hand on your chest. "Oh, that was not quite it, was it?" Her thumb strokes the inside of your wrist. "Rest. We will go again when you are ready."`,
      },
    ],
  },
};
