import { CharacterRelationshipDefinition } from '../../../../types';
import { createQuestionAnswerList } from '../../../../util/createQuestionAnswerList';
import { shenHendaCityName, linCompoundStudyName } from '../../../locations/locationNames';
import { jiaohuaLinName, jiaohuaLinRivalOffer } from '../jiaohuaLinFlags';
import { rivalOfferEncounter } from '../encounters/rivalOfferEncounter';

export const closeFriends: CharacterRelationshipDefinition = {
  requiredApproval: 16,
  relationshipCategory: 'Friendly',
  name: 'Close Friends',
  tooltip: 'You have proven your loyalty. Jiaohua Lin considers you irreplaceable.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Shall we? Everything goes faster with you beside me, {forename}."`,
      },
    ],
    duration: 4,
    buff: {
      canStack: false,
      stats: {
        bloodBoost: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
        blossomBoost: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
        celestialBoost: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
        cloudBoost: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
        fistBoost: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
        weaponBoost: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.175,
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
        stabilityCostReduction: { value: 5, scalesWithCharisma: true, stat: undefined },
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
        pose: 'smiling',
        text: `"I need to get back before Hao sends someone looking." She squeezes your arm. "Same time tomorrow, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Valuable',
    tooltip:
      'Jiaohua Lin has asked to speak with you privately at her residence in Shen Henda City.',
    locationOverride: shenHendaCityName,
    requirement: {
      condition: `${jiaohuaLinRivalOffer} > 0`,
      tooltip: 'Spend time with Jiaohua Lin in Shen Henda City.',
      encounters: [rivalOfferEncounter],
      encounterLocations: [shenHendaCityName],
      encounterCooldown: 1,
      progress: {
        current: (flags) => flags[jiaohuaLinRivalOffer] ?? 0,
        target: 1,
      },
    },
    event: [
      {
        kind: 'location',
        location: linCompoundStudyName,
      },
      {
        kind: 'text',
        text: `A servant leads you through the compound to the study and leaves you at a low table set with tea. The porcelain is old, the glaze cracked with age, each cup worth more than most cultivators earn in a season. The room is quiet, the door shut behind you.`,
      },
      {
        kind: 'text',
        text: `Jiaohua arrives through a side door, her golden hair loose around her shoulders instead of its usual arrangement. She sits across from you and pours tea for both of you without asking.`,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${jiaohuaLinRivalOffer} == 1`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'stern',
                text: `"I know about the Jinshu offer. And I know you turned it down." She sets the teapot down and wraps both hands around her cup. "I have been thinking about that since I heard."`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'serious',
                text: `"Most people in your position would have taken it. Better pay, fewer obligations, a house name behind you. The practical choice." She turns her cup between her palms. "You chose me instead. I want to know why."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"I don't trust House Jinshu."`,
                    children: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'smug',
                        text: `"Wise." Her fingers tap the rim of her cup. "They would have wrung you dry and tossed the husk. You are not the first of my helpers they have come sniffing around."`,
                      },
                    ],
                  },
                  {
                    text: `"The research matters more than the money."`,
                    children: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'smiling',
                        text: `"Then we want the same thing." She sets her cup down. "That is rarer than you might think."`,
                      },
                    ],
                  },
                  {
                    text: `"Do I need a reason?"`,
                    children: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'stern',
                        text: `She wraps both hands tighter around the cup. "No. You don't."`,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            condition: `${jiaohuaLinRivalOffer} == 2`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'stern',
                text: `"I know about the Jinshu offer." She sets the teapot down. "And I know you accepted it."`,
              },
              {
                kind: 'text',
                text: `Her hands lie flat on the table, palms down, her tea untouched beside them.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'angry',
                text: `"I am furious with myself, {forename}, not with you. I should have made your position clearer from the beginning." She laughs, short and rueful. "I let you think you were one of many. You are not."`,
              },
              ...createQuestionAnswerList(
                'questions',
                [
                  {
                    question: `"You could have just paid me better."`,
                    answer: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'serious',
                        text: `"I could have. And that is exactly why I did not. Paying you better would have made you an employee." She sets her cup down. "I want a partner."`,
                      },
                    ],
                  },
                  {
                    question: `"I took their money, not their offer."`,
                    answer: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'smiling',
                        text: `She tilts her head, studying you. "That is either very shrewd or very reckless." A smile tugs at the corner of her mouth. "Lucky for you, I like both."`,
                      },
                    ],
                  },
                ],
                {
                  question: `"Tell me what it takes to keep you."`,
                  answer: [
                    {
                      kind: 'speech',
                      character: jiaohuaLinName,
                      pose: 'worried',
                      text: `"I want you to stay. Not because of the money, not because someone offers you less. Because you want to be here." She wraps both hands around her cup. "I want a partner. Not a contractor."`,
                    },
                  ],
                },
                true,
              ),
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'offering',
                text: `She sets both hands flat on the table. "Here is what I am proposing. Full access to every finding in the tomb. Not summaries, not the parts I decide you are allowed to see. The original research, shared between us as equals."`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'serious',
                text: `"House Jinshu would have paid you and kept everything you produced. I am offering you the work itself." She holds your gaze across the table. "But I need you to tell me this is where you want to be."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"I am done with House Jinshu."`,
                    children: [
                      {
                        kind: 'text',
                        text: `Her fingers curl against the wood. She watches your face for several seconds, reading it.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'stern',
                        text: `"Then prove it. The next inheritance shard you pull from those realms comes to me first. Before House Jinshu, before anyone else sees it." She holds her hand out across the table, palm up. "Agreed?"`,
                      },
                      {
                        kind: 'choice',
                        choices: [
                          {
                            text: `Take her hand.`,
                            children: [
                              {
                                kind: 'text',
                                text: `You clasp her hand. Her grip is firm and her palm is dry and cool against yours. She holds on until the warmth settles between your fingers, then lets go.`,
                              },
                              {
                                kind: 'speech',
                                character: jiaohuaLinName,
                                pose: 'smug',
                                text: `"I will hold you to that, {forename}."`,
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                  {
                    text: `"The Jinshu deal was about money, not loyalty."`,
                    children: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'thoughtful',
                        text: `"Oh, {forename}. Money and loyalty are the same currency in this city." She pulls her hands back from the table. "But I will take you at your word. Once." She holds her hand out, palm up. "Show me you mean it. The next inheritance shard you pull from those realms comes to me first."`,
                      },
                      {
                        kind: 'choice',
                        choices: [
                          {
                            text: `Take her hand.`,
                            children: [
                              {
                                kind: 'text',
                                text: `You clasp her hand. Her grip is tight, her knuckles white, and she holds on longer than a handshake requires before letting go.`,
                              },
                              {
                                kind: 'speech',
                                character: jiaohuaLinName,
                                pose: 'smiling',
                                text: `Her grip eases. "Good. Then we understand each other, {forename}."`,
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                ],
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
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `She stands, collecting the teacups with practised hands. "I should attend to the council before they send someone to fetch me." She pauses at the door and looks back. "Finish your tea before you go. It is a Lin private blend, and I do not share it with just anyone."`,
      },
    ],
  },
};
