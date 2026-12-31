import { CharacterRelationshipDefinition } from '../../../../types/character';
import { firstElder } from '../../firstElder';
import { firstMountainName, secondMountainName } from '../../../locations/locationNames';
import { needleFairySanctum } from '../../../locations/sect/needleFairySanctum';
import { feiNaLiCloseFriendsFlag, feiNaLiName } from '../feiNaLiFlags';

export const friends: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 12,
  name: 'Friends',
  tooltip:
    'Counts you a friend, the first she chose for herself. Glad of your company on the road and willing to travel at your side.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'smiling',
        text: `"Travel together? I'd like that." She gathers her needle and thread. "I'll learn quicker next to someone who already knows how things work out here."`,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        text: `"Lead on, {forename}. I'll mend what tears along the way and pick up the rest as I go."`,
      },
    ],
    duration: 3,
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 8,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'heal',
          amount: {
            value: 0.084,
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
        stabilityCostReduction: { value: 4, scalesWithCharisma: true, stat: undefined },
      },
      effects: [
        {
          kind: 'pool',
          amount: {
            value: 0.7,
            scalesWithCharisma: true,
            stat: undefined,
          },
        },
      ],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    supportsJoiningParty: false,
    dissolveParty: [
      {
        kind: 'speech',
        character: feiNaLiName,
        text: `"I'll stop here a while. There's a market I want to study and a coat or two that needs mending." She folds her thread away. "Find me when you're back this way."`,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'smiling',
        text: `"Go well, {forename}. I enjoyed that."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Last of Her Kind',
    tooltip: 'Fei Na Li has shut herself away and will say why to no one but you. Go to her.',
    locationOverride: secondMountainName,
    event: [
      { kind: 'location', location: needleFairySanctum.name },
      {
        kind: 'text',
        text: "You find Fei Na Li in a corner of the Needle Fairy's workshop on Second Mountain, one hand flat against the wall to hold herself up, her face bowed toward her other hand. The skin on the back of it has split into fine grey threads, the flesh beneath gone slack and loose, and the finished robe lies on the floor where she dropped it.",
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'weary',
        text: `She doesn't turn when you come in. "Stay back a moment. Please." Her voice comes out doubled, like two voices a half-beat apart. "My hand's gone strange. I can feel it, but it won't do what I tell it, and the rest of me is going the same way. I can't make it stop."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Take her hand and say her name. "Fei Na Li. You're here. You're with me."`,
            children: [
              {
                kind: 'text',
                text: 'You close your hand over the unravelling hand and hold it shut, saying her name over and over, plainly, until she goes still and turns her face to you.',
              },
            ],
          },
          {
            text: `"Listen to me. Breathe. Start with my voice."`,
            children: [
              {
                kind: 'text',
                text: 'She fixes on your voice and works back from it, slow and careful, until the grey threads on the back of her hand close up into skin again.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'worried',
        text: `She slides down the wall and sits, worn out, the hand whole again but shaking. "It happens more and more. My maker held me together, and she's gone. I feel... like the rest of those on the mountain. Mad. I think it's started for me too, and I can't stop it."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Then we go to the one person who came through it and lived. Now."`,
            children: [
              {
                kind: 'speech',
                character: feiNaLiName,
                pose: 'worried',
                text: `Her head starts to shake, then stops. "He frightens me. He's what I'll be in a thousand years, if I get a thousand years." She breathes out. "Take me to him. I want to know what I'm facing."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'location',
        location: firstMountainName,
      },
      {
        kind: 'text',
        text: 'You bring her up the paths of First Mountain to the quiet room where the First Elder keeps to himself. He looks up from his book as you come in, and his eyes settle on Fei Na Li and stay there.',
      },
      {
        kind: 'setMultiCharacter',
        left: [feiNaLiName],
        right: [firstElder.name],
      },
      {
        kind: 'speech',
        character: firstElder.name,
        text: `The First Elder closes his book without looking away from her. "You have climbed a long way to sit with an old man, and you have not come alone." He gestures to the floor before him. "Be welcome, both of you. Few come this high. Sit."`,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'weary',
        text: `Fei Na Li sits, and she does not come to the point. "It's a long climb. Quieter the higher you go." She tips her face toward the room. "All I can hear up here is the wind and you turning pages. You must get a great deal of reading done."`,
      },
      {
        kind: 'speech',
        character: firstElder.name,
        pose: 'thoughtful',
        text: `"More than is good for me. Few make the climb to share the quiet with me. I am glad of the company, whatever has brought it."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Tell him, Fei Na Li. He's the only one who'll understand this."`,
            children: [],
          },
          {
            text: `"Go on. Ask him what you came here to ask."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'worried',
        text: `Fei Na Li turns her face toward him. "I'm coming apart, a piece at a time, and it's getting worse." Her voice doubles for a word, then steadies. "They tell me you're the same as me, and that you've lasted where the rest of us don't. I came to ask how. Whatever it takes, I'll do it."`,
      },
      {
        kind: 'speech',
        character: firstElder.name,
        text: `"There is no trick. I will give you the truth, for a kind lie would only cost you more later. My own maker made thousands like me. They are all gone now, every one. Some went mad. Some gave up, unwilling to go on without him. The rest were taken over the years, by beast and failed breakthrough alike. I endured. I cannot tell you why I lived where they did not, and I will not promise that you will. You are owed that much honesty."`,
      },
      {
        kind: 'text',
        text: 'Fei Na Li sits still through it, but her hand goes to her wrist, to the place the threads opened, a frown creasing her face.',
      },
      {
        kind: 'speech',
        character: firstElder.name,
        pose: 'stern',
        text: `The old man leans forward. "But hear the one thing I have learned in all these years. I endured because I bound myself to things outside my own self. A sect to serve. Work to set my hands to. People I chose to care for. They lived their brief lives and passed, and I chose others after them, and others again. That, and that alone, is what has ever kept me whole. A purpose."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You're not facing it alone, Fei Na Li. You've got me."`,
            children: [
              {
                kind: 'speech',
                character: feiNaLiName,
                text: `She steadies, and turns toward you. "You. Yes." The threads on her wrist close back into skin. "You've pulled me back twice now. I'm starting to think you mean to keep doing it."`,
              },
            ],
          },
          {
            text: `"You heard him. Make yourself a life out here. People, work, a place to come back to. I'm glad to be part of it."`,
            children: [
              {
                kind: 'speech',
                character: feiNaLiName,
                pose: 'smiling',
                text: `She breathes out slow, and steadies. "A life of my own. More than one thing holding me up." She nods, slow. "I can do that. Making things that hold together is the one thing I've always known how to do."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: firstElder.name,
        pose: 'serious',
        text: `The First Elder inclines his head. "Then you have your people, and a better beginning than I was given. Go and live, child, for as long as it holds. It is all any of us do." He opens his book once more. "Return to me when you slip, and I will sit with you. It is a small thing to offer, and time is the one thing I have in plenty."`,
      },
      {
        kind: 'text',
        text: 'You leave the First Elder to his quiet and start the long walk down. Partway down the mountain Fei Na Li stops on the path and takes a needle from her belt, turning it over in her hand, the skin there smooth and whole again.',
      },
      {
        kind: 'setCharacter',
        character: feiNaLiName,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'thoughtful',
        text: `"She put a little of her own life into me, and it held. I know now it was never just her that kept me together. It was the people I'd have around me after." She presses the needle into your palm, folds your fingers over it, then takes it back. "I can do a smaller version of what she did. Work a little of that life into a thing so it holds more. I've never offered it to anyone. I'm offering it to you."`,
      },
      {
        kind: 'progressRelationship',
        character: feiNaLiName,
      },
      {
        kind: 'flag',
        flag: feiNaLiCloseFriendsFlag,
        value: '1',
        global: true,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        text: `"Bring me your worn gear and your Heart Fibers when you have them, and I'll work the life into them. Best of her craft I can still manage." She tucks the needle away. "And keep me close, {forename}. You're part of what holds me together now. I did tell you."`,
      },
    ],
  },
};
