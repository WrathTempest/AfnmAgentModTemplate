import { CharacterEncounter } from '../../../../../types/character';
import { getRelTierFlag } from '../../../../../util/getRelTierFlag';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
} from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const directionEncounter: CharacterEncounter = {
  id: 'jiaohuaLinDirection',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} < 2`,
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    // Setup: fragment reacts to the player
    {
      kind: 'text',
      text: `You are cutting through the western corridor on your way back from a Mystical Region when something tugs at your qi. A flat stone fragment on a shelf at hip height is pulling at you, a faint drag in your channels that strengthens when you step closer. The surface is carved with a dozen grooves radiating from a central disc, some wide enough for a fingertip, others hairline-thin.`,
    },
    {
      kind: 'text',
      text: `You set your thumbs into the two widest grooves and push qi in to see what happens. Blue light fills both grooves and travels inward toward the disc, but dies at the edge without reaching the center. You try a third groove, then a fourth. Each one lights up on its own, but the disc stays dead.`,
    },
    {
      kind: 'text',
      text: `Footsteps scrape the stone behind you, and Jiaohua's perfume reaches you a step before she does, something floral cut with the dry tang of formation ink. She stops at your shoulder and watches your hands on the stone.`,
    },
    // Jiaohua takes over - physically
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'thoughtful',
      text: `"Oh, you found one of the radial fragments!" She steps in close, her hip against the shelf beside yours. "But you are feeding each groove separately, that is why it will not activate."`,
    },
    {
      kind: 'text',
      text: `She grabs your wrists, pulls your hands off the stone, and presses your fingers into two grooves on opposite sides of the disc, one wide, one narrow.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'thoughtful',
      text: `"Every wide groove has a narrow partner across the disc. You feed them together." Her palm flattens against your left shoulder and pushes it back until your weight shifts forward. "There, square your stance. Even pressure through both fingers, or the circuit will not close."`,
    },
    // CHOICE 1: How does the player respond to being physically handled?
    {
      kind: 'choice',
      choices: [
        {
          text: `Stay where she placed you.`,
          children: [
            {
              kind: 'text',
              text: `You hold still where she placed you. Her hand stays on your shoulder, fingers spread, steadying your posture while you push qi through both grooves. Blue light races inward from both edges and collides at the disc. The disc flares white and settles into a steady blue glow.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `Her hand squeezes your shoulder once. "Good {boy/girl}. Just like that."`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
          ],
        },
        {
          text: `Catch her wrist before she lets go.`,
          children: [
            {
              kind: 'text',
              text: `You catch her wrist as she pulls away from your shoulder and guide her hand back down to the stone, pressing her fingertip into the narrow groove beside yours. You push qi through both grooves together. Blue light races inward and collides at the disc, and the disc flares white and holds with both your fingers on the stone.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `She looks at your hand over hers on the stone and then up at your face. "I was going to let go." She swallows. "Keep the pressure even for me."`,
            },
          ],
        },
      ],
    },
    // Reconverging: the full circuit fires, the map appears
    {
      kind: 'text',
      text: `Light spreads outward from the disc and fills every groove on the fragment at once, wide and narrow together, until the whole surface glows blue. Then a second layer appears between the main grooves: hundreds of hairline scratches you could not see before, webbed across the stone in a dense pattern that resolves into shapes as you stare: straight corridors branching into chambers, sealed junctions marked by tight knots of overlapping cuts.`,
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'startled' },
    {
      kind: 'text',
      text: `Jiaohua goes rigid against your arm. She stares at the glowing stone for three full breaths before her hand comes up and her fingertip traces one of the branching corridors.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      text: `She taps a dense knot where three corridors meet. "This is a floor plan of the sealed levels, and that knot marks a sealed junction I have never been able to find." Her hand jumps to a second knot at the far edge of the stone. "There is a second one. I did not even know it existed. Hold the qi steady, {forename}, I need to copy this before it fades."`,
    },
    // CHOICE 2: Proximity and the sustained hold
    {
      kind: 'choice',
      choices: [
        {
          text: `Ask what the sealed sections protect.`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'examining',
              text: `"I do not know yet, and that is what makes this so valuable." She traces a corridor between the two knots with her fingernail, her arm warm against yours. "My researchers have been mapping the tomb blind for years. This shows me exactly where Lu Bu Lin put the heaviest protections, and now I can send you straight to them instead of guessing."`,
            },
            {
              kind: 'text',
              text: `She pulls charcoal and parchment from her sleeve and braces the first strip against the shelf edge, already copying the nearest junction.`,
            },
          ],
        },
        {
          text: `Hold steady and say nothing.`,
          children: [
            {
              kind: 'text',
              text: `You lock your arms and keep the qi flowing. Jiaohua pulls charcoal and parchment from her sleeve, braces the strip against the shelf edge, and starts copying the floor plan. Her arm presses warm against yours while she works, her breathing quick and shallow.`,
            },
          ],
        },
      ],
    },
    // Reconverging: she copies the map, qi fades
    { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
    {
      kind: 'text',
      text: `Jiaohua copies the floor plan onto strip after strip of parchment, her charcoal scratching fast. When your arm shifts a fraction, she pushes your elbow back into position without looking up. She fills three strips. On the third she stops and traces the largest sealed knot twice over, pressing hard enough that the charcoal crumbles at the edge.`,
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'thoughtful' },
    {
      kind: 'text',
      text: `The disc fades first, then the grooves go dark pair by pair from the center outward, and the fine lines vanish with them. Your fingers ache from holding the same position. Jiaohua rolls the parchment strips and tucks them into her sleeve, then steps back and faces you.`,
    },
    // CHOICE 3: The key submit/resist choice
    {
      kind: 'choice',
      choices: [
        {
          text: `Stand down and let her decide what comes next.`,
          children: [
            {
              kind: 'text',
              text: `You lower your hands from the fragment and stand where you are. Jiaohua studies your face for a long moment, then reaches up and straightens the collar of your robe where it twisted during the work. Her fingers brush your neck.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"There are five more radial fragments in this corridor. I need you here tomorrow at the same hour." She smooths your collar flat, her palm resting against your chest. "You power them. I read them. That is how this works, {forename}."`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
            {
              kind: 'flag',
              flag: jiaohuaLinDominance,
              value: `${jiaohuaLinDominance} + 1`,
              global: true,
            },
            {
              kind: 'flag',
              flag: jiaohuaLinDomEncounters,
              value: `${jiaohuaLinDomEncounters} + 1`,
              global: true,
            },
          ],
        },
        {
          text: `Take the fragment and show her your way is better.`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
            {
              kind: 'text',
              text: `You pick the fragment up, turn it in your hands, and set it back down at a different angle. You press your fingers into a new groove pair and push qi unevenly through them, full strength in the wide groove and a trickle in the narrow one. The disc glows dimmer, but the floor plan returns with the sealed knots split into individual lines, every junction sharp where the even method had smeared them.`,
            },
            {
              kind: 'text',
              text: `You hold the fragment glowing and look at her. Her eyes move from the floor plan to your hands to your face, and her lips part. You let the qi fade and set the fragment down.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"The junction detail is sharper your way." She pauses, then presses her palm flat over your knuckles on the stone. "I will need you to do that again tomorrow so I can recopy those sections. Same hour, {forename}."`,
            },
            {
              kind: 'flag',
              flag: jiaohuaLinDomEncounters,
              value: `${jiaohuaLinDomEncounters} + 1`,
              global: true,
            },
          ],
        },
      ],
    },
  ],
};
