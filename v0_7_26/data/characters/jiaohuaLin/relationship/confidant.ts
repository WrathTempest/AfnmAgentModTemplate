import { CharacterRelationshipDefinition } from '../../../../types';
import { shenHendaCityName, linCompoundStudyName } from '../../../locations/locationNames';
import { jiaohuaLinName, jiaohuaLinConfidantUnlocked } from '../jiaohuaLinFlags';

export const confidant: CharacterRelationshipDefinition = {
  requiredApproval: 20,
  relationshipCategory: 'Friendly',
  name: 'Confidant',
  tooltip:
    'The closest person to the princess of House Lin. She trusts you with things she trusts no one else with.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Come. I have been waiting for you." She takes your arm and steers you forward.`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        bloodBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        blossomBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        celestialBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        cloudBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        fistBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        weaponBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.21,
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
        stabilityCostReduction: { value: 7, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smug',
        text: `"Until next time, {forename}. Try not to let anyone else monopolize your attention while I am away."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Terms of Engagement',
    tooltip:
      'Jiaohua Lin has arranged a private meeting. She says it concerns your future together.',
    locationOverride: shenHendaCityName,
    event: [
      {
        kind: 'location',
        location: linCompoundStudyName,
      },
      {
        kind: 'text',
        text: `The Lin compound stretches around you in the evening air, formation-lanterns casting blue-gold light across stone walkways still warm from the day's heat. A servant is already waiting at the inner gate, hands folded, and bows you through without a word. You follow her up a narrow staircase where sandalwood incense hangs thick enough to taste, past closed doors and silk-draped windows, until she stops at the last room on the upper floor and slides the door open for you.`,
      },
      {
        kind: 'text',
        text: `Silk curtains are drawn back to let the city lights in, and a single candle burns on the windowsill beside two cups of wine already poured on the desk.`,
      },
      {
        kind: 'text',
        text: `Jiaohua is seated at the desk, brush in hand, her hair down and loose against the dark fabric of her collar. She is wearing something simpler than her usual court attire, the blue darker, the gold reduced to a thin chain at her throat. The latch clicks behind you and she looks up, setting the brush across the inkstone.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"You came." She picks up one of the wine cups and crosses the room toward you, holding it out. "Thank you for that. Sit, if you like. Or stand. I have something I need to say, and I would rather say it properly."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Take the wine.',
            children: [
              {
                kind: 'text',
                text: `You take the cup from her. The wine is dark, almost black in the low light, and the smell that rises from it is sharp and layered, aged plum and something mineral beneath it. Jiaohua watches you accept it, and her shoulders relax a fraction.`,
              },
            ],
          },
          {
            text: `"You didn't bring me here to drink."`,
            children: [
              {
                kind: 'text',
                text: `Jiaohua's hand stops, the cup still extended between you. Her eyes narrow, and the corner of her mouth twitches.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'stern',
                text: `"No. I didn't." She pushes the cup into your hand and folds her arms. "But I paid a truly unreasonable amount for that bottle, so you are drinking it before you leave."`,
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'blushing' },
      {
        kind: 'text',
        text: `She stays close enough that the candlelight catches in the chain at her throat when she turns to face you fully, and you can see the stiffness in the way she holds herself, her hands clasped too tightly at her waist, the knuckles pale.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `"I have not been subtle with you, {forename}. I brought you to the reception. I gave you access to everything in the tomb. I kept you closer than anyone I have ever worked with." Her fingers tighten at her waist. "And I am done waiting."`,
      },
      {
        kind: 'text',
        text: `She steps closer. Close enough that you can smell the faint jasmine in her hair and see the candlelight reflected in her eyes. Her fingers find the edge of your collar, tracing along the fabric, and her hand slides upward until her palm rests against the side of your neck. Her thumb settles against the line of your jaw and tilts your chin toward her.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'sensuous',
        text: `"I want you, {forename}." Her hand is warm against your neck, her thumb resting against the line of your jaw. "And this is the one thing I cannot talk you into."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Kiss her (Become Lovers)',
            children: [
              {
                kind: 'text',
                text: `You do not move. Her thumb presses lightly against the hinge of your jaw, and her eyes flick across your face.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'blushing',
                text: `"Good." The word is barely above a breath.`,
              },
              {
                kind: 'text',
                text: `You close the distance she left between you. Her hand is still on your jaw when you kiss her, and her fingers tighten against your skin.`,
              },
              { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
              {
                kind: 'text',
                text: `She pulls back first. Her thumb traces along your jawline, her breath warm against your lips. Her eyes are bright, fixed on yours, and the candlelight catches in her hair where it falls across your shoulder.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"I expected to have to work harder for that." A smile spreads across her face, genuine and unhurried.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'sensuous',
                text: `She keeps her hand on your jaw, her thumb resting against the hinge of it. "Stay tonight. Finish the wine with me. We have time to figure out the rest."`,
              },
              {
                kind: 'progressRelationship',
                character: jiaohuaLinName,
              },
              {
                kind: 'flag',
                flag: jiaohuaLinConfidantUnlocked,
                value: '1',
                global: true,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'offering',
                text: `She takes a half-step back and retrieves both wine cups, pressing yours into your hand. "Drink. This vintage is older than both of us, and I refuse to let it go to waste."`,
              },
            ],
          },
          {
            text: 'Take her hand and gently lower it (Stay Friends)',
            children: [
              {
                kind: 'text',
                text: `You take her hand in both of yours, carefully, and bring it down between you. Then you step back, just far enough.`,
              },
              { kind: 'pose', character: jiaohuaLinName, pose: 'startled' },
              {
                kind: 'text',
                text: `She blinks once. Her chin lifts and her shoulders square.`,
              },
              { kind: 'pose', character: jiaohuaLinName, pose: 'weary' },
              {
                kind: 'text',
                text: `Letting out a long sigh, she reaches for her wine cup and her hand closes on empty air an inch to the left of it, forcing her to look down to correct the grip.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'worried',
                text: `"I understand." She takes a long drink before she continues. "At least you had the nerve to say it to my face. That is more than most people manage with me."`,
              },
              {
                kind: 'selectRelationshipPath',
                character: jiaohuaLinName,
                path: 'sworn',
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"You have my loyalty, {forename}. That was never conditional on tonight." She sets the cup down and pushes yours toward you across the desk. "Drink your wine. It cost more than most people earn in a year and I refuse to let it go to waste."`,
              },
            ],
          },
        ],
      },
    ],
  },
  platonicProgressionEvent: {
    locationOverride: shenHendaCityName,
    event: [
      {
        kind: 'location',
        location: linCompoundStudyName,
      },
      {
        kind: 'text',
        text: `The Lin compound stretches around you in the evening air, formation-lanterns casting blue-gold light across stone walkways still warm from the day's heat. A servant is already waiting at the inner gate, hands folded, and bows you through without a word. You follow her up a narrow staircase where sandalwood incense hangs thick enough to taste, past closed doors and silk-draped windows, until she stops at the last room on the upper floor and slides the door open for you.`,
      },
      {
        kind: 'text',
        text: `Silk curtains are drawn back to let the city lights in, and a single candle burns on the windowsill beside two cups of wine already poured on the desk.`,
      },
      {
        kind: 'text',
        text: `Jiaohua is at the desk, brush in hand, her court attire precise and her hair pinned as always. She sets the brush across the inkstone when she hears the door.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'offering',
        text: `"Good. Sit." She slides a wine cup across the desk toward you without rising from her chair. "I have a proposition. I would rather make it while you are comfortable."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Take the wine.',
            children: [
              {
                kind: 'text',
                text: `You pick up the cup. The wine is dark, aged plum and something mineral beneath it.`,
              },
            ],
          },
          {
            text: `"What kind of proposition?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smug',
                text: `"The kind that requires wine." She nods at the cup. "Drink."`,
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'serious' },
      {
        kind: 'text',
        text: `She folds her hands on the desk and looks at you directly.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `"I have worked with many people, {forename}. I have bought loyalty, inherited it, and had it sworn under duress. None of those hold when the stakes get high enough." She picks up her own cup. "You have been none of those things. I have given you access to my work, my contacts, and the Lin family tomb, and you have not once used any of it against me. That is rarer than you would think."`,
      },
      {
        kind: 'text',
        text: `She sets the cup down.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `"What I want is an ally who will still be standing beside me in a hundred years. Someone whose loyalty is not transactional and whose discretion I do not have to buy." Her eyes hold yours. "I have enough complications in my life. What I do not have is someone I can trust."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You have that."`,
            children: [],
          },
          {
            text: `"What are you asking?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `"A formal bond. Not a business arrangement." She picks up her wine cup again, something settled in her posture. "Something that cannot be dissolved by a better offer."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Good." The word lands flat and certain. "Then we are in agreement."`,
      },
      {
        kind: 'selectRelationshipPath',
        character: jiaohuaLinName,
        path: 'sworn',
      },
      {
        kind: 'flag',
        flag: jiaohuaLinConfidantUnlocked,
        value: '1',
        global: true,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'offering',
        text: `She pushes your wine cup toward you across the desk. "Drink. This vintage is older than both of us, and I refuse to let it go to waste."`,
      },
    ],
  },
};
