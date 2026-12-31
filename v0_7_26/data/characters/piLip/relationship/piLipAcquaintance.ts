import { CharacterRelationshipDefinition } from '../../../../types/character';
import { piLipName } from '../piLipFlags';

export const piLipAcquaintance: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 10,
  name: 'Acquaintance',
  tooltip:
    'Unsure of your intentions, but cautiously optimistic about a future friendship. Interact with and help Pi Lip more to earn his approval.',
  progressionEvent: {
    name: "Crafter's touch",
    tooltip:
      'Pi Lip is crafting, once again. Maybe aiding him in his passion will bring you closer.',
    event: [
      {
        kind: 'text',
        text: 'As you walk through the bustling courtyards of the sect, you spot Pi Lip hunched over a workbench, his hands deftly shaping a piece of intricate jade. As you approach, he looks up and flashes you a smile.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What marvellous craftsmanship!"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'blushing',
                text: `"Thank you," Pi Lip says, a shy smile gracing his features, "I've always found solace in crafting, a respite from the rigours of cultivation."`,
              },
            ],
          },
          {
            text: `"Hi Pi Lip, what're you up to?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'thoughtful',
                text: `"Fashioning the core of a talisman, just with a little more artistic flare than I would usually put in."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'offering',
        text: `"Would you like to join me? I could use an extra pair of hands, and it would be nice to have some company."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I would love to help."`,
            children: [],
          },
          {
            text: `"Sure."`,
            children: [],
          },
        ],
      },
      { kind: 'pose', character: piLipName, pose: 'smiling' },
      {
        kind: 'text',
        text: 'You join Pi Lip at the workbench, your hands soon becoming adept at shaping the delicate jade. Slowly, you settle into a rhythm, manipulating the gemstone together as though guided by a single focused mind. You smile at the young man, and he returns the expression with ease.',
      },
      {
        kind: 'progressRelationship',
        character: piLipName,
      },
      {
        kind: 'text',
        text: 'Hours pass in the blink of an eye, the courtyard growing quiet as evening descends. Then, finally, it is complete. Letting out a relieved sigh, Pi Lip steps back to admire your handiwork.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"Well, that was fun. And the final result is..." He picks the talisman up, turning it to catch the golden glow of the setting sun. "It's even better than I'd envisioned."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `Turning to you, he snaps a quick bow. "Thank you for joining me, friend. It's been a true pleasure crafting with you."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"The pleasure was all mine."`,
            children: [],
          },
          {
            text: `"You're welcome."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        text: `"Well, I'm going to go test this talisman out, to see if it really is as powerful as it seems. I'll see you around."`,
      },
    ],
  },
};
