import { CharacterRelationshipDefinition } from '../../../../types';
import { shenTianCourtName } from '../../../locations/locationNames';
import { lingxiGianName } from '../lingxiGianFlags';

export const lingxiGianSwornSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 20,
  name: 'Sworn Sibling',
  tooltip:
    'You share a deep bond that transcends mere friendship, united by your shared understanding of the burdens of power and responsibility.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smug',
        text: `"I can be convinced to lend you some aid. I am the best, after all."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Lead on."`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.14,
          scalesWithCharisma: true,
          stat: 'maxtoxicity',
        },
        pillsPerRound: {
          value: 1,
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
        control: { value: 0.09, scalesWithCharisma: true, stat: 'control' },
        pillsPerRound: { value: 1, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'weary',
        text: `"While this excursion has been interesting, I have my own life to attend to."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Until fate pushes together again, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Heart of the Storm',
    tooltip: 'Lingxi has discovered something about the ancient formations.',
    locationOverride: shenTianCourtName,
    event: [
      {
        kind: 'text',
        text: "Lightning splits the sky as you race through the clouds on your flying sword, following Lingxi's lead. The formations have grown more unstable since you last investigated them together, their power now visible even to the untrained eye as it rips through the heavens.",
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'pointing',
        text: `"There!" She points to a distant peak where lightning seems to gather and coalesce. "That's one of the major anchor points of the formation. I think I've found something in the old texts about how to stabilize it, at least temporarily."`,
      },
      {
        kind: 'text',
        text: 'Landing on the peak, you find yourself standing before an ancient stone platform, covered in worn characters that pulse with residual power. Lingxi immediately begins examining them, her fingers tracing their outlines, before pulling a plethora of inscribed tablets out of her spatial ring.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"These formations... they're not failing because they're damaged. They're failing because they were never meant to last forever. They need an infusion of dense qi, the kind only those of the eighth and ninth realms can wield..." Her voice grows quiet as she works, placing the tablets around the outskirts of the ancient platform.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"I found records that both Te Jinshu and Lu Bu Lin renewed the formation themselves, but sadly we don't have a progenitor here to help us now. Our only approach is this." She gestures to the tablets, her expression grim. "Channelling our own meagre qi in will buy us a year more. Really, this should have been the responsibility of my house, a continual task by every member with even a trace of cultivation, but they have forgotten their duties. I will not."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `Lingxi turns to you, her hands clasped tight in front of her. "{forename}, I can't do this alone. I know it's a lot to ask, but you are the strongest person I know. Please, help me fulfil my duty."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I'm by your side, always."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smiling',
        text: `"Thank you." The corner of her mouth lifts. "Then let us begin."`,
      },
      {
        kind: 'text',
        text: 'You join hands and touch the central formation plate together, pushing your qi out in a wave of power that is drunk down greedily by the formation before you.',
      },
      { kind: 'pose', character: lingxiGianName, pose: 'startled' },
      {
        kind: 'text',
        text: 'Then the sky explodes.',
      },

      { kind: 'pose', character: lingxiGianName, pose: 'worried' },
      {
        kind: 'text',
        text: 'Lightning, so thick to be a solid sheet of annihilating power, fills every part of the sky. A moment later comes a wall of sound, so loud that it slams you into the ground like a shockwave. Beside you Lingxi grunts under the strain, her knuckles white as she grips your hand, your shared touch the only thing keeping the both of you standing.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"Hold strong, {forename}. Together, we can..."`,
      },
      {
        kind: 'text',
        text: "Then you feel it - a vast, intricate network of power that stretches across the entire sky. Made with a power, a hand that is so far beyond your own that you feel like a child playing with sticks. The formation has a simple goal, simply to pull the qi from the sky and dump it deep under the earth, yet the scales on which it works are what truly leave you in awe. And it is not just the formation you can sense. Beside you, Lingxi's qi pulses against yours, her grip tightening as the shared current of power surges through you both.",
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'startled',
        text: `"This power-" She gasps, her grip tightening on your hand. "I have never felt anything like it. The scale of it. The formation was built for this."`,
      },
      {
        kind: 'text',
        text: 'Suddenly, the formation pulses with blinding light, and the drain of qi cuts off in an instant. Cracks resound around you as the formation plates shatter, and the pair of you collapse to the ground, gasping for breath.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'weary',
        text: `Lingxi collapses against you, her hand warm where it covers yours. "We did it." Her voice is hoarse. "We actually did it." She pulls back to look at you, and something in her expression shifts. "{forename}."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `"Stay with me. Help me restore what was lost." Her voice drops. "The formations. The true purpose of the noble houses. All of it." Her eyes hold yours. "I cannot do it alone."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Pull her close and kiss her (Become Lovers)',
            children: [
              { kind: 'pose', character: lingxiGianName, pose: 'blushing' },
              {
                kind: 'text',
                text: 'You draw her into your arms and kiss her. Lightning cracks across the sky overhead, and she flinches against you and then presses closer, her fingers curling into the fabric at your back.',
              },
              { kind: 'pose', character: lingxiGianName, pose: 'flushed' },
              {
                kind: 'text',
                text: 'Lingxi pulls back just far enough to look at you, her lips parted. Then she pulls you back in.',
              },
              {
                kind: 'selectRelationshipPath',
                character: lingxiGianName,
                path: 'lovers',
              },
              { kind: 'pose', character: lingxiGianName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'You stay on the peak until dawn. The formation hums steady beneath you, painting the underside of the clouds with slow ripples of light, and Lingxi leans against your shoulder with her fingers laced through yours.',
              },
            ],
          },
          {
            text: 'Embrace her (Stay Friends)',
            children: [
              { kind: 'pose', character: lingxiGianName, pose: 'blushing' },
              {
                kind: 'text',
                text: 'You pull her into an embrace, and her arms close tight around you. She holds on longer than you expect, her breathing steady and deliberate against your shoulder.',
              },
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `"Thank you, for being here by my side." Her voice is steady, but you catch a slight tremor in her hands as she smooths her robes. "The formations will need regular maintenance, and without my family's support that leaves only us. But I know we can do it. Together."`,
              },
              {
                kind: 'selectRelationshipPath',
                character: lingxiGianName,
                path: 'sworn',
              },
              { kind: 'pose', character: lingxiGianName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'Sitting back, you watch the skies together, the formation now stable and glowing with a soft light.',
              },
            ],
          },
        ],
      },
    ],
  },
  platonicProgressionEvent: {
    event: [
      {
        kind: 'text',
        text: "Lightning splits the sky as you race through the clouds on your flying sword, following Lingxi's lead. The formations have grown more unstable since you last investigated them together, their power now visible even to the untrained eye as it rips through the heavens.",
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'pointing',
        text: `"There!" She points to a distant peak where lightning seems to gather and coalesce. "That's one of the major anchor points of the formation. I think I've found something in the old texts about how to stabilize it, at least temporarily."`,
      },
      {
        kind: 'text',
        text: 'Landing on the peak, you find yourself standing before an ancient stone platform, covered in worn characters that pulse with residual power. Lingxi immediately begins examining them, her fingers tracing their outlines, before pulling a plethora of inscribed tablets out of her spatial ring.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"These formations... they're not failing because they're damaged. They're failing because they were never meant to last forever. They need an infusion of dense qi, the kind only those of the eighth and ninth realms can wield..." Her voice grows quiet as she works, placing the tablets around the outskirts of the ancient platform.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"I found records that both Te Jinshu and Lu Bu Lin renewed the formation themselves, but sadly we don't have a progenitor here to help us now. Our only approach is this." She gestures to the tablets, her expression grim. "Channelling our own meagre qi in will buy us a year more. Really, this should have been the responsibility of my house, a continual task by every member with even a trace of cultivation, but they have forgotten their duties. I will not."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `Lingxi turns to you, her hands clasped tight in front of her. "{forename}, I can't do this alone. I know it's a lot to ask, but you are the strongest person I know. Please, help me fulfil my duty."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I'm by your side, always."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smiling',
        text: `"Thank you." The corner of her mouth lifts. "Then let us begin."`,
      },
      {
        kind: 'text',
        text: 'You join hands and touch the central formation plate together, pushing your qi out in a wave of power that is drunk down greedily by the formation before you.',
      },
      { kind: 'pose', character: lingxiGianName, pose: 'startled' },
      {
        kind: 'text',
        text: 'Then the sky explodes.',
      },
      { kind: 'pose', character: lingxiGianName, pose: 'worried' },
      {
        kind: 'text',
        text: 'Lightning, so thick to be a solid sheet of annihilating power, fills every part of the sky. A moment later comes a wall of sound, so loud that it slams you into the ground like a shockwave. Beside you Lingxi grunts under the strain, her knuckles white as she grips your hand, your shared touch the only thing keeping the both of you standing.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"Hold strong, {forename}. Together, we can..."`,
      },
      {
        kind: 'text',
        text: "Then you feel it - a vast, intricate network of power that stretches across the entire sky. Made with a power, a hand that is so far beyond your own that you feel like a child playing with sticks. The formation has a simple goal, simply to pull the qi from the sky and dump it deep under the earth, yet the scales on which it works are what truly leave you in awe. And it is not just the formation you can sense. Beside you, Lingxi's qi pulses against yours, her grip tightening as the shared current of power surges through you both.",
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'startled',
        text: `"This power-" She gasps, her grip tightening on your hand. "I have never felt anything like it. The scale of it. The formation was built for this."`,
      },
      {
        kind: 'text',
        text: 'Suddenly, the formation pulses with blinding light, and the drain of qi cuts off in an instant. Cracks resound around you as the formation plates shatter, and the pair of you collapse to the ground, gasping for breath.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smiling',
        text: `Lingxi lands on the stone beside you, catching her breath. "We did it." Her voice is hoarse. "We actually did it."`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `"Help me restore what was lost." She stares out at the network of peaks stretching into the cloud cover. "The formations. The true purpose of the noble houses. All of it. I cannot do this alone, and there is no one I trust more to stand beside me." She looks at you. "Will you?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I'm by your side."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smiling',
        text: `"Good." The corner of her mouth lifts. "Then we have work ahead of us."`,
      },
      {
        kind: 'selectRelationshipPath',
        character: lingxiGianName,
        path: 'sworn',
      },
      {
        kind: 'text',
        text: 'You sit on the peak until dawn, talking through the scale of what lies ahead. The formation hums steady beneath you, painting the underside of the clouds with slow ripples of light.',
      },
    ],
  },
};
