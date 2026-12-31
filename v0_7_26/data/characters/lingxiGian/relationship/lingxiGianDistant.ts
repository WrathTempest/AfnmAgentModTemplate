import { CharacterRelationshipDefinition } from '../../../../types/character';
import { shenHendaCityName, shenHendaCityStreetName } from '../../../locations/locationNames';
import { genericFemaleCultivator, genericFemaleCultivator2 } from '../../genericFemaleCultivator';
import { linMan } from '../../linMan';
import { lingxiGianName } from '../lingxiGianFlags';

export const lingxiGianDistant: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 25,
  name: 'Distant',
  tooltip: `Distant and aloof, and unsure if pursuing a friendship with you has any benefits. Interact with and help ${lingxiGianName} to change her mind.`,
  progressionEvent: {
    name: 'Tea-House Trouble',
    tooltip:
      'Lingxi Gian seems to be running into some sort of trouble. Perhaps you could help her out?',
    locationOverride: shenHendaCityName,
    event: [
      {
        kind: 'location',
        location: shenHendaCityStreetName,
      },
      {
        kind: 'text',
        text: 'As you are walking through the streets of the city, a commotion draws your attention. A large crowd has gathered around the entrance and windows of a tea house, and you can hear the sound of raised voices and the clatter of furniture being overturned.',
      },
      { kind: 'setMultiCharacter', left: [genericFemaleCultivator.name], right: [genericFemaleCultivator2.name] },
      {
        kind: 'speech',
        character: genericFemaleCultivator.name,
        pose: 'startled',
        text: `"I can't believe she turned him down! That's the third time this week! If one of the Lin came to court me, I would be on him like a flash." One of the onlookers says, nudging her companion in the ribs.`,
      },
      {
        kind: 'speech',
        character: genericFemaleCultivator2.name,
        text: `"You'd be on anything with a pulse and a fortune, you mean." Her companion fires back. "A fairy like Lingxi Gian, however, has standards."`,
      },
      {
        kind: 'speech',
        character: genericFemaleCultivator.name,
        pose: 'smug',
        text: `"Yeh? Well it's not doing her much good now. ${linMan.name} isn't going to-"`,
      },
      { kind: 'clearCharacter' },
      {
        kind: 'speech',
        character: linMan.name,
        pose: 'angry',
        text: `A shout erupts from within the building, cutting off the woman before you. "How dare you! I am a Lin! You should be grateful I even looked at you!"`,
      },
      {
        kind: 'text',
        text: 'Pushing your way through the crowd, you enter a scene of devastation. Tables and chairs are overturned, crockery is smashed, and the air is thick with the scent of spilled tea. At the center of the room stands Lingxi Gian, her expression blank and still, a long fluid-stain marring the front of her dress. Opposite her stands a young male cultivator, clad in the regalia of the Lin, his face red with anger.',
      },
      { kind: 'setMultiCharacter', left: [lingxiGianName], right: [linMan.name] },
      {
        kind: 'speech',
        character: linMan.name,
        pose: 'angry',
        text: `"You need this match, <i>Gian</i>, your father even ordered it! You can't just turn me down like this!"`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'angry',
        text: `"I am not some... bargaining chip to be traded away, no matter what he says. I only came to see if you were worth my time, and you have proven that you are not. Get out."`,
      },
      {
        kind: 'speech',
        character: linMan.name,
        pose: 'angry',
        text: `"Get out? GET OUT!? H-how dare you-!" His tirade falters as he notices you standing in the doorway. "This is private noble business, commoner. Make yourself scarce."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Lingxi, need a hand?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'stern',
                text: `"Thank you, but I think this fool was just leaving." Lingxi says, her eyes meeting yours and warming for a moment. "If I have to ask again, it will be accompanied by lightning."`,
              },
            ],
          },
          {
            text: `"She's said she's not interested. You should leave."`,
            children: [
              {
                kind: 'speech',
                character: linMan.name,
                pose: 'angry',
                text: `"You can't tell me what to do, do you know who I am!? I am-"`,
              },
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'angry',
                text: `"${linMan.name}, get out. If I have to ask again, it will be accompanied by lightning." Lingxi says, her voice cold and hard as ice.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: linMan.name,
        pose: 'afraid',
        text: `The man's face whitens as he looks at Lingxi, slowly starting to back away. "You wouldn't dare. Your father would never-"`,
      },
      {
        kind: 'text',
        text: "<i>CRACK!</i> A bolt of lightning discharges from Lingxi's fingers, scorching a black mark on the floor. With a strangled yelp, the man turns and flees, barging past you in his haste to escape.",
      },
      { kind: 'setCharacter', character: lingxiGianName },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"Coward." Lingxi mutters, before righting a chair and table and sitting down, her face a mask of cold indifference once more. "Thank you for your assistance, but I could have handled him."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I don't doubt it, but it's always nice to have a helping hand."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'smiling',
                text: `Lingxi's cold expression cracks into a tiny smile. "I suppose it is. Did you see the way he ran? That display will be the talk of the city for weeks."`,
              },
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'weary',
                text: `She lets out a long sigh, her smile vanishing. "And my father will be furious."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"What was going on here?"`,
                    children: [],
                  },
                ],
              },
            ],
          },
          {
            text: `"What was going on here?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"Bonds between the noble houses are what keep civilisation from barbarism, is what my father says. Really, however, it's all just politics and power plays. This was the latest, to tie more of the Lin's future to the Gian's, given the recent... events."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'angry',
        text: `An uncharacteristic heat enters her voice as she speaks, the words tumbling from her lips. "Yet, despite all that, my father cannot see what truly would bring the family the power it needs. Me. I am the strongest of the next generation of my house, and he would have me married off for some pittance of influence. My useless younger brother he showers with gifts and praise far beyond anything I ever received, each wasted just like the rest. I would laugh at the joke, if I were not the butt of it."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `She pauses, sighs, and then looks at you. "I must say, you have been a breath of fresh air in this city. Despite my brother's treatment of you, you have been nothing but kind and helpful. I... appreciate that."`,
      },
      {
        kind: 'progressRelationship',
        character: lingxiGianName,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'weary',
        text: `"Fate calls, however. I must go deal with the fallout from... this." Lingxi gestures around the room. "I will see you again, I am sure."`,
      },
    ],
  },
};
