import { EventStep } from '../../types/event';
import { chenmaiAttendant } from '../characters/chenmaiAttendant';
import {
  auctionCompleteFlag,
  auctionCompletionCount,
  auctionSellingUnlocked,
  stokeInterestUnlocked,
} from '../flags/auctionFlags';
import { chenmaiAuctionName, shenHendaCityName } from '../locations/locationNames';

export const chenmaiAuctionEvent: EventStep[] = [
  {
    kind: 'location',
    location: chenmaiAuctionName,
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: 'yearMonth != 4',
        children: [
          {
            kind: 'text',
            text: 'As you approach the auction house, you find the great doors barred, with a small sign placed at their feet.',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: 'yearMonth < 4',
                children: [
                  {
                    kind: 'text',
                    text: "'Chenmai Auction Closed, until month 4 of this year. We look forward to welcoming you back then.'",
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'text',
                    text: "'Chenmai Auction Closed, until month 4 of next year. We look forward to welcoming you back then.'",
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'With no other options available, you turn and leave.',
          },
          {
            kind: 'exit',
          },
        ],
      },
      {
        condition: `${auctionCompleteFlag} == month`,
        children: [
          {
            kind: 'text',
            text: 'As you approach the auction house, you find the great doors barred, with a small sign placed at their feet.',
          },
          {
            kind: 'text',
            text: "'The auction for this year is concluded, thank you for joining us. Chenmai Auction will reopen next year.'",
          },
          {
            kind: 'text',
            text: 'With no other options available, you turn and leave.',
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: 'realm == coreFormation',
        children: [
          {
            kind: 'text',
            text: 'As you approach the auction house, several attendants rush forward, with a particularly lavishly dressed one at the front bowing deeply as your aura of power washes over them.',
          },
          {
            kind: 'speech',
            character: chenmaiAttendant.name,
            pose: 'bowing',
            text: `"Honoured cultivator of the Fourth Realm, what an esteemed presence you grace us with today! I presume you are here for this years auction? If you wish to attend, I would be privileged to personally escort you to our premium viewing chambers reserved for distinguished guests of your calibre."`,
          },
        ],
      },
      {
        condition: 'realm == pillarCreation',
        children: [
          {
            kind: 'text',
            text: 'As you approach the auction house, a flurry of activity erupts at your arrival. Attendants hurriedly clear a path as the head attendant rushes forward, dropping to one knee with utmost deference, the pressure of your mere presence causing visible ripples in the air around you.',
          },
          {
            kind: 'speech',
            character: chenmaiAttendant.name,
            pose: 'bowing',
            text: `"Most venerable Fifth Realm cultivator! The Chenmai Auction is immensely privileged by your magnificent presence! I presume you are here for this years auction? Our most exclusive private chamber has been prepared for one of your exalted status. Please, allow this humble servant to escort you immediately."`,
          },
        ],
      },
      {
        condition: 'realm == lifeFlourishing',
        children: [
          {
            kind: 'text',
            text: 'As you approach the auction house, a flurry of activity erupts at your arrival. Attendants hurriedly clear a path as the head attendant rushes forward, dropping to one knee with utmost deference, the pressure of your mere presence causing visible ripples in the air around you.',
          },
          {
            kind: 'speech',
            character: chenmaiAttendant.name,
            pose: 'bowing',
            text: `"Sovereign Sixth Realm cultivator, what an exalted presence you grace us with today! I presume you are here for this years auction? All of our chambers are open to you, including our most exclusive private chambers. Please, allow this humble servant to personally escort you to one befitting your exalted status."`,
          },
        ],
      },
      {
        condition: '1', // Default condition
        children: [
          {
            kind: 'text',
            text: 'As you approach the auction house, you are met by a lavishly dressed attendant.',
          },
          {
            kind: 'speech',
            character: chenmaiAttendant.name,
            pose: 'smiling',
            text: `"Greetings, cultivator. I presume you are here for this years auction? I can direct you to the waiting antechamber if you wish to attend."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"Not quite yet, thank you."`,
        children: [
          {
            kind: 'conditional',
            branches: [
              {
                condition: 'realm == coreFormation',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"As you command, honoured {master/mistress}. We shall keep your private booth reserved and ready for your return. The Chenmai Auction would be greatly privileged by your participation whenever you deem it worthy of your time."`,
                  },
                ],
              },
              {
                condition: 'realm == pillarCreation',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"This humble one understands completely, venerable {master/mistress}. Your precious time is not to be squandered. Should you decide to grace us with your esteemed presence later, we will ensure everything is prepared to the highest standards befitting your exalted status. The entire auction house remains at your honoured disposal."`,
                  },
                ],
              },
              {
                condition: 'realm == lifeFlourishing',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"This humble one understands completely, sovereign {master/mistress}. Your time is beyond any price we could fathom. Should you decide to grace us with your presence later, we will ensure everything is prepared to the highest standards befitting your exalted standing. The entire auction house remains at your honoured disposal."`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"Of course, as you wish. Please, do return if you decide you wish to attend."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'exit',
          },
        ],
      },
      {
        text: `"I am. Please, lead on."`,
        children: [
          {
            kind: 'conditional',
            branches: [
              {
                condition: 'realm == coreFormation',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'smiling',
                    text: `"It is our absolute pleasure to serve you, honourable {master/mistress}. Please, follow me to our exclusive viewing area."`,
                  },
                  {
                    kind: 'text',
                    text: 'She leads you through a separate corridor adorned with rare spiritual flora that emit a pleasant fragrance. Lower realm cultivators bow respectfully as you pass. You notice others of your realm being similarly escorted, though they maintain a dignified distance from one another. The attendant brings you to a luxurious private chamber with walls adorned in formations that enhance clarity of perception.',
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    text: `"Your private booth, honoured one." The attendant says, sweeping aside a curtain of shimmering spirit silk that seems to resonate with your core. "From here, you may observe and bid on the most valuable treasures with complete privacy. The formations will ensure you miss no detail of the items presented. As always, we request that conflicts remain verbal only, though we understand one of your power has many other ways to resolve disagreements outside our establishment. Would you care for any refreshments or have any questions before we begin?"`,
                  },
                ],
              },
              {
                condition: 'realm == pillarCreation',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"This humble one is deeply grateful for the opportunity to serve you, exalted {master/mistress}. Please, allow me to guide you to our most prestigious chambers."`,
                  },
                  {
                    kind: 'text',
                    text: 'She leads you through a hidden passage that opens at your approach. The path is lined with ancient artifacts and precious materials that would be considered priceless treasures to lower cultivators. Staff and patrons alike press themselves against the walls as you pass, some trembling slightly at the weight of your presence. You notice even Core Formation masters giving you a wide berth and respectful nods. Eventually, you arrive at an ornate door guarded by two Qi Condensation realm cultivators who immediately drop to their knees.',
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    text: `"Your exclusive sanctuary, venerable one." The attendant says as the guards open the door to reveal a spacious chamber with a balcony overlooking the auction floor. The entire room is inscribed with high-level formations that not only enhance perception but also provide complete privacy and protection. "From this vantage point, you may observe all proceedings and bid on any item that catches your esteemed eye. The formations will instantly relay your intentions to our auctioneer. We've prepared rare spirit teas and delicacies for your enjoyment. Though I'm certain no one would dare provoke your displeasure, I must formally remind you that we request all conflicts be resolved outside our establishment. Is there anything at all this humble servant can provide before we begin?"`,
                  },
                ],
              },
              {
                condition: 'realm == lifeFlourishing',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"This humble one is deeply honoured to serve you, sovereign {master/mistress}. Please, allow me to guide you to our most prestigious chambers."`,
                  },
                  {
                    kind: 'text',
                    text: 'She leads you through a hidden passage that opens at your approach, walls inscribed with formations of considerable power. Cultivators of all realms press themselves against the walls as you pass, none daring to meet your gaze, and even Pillar Creation masters give you a wide berth. Eventually, you arrive at an ornate door guarded by two Core Formation cultivators who immediately drop to their knees.',
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    text: `"Your exclusive chamber, sovereign one." The attendant says as the guards open the door to reveal a spacious chamber with a balcony overlooking the auction floor. The entire room is inscribed with high-level formations that not only enhance perception but also provide complete privacy and protection. "From this vantage point, you may observe all proceedings and bid on any item that catches your esteemed eye. The formations will instantly relay your intentions to our auctioneer. We've prepared rare spirit teas and delicacies for your enjoyment. Though I'm certain no one would dare provoke your displeasure, I must formally remind you that we request all conflicts be resolved outside our establishment. Is there anything at all this humble servant can provide before we begin?"`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'smiling',
                    text: `"Perfect. Please, do follow me."`,
                  },
                  {
                    kind: 'text',
                    text: 'She leads you through winding corridors, and soon you are joined by dozens of other cultivators, all excitedly chattering as you are led deeper into the building. As you walk you catch glimpses of others, powerful individuals whose qi ripples off them in suffocating waves, being led off to some other locations. Evidently, the auction is segregated by cultivation realm. Then, finally, you arrive in a large chamber.',
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    text: `"Your booth." The attendant says, drawing back a richly decorated curtain. "You may bid on the items in the auction from here. Please note, no violence is permitted within the auction, so no matter how the proceedings go, do not let a conflict rise beyond words. Do you have any questions?"`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${auctionCompletionCount} < 3`,
                children: [
                  {
                    kind: 'label',
                    label: 'questions',
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: `"How do I bid?"`,
                        children: [
                          {
                            kind: 'speech',
                            character: chenmaiAttendant.name,
                            pose: 'offering',
                            text: `"Simply place the spirit stones for your bids on the plate at your side to compete for any item. They will be replaced with the purchased items the moment you are deemed the victor."`,
                          },
                          {
                            kind: 'speech',
                            character: chenmaiAttendant.name,
                            pose: 'smiling',
                            text: `"Do you have any other questions?"`,
                          },
                          {
                            kind: 'gotoLabel',
                            label: 'questions',
                          },
                        ],
                      },
                      {
                        text: `"No questions"`,
                        children: [],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            kind: 'flag',
            flag: 'chenmaiRealmSelection',
            value: 'realm',
            global: false,
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: 'contentRealmOverride > realm',
                children: [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition:
                          'progenitorShrineEarlyAccess == 1 && contentRealmOverride >= pillarCreation && realm < pillarCreation',
                        children: [
                          {
                            kind: 'speech',
                            character: chenmaiAttendant.name,
                            pose: 'offering',
                            text: `She draws a small folio from within her sleeve and opens it to a page bearing your name. "One more thing before I leave you. A notice reached us from the inner archives of the Court before our gates opened. Your communion at the progenitor shrine has been entered into the senior ledger." She tucks the folio away. "You are welcome to attend a higher auction floor, if you would prefer."`,
                          },
                        ],
                      },
                      {
                        condition: '1',
                        children: [
                          {
                            kind: 'speech',
                            character: chenmaiAttendant.name,
                            pose: 'offering',
                            text: `She draws a small folio from within her sleeve and opens it to a page with your name flagged beside a column of tournament results. "One more thing before I leave you. We received word of your tournament record. Quite impressive, if I may say so." She tucks the folio away. "You are welcome to attend a higher auction floor, if you would prefer."`,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'choice',
                    choices: [
                      { text: '"My standard floor, please."', children: [] },
                      {
                        text: '"The Core Formation floor."',
                        showCondition:
                          'realm < coreFormation && contentRealmOverride >= coreFormation',
                        children: [
                          {
                            kind: 'speech',
                            character: chenmaiAttendant.name,
                            pose: 'smiling',
                            text: `"Of course." She leads you through a different corridor to the Core Formation auction floor.`,
                          },
                          {
                            kind: 'flag',
                            flag: 'chenmaiRealmSelection',
                            value: 'coreFormation',
                            global: false,
                          },
                        ],
                      },
                      {
                        text: '"The Pillar Creation floor."',
                        showCondition:
                          'realm < pillarCreation && contentRealmOverride >= pillarCreation',
                        children: [
                          {
                            kind: 'speech',
                            character: chenmaiAttendant.name,
                            pose: 'smiling',
                            text: `"Of course." She leads you through a different corridor to the Pillar Creation auction floor.`,
                          },
                          {
                            kind: 'flag',
                            flag: 'chenmaiRealmSelection',
                            value: 'pillarCreation',
                            global: false,
                          },
                        ],
                      },
                      {
                        text: '"The Life Flourishing floor."',
                        showCondition:
                          'realm < lifeFlourishing && contentRealmOverride >= lifeFlourishing',
                        children: [
                          {
                            kind: 'speech',
                            character: chenmaiAttendant.name,
                            pose: 'smiling',
                            text: `"Of course." She leads you through a different corridor to the Life Flourishing auction floor.`,
                          },
                          {
                            kind: 'flag',
                            flag: 'chenmaiRealmSelection',
                            value: 'lifeFlourishing',
                            global: false,
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"In that case, I will leave you. I wish you the best of luck with your bids, and thank you for choosing the Chenmai Auction."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'auction',
            selectedRealmFlag: 'chenmaiRealmSelection',
          },
          {
            kind: 'markCalendarEventComplete',
            event: `Chenmai Auction_${shenHendaCityName}`,
          },
          {
            kind: 'flag',
            flag: auctionCompleteFlag,
            value: 'month',
            global: true,
          },
          {
            kind: 'flag',
            flag: auctionCompletionCount,
            value: `${auctionCompletionCount} + 1`,
            global: true,
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: 'realm == coreFormation',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"It has been our greatest honour to host a distinguished guest such as yourself. Your presence has elevated this year's auction. We humbly look forward to serving you again next year. Please know that the Chenmai Auction House considers you a most valued patron."`,
                  },
                ],
              },
              {
                condition: 'realm == pillarCreation',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"This humble servant is eternally grateful for the magnificent honour of your presence, exalted {master/mistress}. The Chenmai Auction House shall treasure your patronage and remember this day for years to come. Should you desire any services or items throughout the year, please do not hesitate to send word. We exist to serve powerhouses such as yourself and will eagerly await your return next auction."`,
                  },
                ],
              },
              {
                condition: 'realm == lifeFlourishing',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'bowing',
                    text: `"This humble servant is eternally grateful for the honour of your presence, sovereign {master/mistress}. The Chenmai Auction House shall treasure your patronage and remember this day for years to come. Should you desire any service or item throughout the year, please do not hesitate to send word. We exist to serve cultivators of your exalted standing and will eagerly await your return next auction."`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'smiling',
                    text: `"I hope you enjoyed your time at the Chenmai Auction. Please, do join us again next year."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `(${auctionCompletionCount} >= 3) && (${auctionSellingUnlocked} != 1)`,
                children: [
                  {
                    kind: 'text',
                    text: 'As you prepare to leave, the Chenmai attendant approaches with a knowing smile.',
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    text: `"A moment of your time, if I may, cultivator. I've been observing your participation over these past auctions."`,
                  },
                  {
                    kind: 'text',
                    text: 'She glances at a jade slip in her hand, her expression thoughtful.',
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'smiling',
                    text: `"You've proven yourself a discerning bidder with an eye for value. Such regular attendance speaks well of your commitment to the market." She pauses, her voice taking on a more businesslike tone. "The Chenmai Auction prides itself on serving cultivators of merit. To that end, I'd like to extend an opportunity to you."`,
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    text: `"Starting with your next visit, should you possess items of... exceptional quality we would be willing to auction them on your behalf. Naturally, the auction house would handle all arrangements. We retain a modest commission of thirty percent for our services, while you receive the remainder of the winning bid."`,
                  },
                  {
                    kind: 'text',
                    text: "She produces an ornate jade token engraved with the auction house's seal.",
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'offering',
                    text: `"This token marks you as an approved consignor. Simply present your items when the auction begins, and we'll ensure they find their proper place among the offerings."`,
                  },
                  { kind: 'pose', character: chenmaiAttendant.name, pose: 'smug' },
                  {
                    kind: 'text',
                    text: 'Her smile sharpens, taking on a knowing quality.',
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'smug',
                    text: `"Of course, as a valued consignor, you'll have certain... privileges during the auction. Should you wish to participate in the bidding yourself, you may find opportunities to... encourage proper valuations."`,
                  },
                  {
                    kind: 'text',
                    text: 'She leans in slightly, her voice dropping to a conspiratorial tone.',
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    text: `"Consider: when one cultivator demonstrates eagerness for an item, others take notice. They wonder, what do they see that I don't? Perhaps this treasure is more valuable than it appears. A well-timed expression of interest, a calculated bid at just the right moment... it draws attention. Stokes desire in those watching."`,
                  },
                  {
                    kind: 'unlockAuctionTechnique',
                    ability: stokeInterestUnlocked,
                  },
                  {
                    kind: 'speech',
                    character: chenmaiAttendant.name,
                    pose: 'smug',
                    text: `"The herd follows the leaders, you see. And you, my dear consignor, will be perfectly positioned to lead." Her eyes glint with satisfaction. "I trust this arrangement will prove mutually beneficial. After all, treasures deserve to find those who truly appreciate their worth. At the highest possible price."`,
                  },
                  {
                    kind: 'flag',
                    flag: auctionSellingUnlocked,
                    value: '1',
                    global: true,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
