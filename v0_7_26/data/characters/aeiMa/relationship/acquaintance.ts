import { CharacterRelationshipDefinition } from '../../../../types/character';
import { aeiMaName } from '../aeiMaFlags';

export const acquaintance: CharacterRelationshipDefinition = {
  requiredApproval: 10,
  relationshipCategory: 'Friendly',
  name: 'Acquaintance',
  tooltip:
    'Unsure of your intentions, but cautiously optimistic about a future friendship. Interact with and help Aei Ma more to earn her approval.',
  progressionEvent: {
    name: 'Cave of mysteries',
    tooltip:
      'Aei Ma is buzzing with energy and excitement. Maybe interacting with her now will bring you closer.',
    event: [
      {
        kind: 'text',
        text: 'As you make your way through the golden glow of the evening light, the sound of energetic footsteps draws near. Before long, Aei Ma bounds into view, bouncing on her heels as she skids to a stop in front of you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}! You won't believe what I've discovered! A cave, sealed behind an ancient formation. Just think of the treasures that could be within! The techniques! The artefacts!"`,
      },
      { kind: 'pose', character: aeiMaName, pose: 'smiling' },
      {
        kind: 'text',
        text: 'The red-haired woman is practically vibrating, fists clenched at her sides, and you find yourself grinning back at her.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Let's go!"`,
            children: [],
          },
          {
            text: `"Lead on!"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'pointing',
        text: `"Come on, it's just up ahead. Be prepared, who knows what may be inside."`,
      },
      {
        kind: 'text',
        text: 'Aei Ma leads you along a twisting route until eventually you are both stood in front of the dark maw of a cave. The faded remains of a formation are inscribed in an arc around its entrance, the dwindling energy empowering it buzzing fitfully.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"Formation is almost depleted. With that little power, one good kick and we can be through it. How do you want to do this?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You take the lead"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"Sure thing. You just have my back, okay?"`,
              },
              {
                kind: 'text',
                text: 'Aei Ma steps forward, then with a lightning-fast kick shatters the remains of the formation. With the barrier gone, you both step into the cave, cautiously looking around for any threat, but the air is still.',
              },
            ],
          },
          {
            text: `"I'll go first"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"No problem, I've got your back."`,
              },
              {
                kind: 'text',
                text: 'You step forward, then with a lightning-fast kick shatter the remains of the formation. With the barrier gone, you both step into the cave, cautiously looking around for any threat, but the air is still.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Well, let's go deeper and see what the ancestors left here."`,
      },
      {
        kind: 'text',
        text: 'Together you explore deeper into the blackness of the cave, walking carefully forwards until a faint glow breaks through the dark. Looking at one another with intensifying excitement, you quicken your pace. Then, upon rounding the corner, you both stop still.',
      },
      { kind: 'pose', character: aeiMaName, pose: 'startled' },
      {
        kind: 'text',
        text: 'Shimmering, shining crystals line the walls of the cavern at the tunnels end, glowing with the iridescent colours of the rainbow. You both stand there for a long moment, before Aei Ma bursts out into a hysterical laugh.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What is it?"`,
            children: [],
          },
          {
            text: `"What's wrong?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"This place-" "Those crystals-" Aei Ma gasps between fits of giggles. "It's Glimmerstone."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Say nothing',
            children: [],
          },
          {
            text: `"What's that?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"It's worthless! The ancients used to use it for lighting, but that has fallen so far out of favour that its previous value has been reduced to nothing. No wonder they left this cave untouched all these years!"`,
      },
      {
        kind: 'text',
        text: 'Standing up, she wipes tears from the corners of her eyes and turns to you, a wide smile on her face.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Still, this has been fun. Thank you for coming with me. I'd always hoped that by coming to the sect, I'd find friends I can do things like this with, who I can trust and rely on. I feel I've found that in you."`,
      },
      {
        kind: 'progressRelationship',
        character: aeiMaName,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shrugging',
        text: `"Well, I think I'll head out now. Maybe the next place I explore will have something of actual value. See you later, {forename}."`,
      },
    ],
  },
};
