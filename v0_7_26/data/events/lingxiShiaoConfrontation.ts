import { EventStep, GameEvent, TriggeredEvent } from '../../types/event';
import { getRelPathFlag } from '../../util/getRelPathFlag';
import { lingxiGianName } from '../characters/lingxiGian/lingxiGianFlags';
import { shiaoGianName } from '../characters/shiaoGian/shiaoGianFlags';
import { shenHendaCityName, shenHendaCityStreetName } from '../locations/locationNames';
import { getPartyUpFlag } from '../../util/getPartyUpFlag';

const lingxiBreakupEventSeen = 'lingxiBreakupEventSeen';
const loversPath = `${getRelPathFlag(lingxiGianName, 'lovers')} == 1`;

const endFlag: EventStep = {
  kind: 'flag',
  flag: lingxiBreakupEventSeen,
  value: '1',
  global: true,
};

const lingxiShiaoConfrontationEvent: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `You round a corner in the market district and spot Shiao Gian before he spots you. He has a young vendor backed against his own stall, one finger jabbing at the boy's chest.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [lingxiGianName],
      right: [shiaoGianName],
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'angry',
      text: `"This is the third time you've shorted me, you little— do you have any idea who my family is? Do you?"`,
    },
    { kind: 'pose', character: shiaoGianName, pose: 'startled' },
    {
      kind: 'text',
      text: `Shiao's head snaps around at your footstep. His lip curls, then his gaze catches on something past your shoulder and he straightens up fast, smoothing down his robes with both hands.`,
    },
    {
      kind: 'text',
      text: `Lingxi is a few paces behind you with a satchel of reagent bundles under one arm, and she stops short when she sees her brother. The vendor takes his chance and ducks behind his stall.`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `"Shiao."`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'worried',
      text: `"D-dear sister." His eyes dart between the two of you. "I see you're still... I see the two of you are still..." He swallows. "Father has been asking about you. He's not happy, Lingxi. You know how he gets."`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `"Father can write me a letter." Lingxi sets her satchel on the nearest stall. "Is that all?"`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'worried',
      text: `"N-no, that is not all!" Shiao's voice pitches upward. "You need to stop this. Walking around with— with—" He jabs a finger at you. "It's a disgrace! The whole city is talking! You are making House Gian a joke, and I am the one who has to hear about it!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"A disgrace? Your own sister chose me, Shiao. What does that say about your house?"`,
          children: [],
        },
        {
          text: `"Nobody here is interested in your opinion, Shiao."`,
          children: [
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"Y-you— this is a family matter! You have no right to—"`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"Shiao." Lingxi steps level with you. "Go home."`,
            },
            {
              kind: 'text',
              text: `Shiao's gaze snaps from Lingxi to you and back, his mouth working around words that won't come, before he turns and stalks away with his shoulders hunched up around his ears.`,
            },
            {
              kind: 'clearCharacter',
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `Lingxi picks up her satchel. "He will run straight to father. Let him explain why he was shaking down a vendor in the middle of the market."`,
            },
            endFlag,
            { kind: 'exit' },
          ],
        },
        {
          text: 'Let Lingxi handle this.',
          children: [
            {
              kind: 'text',
              text: `You step back, and Lingxi glances at you before turning on Shiao. The temperature around the stall plunges, frost crackling along the nearest vegetable crate.`,
            },
            {
              kind: 'setMultiCharacter',
              left: [lingxiGianName],
              right: [shiaoGianName],
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"You are causing a scene, brother. In the middle of the market. Over a vendor."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'worried',
              text: `"I— that's not— Lingxi, you're twisting my words—"`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"Leave. Before you humiliate us both even further."`,
            },
            {
              kind: 'text',
              text: `Shiao goes white. He backs into a cart, stumbles, and half-runs down the nearest side street.`,
            },
            {
              kind: 'clearCharacter',
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'weary',
              text: `Lingxi flicks a splinter of frost from her sleeve and picks up her satchel. "Thank you for letting me handle that."`,
            },
            {
              kind: 'approval',
              character: lingxiGianName,
              amount: '1',
            },
            endFlag,
            { kind: 'exit' },
          ],
        },
      ],
    },

    // ── Taunt path: Stage 1 ──
    // Player taunted Shiao. Shiao sputters. Lingxi tries to pull the player away.
    {
      kind: 'text',
      text: `Shiao's face goes red from the collar up, his mouth opening and closing twice before he finds words.`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'angry',
      text: `"You— how dare— father will hear about this!"`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `Lingxi's hand closes around your wrist. "Leave it. He is not worth the trouble."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Walk away with Lingxi.',
          children: [
            {
              kind: 'text',
              text: `You let Lingxi steer you past the stall. Shiao shouts something at your backs that gets swallowed by the crowd noise.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'worried',
              text: `Lingxi lets go of your wrist once you round the corner. "He will go straight to father. Let him explain why he was shaking down a vendor in the market."`,
            },
            {
              kind: 'approval',
              character: lingxiGianName,
              amount: '-1',
            },
            endFlag,
            { kind: 'exit' },
          ],
        },
        {
          text: `"You used to shove me around every chance you got. How does it feel now that you can't?"`,
          children: [],
        },
      ],
    },

    // ── Taunt path: Stage 2 ──
    // Player pulled free and kept taunting. Shiao lashes out. Player grabs Lingxi.
    {
      kind: 'text',
      text: `You pull free of Lingxi's tightening grip.`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'angry',
      text: `"You think you can talk to me like that? You're nothing! You're dirt! The only reason anyone even looks at you is because of her!" He jabs a finger at Lingxi.`,
    },
    {
      kind: 'text',
      text: `You step forward and pull Lingxi against your side by the waist, and Shiao's eyes go wide.`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'angry',
      text: `Lingxi goes rigid against you. "Stop. Let go of me."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Let go.',
          children: [
            {
              kind: 'text',
              text: `You drop your arm and Lingxi steps away, snatching her satchel off the stall.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"We are leaving. Now." She does not look at you or at Shiao.`,
            },
            {
              kind: 'text',
              text: `Shiao watches from behind, mouth hanging open, as Lingxi walks three paces ahead of you the whole way.`,
            },
            {
              kind: 'approval',
              character: lingxiGianName,
              amount: '-3',
            },
            endFlag,
            { kind: 'exit' },
          ],
        },
        {
          text: `Ignore Lingxi. "You're right, Shiao. She is the reason. Best thing your family ever gave me."`,
          children: [],
        },
      ],
    },

    // ── Taunt path: Stage 3 (final) ──
    // Player used Lingxi as a trophy. Shiao breaks. Lingxi confronts the player.
    {
      kind: 'text',
      text: `Lingxi wrenches your arm off her waist and shoves you back a step.`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'angry',
      text: `"You don't deserve her! You're nothing! She's only with you because— because—" His voice cracks. He turns and runs.`,
    },
    {
      kind: 'setCharacter',
      character: lingxiGianName,
    },
    {
      kind: 'text',
      text: `The vendor two stalls down pulls his awning shut, and the one beside you drops his eyes to his counter. Between them, Lingxi stands with her fists tight at her sides, breathing through her nose.`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `"I told you to stop." Her voice is level and quiet. "I told you to let go."`,
    },
    // ── Round 1: She gives you a chance to explain. ──
    {
      kind: 'choice',
      choices: [
        {
          text: `"He was the one causing trouble, Lingxi."`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'angry',
              text: `"I am not talking about Shiao."`,
            },
          ],
        },
        {
          text: `"I know. I went too far."`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'angry',
              text: `"'Too far.'" Her jaw tightens. "Is that what you call it."`,
            },
          ],
        },
      ],
    },

    // ── Round 2: She tells you what you actually did. ──
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `"'Best thing my family ever gave me.'" Lingxi closes the distance between you. "You said that to Shiao while you were holding me by the waist, and you did not look at me once."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I was trying to shut him up, Lingxi. That's all."`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'angry',
              text: `"By holding me up like a trophy. By telling my brother I was the best thing his family ever gave you. While I stood there."`,
            },
          ],
        },
        {
          text: `"I didn't mean it like that."`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"Then how did you mean it?" She waits, and you have nothing. "That is what I thought."`,
            },
          ],
        },
      ],
    },

    // ── Round 3: She stops being angry and starts being hurt. ──
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'sad',
      text: `Her voice drops. "I could have been anyone. A sack of grain. Anything you could hold up to make him feel small."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"That's not fair."`,
          children: [
            {
              kind: 'text',
              text: `Her mouth presses shut and her eyes go flat.`,
            },
          ],
        },
        {
          text: `"Lingxi, please-"`,
          children: [
            {
              kind: 'text',
              text: `Her chin lifts and her gaze levels on you, steady and still.`,
            },
          ],
        },
      ],
    },

    // ── The break. ──
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `"I told you once that I will not be anyone's weapon. Not Shiao's. Not my father's." Her voice thins to almost nothing. "And not yours."`,
    },
    {
      kind: 'text',
      text: `She walks to the stall and picks up her satchel. The strap catches on a hook and she wrenches it free, her hands shaking.`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'sad',
      text: `Lingxi turns back to you. Her eyes are bright and her jaw is set and she looks at you like she is memorizing something she is about to throw away. "Do not follow me. Do not come to my workbench. Do not send word through the vendors." Her voice cracks on the last word. "We are done."`,
    },
    {
      kind: 'breakParty',
    },
    {
      kind: 'selectRelationshipPath',
      character: lingxiGianName,
      path: 'breakup',
    },
    endFlag,
    {
      kind: 'text',
      text: `She turns into the crowd and you stand there watching until the press of strangers swallows her.`,
    },
  ],
};

export const lingxiShiaoConfrontationTrigger: TriggeredEvent = {
  event: lingxiShiaoConfrontationEvent,
  name: 'lingxiShiaoConfrontation',
  trigger: `${loversPath} && ${lingxiBreakupEventSeen} == 0 && ${getPartyUpFlag(lingxiGianName)} == 1`,
  screens: ['location'],
  locations: [shenHendaCityName],
  triggerChance: 0.3,
  usesCooldown: true,
};
