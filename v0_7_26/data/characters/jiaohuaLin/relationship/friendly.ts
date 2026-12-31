import { CharacterRelationshipDefinition } from '../../../../types';
import { createQuestionAnswerList } from '../../../../util/createQuestionAnswerList';
import {
  shenHendaCityName,
  linCompoundStudyName,
  linReceptionHallName,
  linGardenTerraceName,
} from '../../../locations/locationNames';
import { genericLinElder } from '../../genericLinElder';
import { jiaohuaLinName, jiaohuaLinFriendsUnlocked } from '../jiaohuaLinFlags';

export const friendly: CharacterRelationshipDefinition = {
  requiredApproval: 12,
  relationshipCategory: 'Friendly',
  name: 'Friends',
  tooltip: 'Considers you to be a reliable friend and ally.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Oh, you want to travel with me? Perfect timing! Come, come, we have so much to do."`,
      },
    ],
    duration: 3,
    buff: {
      canStack: false,
      stats: {
        bloodBoost: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
        blossomBoost: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
        celestialBoost: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
        cloudBoost: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
        fistBoost: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
        weaponBoost: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.14,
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
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        text: `"Much as I would love to keep going, I have responsibilities calling me back." She squeezes your arm once. "Until next time, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: "The Princess's Favour",
    tooltip: 'Jiaohua Lin has asked you to accompany her to a House Lin function.',
    locationOverride: shenHendaCityName,
    event: [
      {
        kind: 'location',
        location: linCompoundStudyName,
      },
      {
        kind: 'text',
        text: `The Lin family's private study sits at the back of their Shen Henda compound, past two gated courtyards and a covered walkway where servants bow as you pass. Lacquered shelves line the walls, holding jade scroll cases and bound formation manuscripts, and latticed windows open onto a garden terrace where the evening light turns the polished stone floor amber. A cold pot of tea and a half-eaten plate of rice cakes share the corner of a desk wide enough to seat six.`,
      },
      {
        kind: 'text',
        text: `Jiaohua is sitting at the far end of the desk with one leg tucked beneath her, chin propped on her hand, an unrolled scroll ignored in front of her while she stares past the window. She turns when you step through the doorway, and her posture straightens.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Ah, {forename}. Good, you got my message. I have a favour to ask."`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `"My family is holding a reception tonight. Research patrons, house elders, the usual crowd. I would rather not attend alone, and you would make far better company than any of my helpers."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I would be honoured."`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smug',
                text: `Her mouth curves. "Good answer."`,
              },
            ],
          },
          {
            text: `"What exactly would I be walking into?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `"A room full of people who want something from my family, and my family wanting something from them. You stand beside me, you smile when spoken to, and you let me handle the rest." She tilts her head. "You have survived worse."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `A servant brings a folded robe to the study within the hour, deep blue silk with silver trim at the collar and cuffs. You change in a side room while Jiaohua disappears to prepare. When she reappears in the corridor, her hair is pinned up with jade combs and her own robe is cut closer, the Lin crest embroidered in gold thread across her left shoulder.`,
      },
      { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
      {
        kind: 'text',
        text: `She links her arm through yours and leads you through the compound toward the reception hall. Servants flatten themselves against the corridor walls as you pass, and the sound of voices and clinking porcelain grows louder with each courtyard you cross.`,
      },
      {
        kind: 'location',
        location: linReceptionHallName,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm >= 5',
            children: [
              { kind: 'pose', character: jiaohuaLinName, pose: 'serious' },
              {
                kind: 'text',
                text: `The reception hall is draped in Lin blue and gold, formation-lanterns casting steady light across polished stone floors. Dozens of cultivators mill about in clusters. The first cluster falls quiet when Jiaohua enters, and the second falls quiet when they see you beside her. Heads turn. Jiaohua's hand tightens on your arm, and you can feel the shift in the room as word spreads from group to group.`,
              },
              {
                kind: 'setMultiCharacter',
                left: [jiaohuaLinName],
                right: [genericLinElder.name],
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `Jiaohua stops before a white-haired man in layered robes, a tall ceremonial hat adding a full head to his height. "Elder Hao. You know {forename}, I trust."`,
              },
              {
                kind: 'speech',
                character: genericLinElder.name,
                text: `The elder's gaze settles on you first, not Jiaohua. "By reputation." He inclines his head a fraction deeper than protocol requires. "The Nine Mountain Sect's most promising cultivator, if the reports from the tomb are accurate. The princess failed to mention the calibre of her research partner."`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'stern',
                text: `"Oh, I mentioned what was relevant." Her smile stays fixed, but her grip on your arm tightens a fraction.`,
              },
              {
                kind: 'clearCharacter',
              },
              {
                kind: 'text',
                text: `The elder moves on. Over the next hour, Jiaohua steers you through clusters of elders and patrons. She frames the introductions, controls the conversation, and keeps her hand on your arm. Every elder already knows your name. Half of them address you before they address her. Two ask about your cultivation directly, ignoring Jiaohua until she redirects. By the time the last group drifts away, the nods and handshakes have been split evenly between you, and some of the deeper bows were aimed at you alone.`,
              },
            ],
          },
          {
            condition: '1',
            children: [
              { kind: 'pose', character: jiaohuaLinName, pose: 'serious' },
              {
                kind: 'text',
                text: `The reception hall is draped in Lin blue and gold, formation-lanterns casting steady light across polished stone floors. Dozens of cultivators mill about in clusters, and each cluster falls quiet as Jiaohua enters with you at her side. Her hand rests on your arm, light but deliberate, steering you through the room as she greets one elder after another.`,
              },
              {
                kind: 'setMultiCharacter',
                left: [jiaohuaLinName],
                right: [genericLinElder.name],
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `Jiaohua stops before a white-haired man in layered robes, a tall ceremonial hat adding a full head to his height. "Elder Hao, this is {forename}. They have been instrumental in our progress at the tomb."`,
              },
              {
                kind: 'speech',
                character: genericLinElder.name,
                pose: 'stern',
                text: `He looks you over, hands clasped behind his back, before turning to Jiaohua. "Your work at the tomb has impressed the council, Princess. The findings from the sealed chambers alone have exceeded every estimate we were given."`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"The credit belongs to our combined efforts." She dips her head with a gracious smile, her grip steady on your arm.`,
              },
              {
                kind: 'clearCharacter',
              },
              {
                kind: 'text',
                text: `The elder moves on. Over the next hour, Jiaohua steers you through three more clusters of elders. Each time she introduces you with a specific compliment, accepts the resulting praise for the research, and keeps her hand on your arm. Each time an elder praises the recent findings, Jiaohua thanks them and names the next discovery she expects. Your name does not come up. By the time the last group drifts away, every nod and handshake has been directed at Jiaohua. The glances that land on you carry the polite blankness reserved for someone else's assistant.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'location',
        location: linGardenTerraceName,
      },
      {
        kind: 'text',
        text: `Afterward, she leads you to a balcony overlooking Shen Henda's lower districts, formation-light from a hundred rooftops casting the streets in pale blue. The doors close behind you, cutting the reception noise to a murmur.`,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm >= 5',
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'worried',
                text: `She releases your arm and leans against the railing with a huff. "Well! That did not go the way I planned." She pulls a jade comb free and turns it between her fingers. "I brought you here because my family funds whoever produces results. Walking in with you on my arm was supposed to remind them who found you first."`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `"Instead half of them spent the evening trying to figure out how to poach you."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"You sound annoyed."`,
                    children: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'smug',
                        text: `She taps the comb against the railing. "I had every introduction planned, and you ruined all of them just by being in the room." Her mouth curves. "I have not decided yet whether I mind."`,
                      },
                    ],
                  },
                  {
                    text: `"Elder Hao bowed deeper to me than to you."`,
                    children: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'serious',
                        text: `"Yes. He did." She taps the comb against the railing. "I have brought guests to these functions before. None of them have made an elder forget I was standing right there."`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'stern',
                text: `She tucks the comb back into her hair and straightens, squaring her shoulders toward you. "Next time I will plan for the fact that half the room already knows your name. The other half will by morning." She steps closer, voice dropping. "You owe me a reception where I get to be the interesting one, {forename}."`,
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `She releases your arm and leans against the railing. "You noticed how I presented things in there. Good! That saves me a very tedious explanation."`,
              },
              ...createQuestionAnswerList(
                'questions',
                [
                  {
                    question: `"You took credit for my work."`,
                    answer: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'serious',
                        text: `"I presented our work to the council, and I ensured they will not interfere with it. If they believed a sect disciple was producing those findings independently, they would assign a house team to replace you within the week. I was not about to let that happen."`,
                      },
                    ],
                  },
                  {
                    question: `"Why bring me here at all?"`,
                    answer: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'angry',
                        text: `"Because I wanted to! And because you needed to see how this works. My family gives me resources when I produce results, and I produce results because of you."`,
                      },
                    ],
                  },
                ],
                {
                  question: `"So what do I get out of this?"`,
                  answer: [
                    {
                      kind: 'speech',
                      character: jiaohuaLinName,
                      pose: 'serious',
                      text: `"You get keys to the deepest parts of the inheritance. You get my protection from anyone who would question a sect disciple poking around in a noble house's tomb. And you get my company." She tilts her head. "I consider that generous."`,
                    },
                  ],
                },
                true,
              ),
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smug',
                text: `She straightens from the railing and faces you, eyes bright. "Three separate elders asked me about you after the introductions. Three! For a sect disciple at a House Lin reception, that is remarkable. My usual companions just stand there looking nervous."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'progressRelationship',
        character: jiaohuaLinName,
      },
      {
        kind: 'flag',
        flag: jiaohuaLinFriendsUnlocked,
        value: '1',
        global: true,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"I should get back before the elders start speculating about why I dragged you out to a balcony." She smooths the front of her robe and glances at you over her shoulder. "Goodnight, {forename}."`,
      },
    ],
  },
};
