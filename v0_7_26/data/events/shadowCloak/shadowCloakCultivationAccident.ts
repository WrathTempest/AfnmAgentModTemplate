import { GameEvent, TriggeredEvent } from '../../../types';
import { genericFemaleCultivator } from '../../characters/genericFemaleCultivator';
import { shenHendaGuard } from '../../characters/shenHendaGuard';
import { healingPillMap, healingPillPlusMap } from '../../items/pills/combatPills/healingPill';
import { shenHendaCityName, shenHendaCityStreetName } from '../../locations/locationNames';

const accidentResponse = 'accidentResponse';

const cultivationAccidentEvent: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `Screams pierce the morning air. Ahead, a small courtyard house pulses with unstable qi, its walls bulging outward as waves of destructive energy spiral out of control. Through the window, you see a young man writhing on the floor, torn manual pages scattered around him.`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'shouting',
      text: `"My son! Please, someone help him! The technique, he said, would help him advance quickly!"`,
    },
    {
      kind: 'text',
      text: `The boy's meridians glow visibly through his skin, threatening to rupture. A noble house guard captain arrives on the scene, his face grim but professional.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'bowing',
              text: `The captain clears the doorway and draws both guards out with him. Another pulse drives dust from the lintel. He bows low. "Senior {forename}. We will keep the street clear."`,
            },
          ],
        },
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'shouting',
              text: `The captain spots you in the crowd and his posture shifts. "Senior, if you can do anything here, I will not stop you. He has minutes."`,
            },
          ],
        },
        {
          condition: 'realm >= qiCondensation',
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'shouting',
              text: `"Stand back!" The captain starts, then catches the measure of your cultivation and stops. "Actually, if you have the skill to handle an unstable core, get in there."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'shouting',
              text: `"This is why we regulate cultivation techniques. Stand back. If his core explodes, it could take out half the street."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'text',
              text: `You kneel beside the young man and close two fingers around his wrist. Each hammering pulse forces qi into a route that ends against sealed flesh. You draw the trapped current into your palm, turn it, and send it back through the missing return path. The light beneath his skin follows your touch. The swollen channels soften under your fingers, and the courtyard walls settle with a long wooden creak.`,
            },
            {
              kind: 'text',
              text: `The young man coughs and pushes himself upright. He cycles a thread of qi through his body. It completes the circuit and gathers beneath his navel, steady enough to stir the loose pages around his knees.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'worried',
              text: `His mother presses both hands over his glowing meridians. The light fades beneath her fingers. "They were splitting open. I saw them splitting." She looks up at you, then pulls him against her chest.`,
            },
            {
              kind: 'text',
              text: `You fit the torn sheets together on the floor. Every circulation diagram stops at the same junction, leaving the gathered qi no route back to the dantian. The young man finds the break on the page and presses his thumb into the empty space. A cultivator in the doorway unfolds his own copy. Its diagram bears the same gap.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'examining',
              text: `The captain crouches beside the two copies. His finger stops at the same empty space on each page. "Three cases this month. The qi broke loose at this junction every time."`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'examining',
              text: `The mother takes one page from the floor and holds it toward the doorway. "Who else bought this version? Bring it here." More manuals open among the crowd, each ending under her fingertip.`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '3',
            },
            {
              kind: 'flag',
              flag: accidentResponse,
              value: `${accidentResponse} + 1`,
              global: true,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'text',
              text: `The crowd parts as you approach. You crouch beside the boy and press one palm to his back, pushing qi into his meridians until you find the storm of wild energy. A few steady pulses bleed it off. The glow fades from his skin. His breathing steadies.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'worried',
              text: `The captain's hand drops to his side. "Thank you, senior."`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '2',
            },
            {
              kind: 'flag',
              flag: accidentResponse,
              value: `${accidentResponse} + 1`,
              global: true,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Attempt to stabilize him',
                  condition: {
                    kind: 'socialStatistic',
                    stat: 'craftskill',
                    amount: 150,
                  },
                  children: [
                    {
                      kind: 'text',
                      text: `You rush forward, channelling your qi in a careful pattern to help contain and slowly dissipate the unstable energy. To the skilled, the body is just another form of cauldron, after all.`,
                    },
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= qiCondensation',
                          children: [
                            {
                              kind: 'speech',
                              character: shenHendaGuard.name,
                              pose: 'stern',
                              text: `The captain plants himself in the doorway behind you, arms wide against the crowd pushing in. "Nobody past this door. Give them room."`,
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: shenHendaGuard.name,
                              pose: 'startled',
                              text: `"Hey, back off!" He starts, before pausing as he sees your obvious skill. "Actually, go on, you clearly understand the principles at play here, and you might yet save this little fool's life."`,
                            },
                          ],
                        },
                      ],
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: '2',
                    },
                    {
                      kind: 'flag',
                      flag: accidentResponse,
                      value: `${accidentResponse} + 1`,
                      global: true,
                    },
                  ],
                },
                {
                  text: 'Help evacuate the area',
                  children: [
                    {
                      kind: 'text',
                      text: `You quickly help the guards clear nearby buildings, getting civilians to safety before the situation can worsen.`,
                    },
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'smiling',
                      text: `"Good thinking. Too many innocent lives are put at risk by these unauthorized techniques. Here, such a service should be rewarded."`,
                    },
                    {
                      kind: 'money',
                      amount: '5000',
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: '1',
                    },
                  ],
                },
                {
                  text: 'Search for evidence',
                  children: [
                    {
                      kind: 'text',
                      text: `While others handle the crisis, you examine the scattered papers. The technique is one designed to condense qi droplets, but it's clearly been modified, perhaps deliberately sabotaged. In the margins you find a small, stylized symbol: a broken chain.`,
                    },
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'shadowCloakShopRaidWitnessed == 1',
                          children: [
                            {
                              kind: 'text',
                              text: `You have seen that mark before. On the door of a cultivator manual shop in the market district, painted in fresh strokes, still tacky at the edges when the guards arrived. The group that painted it left a manifesto about knowledge belonging to all cultivators. One of their manuals has just put a child on the floor with ruptured meridians.`,
                            },
                          ],
                        },
                      ],
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: 'Share findings with guards',
                          children: [
                            {
                              kind: 'speech',
                              character: shenHendaGuard.name,
                              pose: 'stern',
                              text: `"Shadow Cloak work, no doubt about it. But sabotaged techniques? They're getting desperate then. Targeting children with corrupted manuals... Thank you for this information."`,
                            },
                            {
                              kind: 'reputation',
                              name: shenHendaCityName,
                              amount: '1',
                            },
                          ],
                        },
                        {
                          text: 'Keep the discovery private',
                          children: [
                            {
                              kind: 'text',
                              text: `You fold the page and tuck it into your sleeve, stepping back from the scattered papers.`,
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
              kind: 'text',
              text: 'It takes time, but eventually the young man stabilizes. The guard captain exhales, jaw still set.',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'weary',
      text: `"He's through the worst, but his cultivation is crippled. He'll need months of careful treatment just to use qi again." The guard captain's voice is heavy with resignation. "This is the third case this month."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Offer healing resources',
          condition: {
            kind: 'item',
            item: healingPillMap.qiCondensation,
            alternates: [
              healingPillMap.coreFormation,
              healingPillPlusMap.qiCondensation,
              healingPillPlusMap.coreFormation,
            ],
            amount: 3,
          },
          children: [
            {
              kind: 'text',
              text: `You provide some healing pills to help with the boy's recovery.`,
            },
            {
              kind: 'removeItem',
              item: healingPillMap.qiCondensation,
              alternates: [
                healingPillMap.coreFormation,
                healingPillPlusMap.qiCondensation,
                healingPillPlusMap.coreFormation,
              ],
              amount: '3',
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '1',
            },
          ],
        },
        {
          text: 'Question the guard captain',
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'stern',
              text: `"Why regulate techniques? This is why. Cultivation is dangerous: one mistake can cripple or kill. The houses' methods may seem harsh, but they prevent disasters like this."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${accidentResponse} >= 3`,
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `"You've helped with several of these incidents now. If you're interested in preventing more, the houses are always looking for skilled cultivators to help maintain order. Think about it."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `As cleanup begins, you notice hushed whispers spreading through the crowd. Several people are quietly discarding papers, presumably unauthorized techniques they'd been holding onto. The guard captain stands with his arms folded, watching each paper hit the ground.`,
    },
  ],
};

export const shadowCloakCultivationAccidentEventTrigger: TriggeredEvent = {
  event: cultivationAccidentEvent,
  name: 'shadowCloakCultivationAccidentEventTrigger',
  trigger: `1`,
  triggerChance: 0.01,
  resetMonths: { min: 24, max: 36 },
  screens: ['location'],
  locations: [shenHendaCityName],
  usesCooldown: true,
};
