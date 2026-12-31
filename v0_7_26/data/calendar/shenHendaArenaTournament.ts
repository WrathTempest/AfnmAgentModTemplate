import { CalendarEvent } from '../../types/calendar';
import { ChoiceStepChoice, EventStep, TournamentConfig } from '../../types/event';
import { Realm, realms, realmToName } from '../../types/realm';
import { tr } from '../../util/translation';
import { announcer } from '../characters/announcer';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { shenHendaCityName } from '../locations/locationNames';
import { lingxiGianName } from '../characters/lingxiGian/lingxiGianFlags';
import {
  lingxiGianLowerRealmWin,
  lingxiGianTournamentWins,
  shenHendaArenaWins,
  shenHendaBenchWins,
  shenHendaLowerRealmWin,
  shenHendaTournamentWins,
} from '../encounters/tournamentFlags';
import { tournamentRealmQualificationSteps } from '../encounters/tournamentRealmQualification';

import { shenHendaArenaI } from '../tournament/configs/shenHendaArenaI';
import { shenHendaArenaII } from '../tournament/configs/shenHendaArenaII';
import { shenHendaArenaIII } from '../tournament/configs/shenHendaArenaIII';
import { shenHendaArenaIV } from '../tournament/configs/shenHendaArenaIV';
import { shenHendaBenchIII, shenHendaBenchIV } from '../tournament/configs/shenHendaBench';

/** The four brackets the card runs, lowest first. */
const ARENA_BRACKETS = [shenHendaArenaI, shenHendaArenaII, shenHendaArenaIII, shenHendaArenaIV];

/** The two bench cards run on the same sand and the same day, lowest first. */
const BENCH_BRACKETS = [shenHendaBenchIII, shenHendaBenchIV];


/* ---------------------------------------------------------------------------- *
 * The Chenmai Auction House's own card, run at the Shen Henda arena every year in
 * the month after the auction. Where the six progenitor festivals each restrict
 * the platform to one school and come round once in six years, this one runs four
 * brackets by realm with every school permitted, so it is the card the city plans
 * its year around.
 *
 * The house puts up the Tempered Marrow Drops that draw the field in (see
 * material/temperedMarrow.ts), which is why the card sits where it does in the
 * calendar and why the booths are house-run rather than city-run.
 *
 * Lingxi Gian holds the upper two brackets. `participantCharacters` enters a
 * character at their OWN realm rather than scaling them to the bracket (see
 * handleTournament), so each bracket carries the condition that puts her in it: the
 * player has to have met her, and the card has to be fought at the realm she is
 * currently written at. Her dialogue below runs off the same condition, so a bracket
 * she was never entered into does not produce a woman on the sand talking about a
 * bout she did not fight. Her rivalry flags carry over from the interactions this
 * event replaces, so a player who beat her before is still met as the one who did.
 * ---------------------------------------------------------------------------- */

/**
 * One flag per card, because the arena runs two of them on the same day and they are contested
 * with different things. A fighter who has had their bout can still take a bench, and the event
 * only turns you away once both are spent for the year.
 */
const ENTERED_FLAG = 'shenHendaArena_tournament';
const BENCH_ENTERED_FLAG = 'shenHendaArena_bench';

/**
 * Lingxi comes to find the winner whether or not the draw put the two of you together, because
 * the crown she has been holding just changed hands. Her escalation reads off the same rivalry
 * flag the old sparring interactions used, and beating her raises her approval: she is House Gian
 * and has nothing to do with the sect, so sect favour is not hers to hand out.
 */
const lingxiVictorySteps = (realm: Realm): EventStep[] => [
  {
    kind: 'text',
    text: 'Lingxi Gian comes out onto the sand while the crowd is still on its feet, and frost creeps away from her boots as she stops in front of you.',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${lingxiGianTournamentWins} >= 2`,
        children: [
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'thoughtful',
            text: `"I rebuilt my second stance for today. It was the best work I have ever done." She lets the draw sheet drop to her side. "Tell me what you saw in it."`,
          },
        ],
      },
      {
        condition: `${lingxiGianTournamentWins} >= 1 && ${lingxiGianLowerRealmWin} == 1`,
        children: [
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'thoughtful',
            text: `"A year, and I still cannot account for it. Give me something better than luck."`,
          },
        ],
      },
      {
        condition: `${lingxiGianTournamentWins} >= 1`,
        children: [
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'thoughtful',
            text: `"I watched you from the rail all afternoon, looking for the flaw. I am still looking."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'thoughtful',
            text: `"Which stance did you open the final with? I want to know what I missed."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'text',
    text: 'She stands there on the raked sand and waits for you to answer, taking her time about it while the stands empty behind her.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Walk her through the bout, stance by stance.',
        children: [
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'thoughtful',
            text: `She hears you out, then repeats the middle of it back in her own words, slower. "That transition. I had it down as a habit of yours and built against it, and you have just told me it was a choice." She turns the draw sheet over and writes on the back of it with her thumbnail. "Go on."`,
          },
          {
            kind: 'text',
            text: 'You take her through the rest of it while the attendants rake the sand flat around the pair of you, and she stops you twice to make you repeat a detail.',
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'smug',
            text: `"Nobody has ever done me the courtesy of explaining how." She folds the sheet into her belt. "You will regret it next year."`,
          },
          {
            kind: 'approval',
            character: lingxiGianName,
            amount: '3',
          },
        ],
      },
      {
        text: 'Tell her the draw was kind to you.',
        children: [
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'stern',
            text: `"The draw." Her mouth flattens. "I watched every bout on this card from the rail. Try again."`,
          },
          {
            kind: 'text',
            text: 'You hold to it, and the cold coming off the sand at her feet reaches your ankles while she looks at you.',
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'stern',
            text: `"Then I will find it myself." She steps back. "I would rather have had it from you."`,
          },
          {
            kind: 'approval',
            character: lingxiGianName,
            amount: '1',
          },
        ],
      },
      {
        text: 'Keep it to yourself.',
        children: [
          {
            kind: 'text',
            text: 'The silence runs on long enough for the crowd noise to fill it, and she lets it run.',
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'smug',
            text: `"Fair. I would keep it as well." She works a braid back over her shoulder. "It only means I take it off you on the sand instead."`,
          },
          {
            kind: 'approval',
            character: lingxiGianName,
            amount: '2',
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: lingxiGianName,
    text: `"Next year, then." She walks back toward the tunnel and the crowd closes behind her.`,
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `realm < ${realm}`,
        children: [
          {
            kind: 'flag',
            flag: lingxiGianLowerRealmWin,
            value: '1',
            global: true,
          },
        ],
      },
    ],
  },
  {
    kind: 'flag',
    flag: lingxiGianTournamentWins,
    value: `${lingxiGianTournamentWins} + 1`,
    global: true,
  },
];

/**
 * Lingxi on your way out. Nothing here assumes the player reached her side of the bracket,
 * because the player can be eliminated before meeting her in the final.
 */
const lingxiDefeatSteps = (): EventStep[] => [
  {
    kind: 'text',
    text: 'You pass Lingxi Gian in the walkway under the stands on your way out, frost gathering on the stone where she has stopped.',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${lingxiGianTournamentWins} >= 1`,
        children: [
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'stern',
            text: `"I came here for a rematch." She looks at the tunnel you walked out of. "Give me one next year."`,
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'thoughtful',
            text: `"You were slower in the third round than in the first. Whatever you do between bouts, do something else."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'stern',
            text: `"Your opener is too slow." She says it from memory, the draw sheet still rolled up in her fist. "Fix that and enter again."`,
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'smug',
            text: `"Enter again next year and show me the fix. I will be in it."`,
          },
        ],
      },
    ],
  },
];

/**
 * Lingxi's steps, gated on the same condition that entered her into this bracket.
 * She is not on every card, and nothing she says here survives being said by someone
 * who was never in the draw, so the gate lives with the entry rather than being
 * written out twice.
 */
const ifLingxiEntered = (config: TournamentConfig, steps: EventStep[]): EventStep[] => {
  const entry = config.participantCharacters?.find((p) => p.character === lingxiGianName);
  if (!entry) {
    return [];
  }
  if (!entry.condition) {
    return steps;
  }
  return [{ kind: 'conditional', branches: [{ condition: entry.condition, children: steps }] }];
};

/** One bracket: the fee, the waiting room, the bout, and what winning it pays. */
const bracketChoice = (config: TournamentConfig): ChoiceStepChoice => {
  const realm = config.realm;
  const name = realmToName[realm];
  const fee = config.entryFee ?? 0;

  return {
    text: tr('"I want to enter the {name} tournament."', { name: tr(name, undefined, 'realm') }),
    condition: {
      kind: 'multiple',
      conditions: [
        { kind: 'money', amount: fee },
        { kind: 'realm', realm, mode: 'lessOrEqual' },
        { kind: 'injured', injured: false },
      ],
    },
    children: [
      {
        kind: 'flag',
        flag: ENTERED_FLAG,
        value: 'month',
        global: true,
      },
      {
        kind: 'money',
        amount: `-${fee}`,
      },
      {
        kind: 'speech',
        character: genericMaleCultivator.name,
        text: tr(
          'The attendant inks your name into the {name} column and tears a numbered chit off the block. "Waiting room is the third door along the inner wall. Any school, any stance, so bring what you actually train with." He waves you through with the back of his hand. "Next!"',
          { name: tr(name, undefined, 'realm') },
        ),
      },
      {
        kind: 'text',
        text: 'The waiting room smells of liniment and hot tea, and every bench along the wall is taken by fighters strapping wrists or sitting with their eyes shut. A boy comes round with a bucket and a ladle, and the noise of the stands carries down through the ceiling as a steady pressure you can feel in your teeth.',
      },
      {
        kind: 'speech',
        character: announcer.name,
        pose: 'shouting',
        text: tr(
          'The announcer swings the door open and raises his voice over the room. "{name} tournament, you are up shortly! Open rules, so I want to see every school on that sand today. One of you comes back up these steps a champion. Drink your water and check your stances!"',
          { name: tr(name, undefined, 'realm') },
        ),
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'hp < maxhp',
            children: [
              {
                kind: 'text',
                text: 'A man works along the benches with a tray of pills, stopping when he reaches you and taking in the state of you.',
              },
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'offering',
                text: `"You are carrying an injury. Here." He puts a restorative pill in your hand and closes your fingers round it. "These are free to entrants. Go out there whole."`,
              },
              {
                kind: 'changeHp',
                amount: 'maxhp-hp',
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'A gong sounds somewhere above and the room empties through the tunnel, boots grinding on grit. You come out onto raked sand under the full weight of the crowd, and the noise drops to a hum as the first pairings are called.',
      },
      {
        kind: 'tournament',
        tournamentId: config.id,
        victory: [
          {
            kind: 'text',
            text: 'Your last opponent goes down and stays down, and the arena comes apart above you. Banners swing along the upper tiers, the east stand is on its feet in one mass, and somewhere behind you a bookmaker is shouting himself hoarse over the noise.',
          },
          {
            kind: 'speech',
            character: announcer.name,
            pose: 'shouting',
            text: tr(
              '"That is it! Champion of the {name} tournament, {fullname}!" The announcer\'s voice cuts clean over the roar. "Every school there had a fighter in that field, and one cultivator walked through the lot of them!"',
              { name: tr(name, undefined, 'realm') },
            ),
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `realm < ${realm}`,
                children: [
                  {
                    kind: 'flag',
                    flag: shenHendaLowerRealmWin,
                    value: '1',
                    global: true,
                  },
                ],
              },
            ],
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${shenHendaArenaWins} >= 3`,
                children: [
                  {
                    kind: 'speech',
                    character: announcer.name,
                    text: `He turns the record sheet round so the front rows can see it. "This name goes at the top of my sheet again! This tournament has an owner, and you are all looking at {him/her}!"`,
                  },
                ],
              },
              {
                condition: `realm < ${realms[Math.max(0, realms.indexOf(realm) - 2)]}`,
                children: [
                  {
                    kind: 'text',
                    text: 'Two attendants reach the announcer at once, and he stops mid-word over the slip they hand up to him.',
                  },
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'examining',
                    text: tr(
                      'He reads it, checks it against his own sheet, then reads it again. "People of Shen Henda, I have the champion\'s realm here and I want you to hear it properly. {fullname} entered the {name} tournament from three realms below the field, and fought every one of those bouts at that disadvantage." He lets the noise build and rides over it. "I have called this arena for twenty years. I have never read out a line like that one!"',
                      { name: tr(name, undefined, 'realm') },
                    ),
                  },
                ],
              },
              {
                condition: `realm < ${realms[Math.max(0, realms.indexOf(realm) - 1)]}`,
                children: [
                  {
                    kind: 'text',
                    text: 'A runner reaches the announcer and passes a folded slip up to him.',
                  },
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'startled',
                    text: `He opens it and his eyebrows climb. "One more for the record, and it is a good one! Our champion took this tournament from two full realms under the field!" He sweeps a hand toward you. "Two realms behind every opponent, and still the last one standing!"`,
                  },
                ],
              },
              {
                condition: `realm < ${realm}`,
                children: [
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'smiling',
                    text: `He glances at the slip in his hand and grins at the crowd. "And for the ledger! {fullname} came up into this tournament from the realm below it and took the whole thing anyway. That is how you make a name in one afternoon!"`,
                  },
                ],
              },
              {
                condition: `${shenHendaArenaWins} >= 1`,
                children: [
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'startled',
                    text: `His head snaps up from the record sheet. "Hold on! The ledger says {fullname} has won this tournament before! The holder came back and held it, ladies and gentlemen!"`,
                  },
                ],
              },
              {
                condition: `${shenHendaTournamentWins} >= 1`,
                children: [
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'examining',
                    text: `He runs a finger down the record sheet and taps it. "And for those of you who follow the festivals, this one already has a discipline crown from this very city! Now they have the open field as well!"`,
                  },
                ],
              },
            ],
          },
          ...ifLingxiEntered(config, lingxiVictorySteps(realm)),
          {
            kind: 'reputation',
            name: shenHendaCityName,
            amount: '1',
          },
          {
            kind: 'flag',
            flag: shenHendaArenaWins,
            value: `${shenHendaArenaWins} + 1`,
            global: true,
          },
          ...tournamentRealmQualificationSteps(realm),
          {
            kind: 'text',
            text: 'You come off the sand through the tunnel with the noise still rolling down after you, and the attendants at the mouth of it step aside to let you through.',
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: 'Your run ends on the sand a few bouts short of the crown. The crowd gives you the walk off anyway, and the stand nearest the tunnel is still clapping when you reach the shade of it.',
          },
          ...ifLingxiEntered(config, lingxiDefeatSteps()),
        ],
      },
      {
        kind: 'gotoLabel',
        label: 'choices',
      },
    ],
  };
};

/**
 * One bench card: the same gate as a bout of the same realm, and a floor of cauldrons instead
 * of raked sand. Nothing here asks after the player's health, because the card is contested at
 * a bench and an injury costs a crafter nothing.
 *
 * The Azure Dragon Sect's flame is only put up at Core Formation, so only that entry describes
 * it on the prize table.
 */
const benchChoice = (config: TournamentConfig): ChoiceStepChoice => {
  const realm = config.realm;
  const name = realmToName[realm];
  const fee = config.entryFee ?? 0;
  // The sect brings its flame for the deepest card alone, so only that entry walks past it.
  const prizeTable: EventStep[] =
    realm === 'coreFormation'
      ? [
          {
            kind: 'text',
            text: 'On the way to the tunnel you pass the prize table. The cauldron sits chained to its frame between two Azure Dragon disciples, and a lantern of blue fire hangs on a hook above it, the flame inside holding steady in the draught coming off the crowd. Its heat reaches you from three paces out.',
          },
        ]
      : [];

  return {
    text: tr('"I want to take the {name} bench."', { name: tr(name, undefined, 'realm') }),
    condition: {
      kind: 'multiple',
      conditions: [
        { kind: 'money', amount: fee },
        { kind: 'realm', realm, mode: 'lessOrEqual' },
      ],
    },
    children: [
      {
        kind: 'flag',
        flag: BENCH_ENTERED_FLAG,
        value: 'month',
        global: true,
      },
      {
        kind: 'money',
        amount: `-${fee}`,
      },
      {
        kind: 'speech',
        character: genericMaleCultivator.name,
        pose: 'examining',
        text: tr(
          'The man pulls the bench ledger across and inks your name into the {name} column. "Same tunnel as the fighters, then left at the bottom of it. The house lays out reagents and water on every bench. Everything else you carry in yourself." He tears a chit off the block and pushes it over. "Next!"',
          { name: tr(name, undefined, 'realm') },
        ),
      },
      ...prizeTable,
      {
        kind: 'text',
        text: 'The room under the stands is hot and smells of scoured iron. Crafters sit the length of the wall with tool rolls open across their knees, counting spoons back into order. A woman by the door grinds something in a mortar until the dust of it reaches you across the room, bitter on the tongue.',
      },
      {
        kind: 'speech',
        character: announcer.name,
        pose: 'shouting',
        text: tr(
          'The announcer leans through the doorway and raises his voice over the grinding. "{name} bench, you are up! Any harmony you were taught is allowed on this floor. The judges have their board up already, so read it before you light your flame. Check your tools and get some water in you!"',
          { name: tr(name, undefined, 'realm') },
        ),
      },
      {
        kind: 'text',
        text: 'A gong sounds above and the room empties through the tunnel. The floor has been laid out in rings of benches with a cauldron standing at each one, the sand warm through your boots as you walk to the one with your number chalked on it. The judges are already crossing the middle of the floor with their boards under their arms when the first names go up.',
      },
      {
        kind: 'tournament',
        tournamentId: config.id,
        victory: [
          {
            kind: 'text',
            text: 'The judges take the last pill off your bench, hold it up against the light, and the arena comes apart above you. Banners swing along the upper tiers, the east stand is on its feet in one mass, and the crafters at the benches either side of you reach over to grip your wrist.',
          },
          {
            kind: 'speech',
            character: announcer.name,
            pose: 'shouting',
            text: tr(
              '"That is the card! Champion of the {name} bench, {fullname}!" The announcer\'s voice cuts clean over the roar. "Every harmony there had somebody working it on that floor. One crafter beat the lot of them!"',
              { name: tr(name, undefined, 'realm') },
            ),
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `realm < ${realm}`,
                children: [
                  {
                    kind: 'flag',
                    flag: shenHendaLowerRealmWin,
                    value: '1',
                    global: true,
                  },
                ],
              },
            ],
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${shenHendaBenchWins} >= 3`,
                children: [
                  {
                    kind: 'speech',
                    character: announcer.name,
                    text: `He turns the ledger round so the front rows can read the column. "This name is at the top of my sheet again! The bench has an owner. You are all looking at {him/her}!"`,
                  },
                ],
              },
              {
                condition: `realm < ${realms[Math.max(0, realms.indexOf(realm) - 1)]}`,
                children: [
                  {
                    kind: 'text',
                    text: 'A runner comes down the tunnel steps with a slip held over his head until the announcer breaks off mid-word to take it.',
                  },
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'examining',
                    text: `He reads it, checks it against his own sheet, then reads it again. "People of Shen Henda, I have the champion's realm here. {fullname} worked every round of this card from two full realms below the field." He lets the noise build and rides over it. "I have called this arena for twenty years. That is a first!"`,
                  },
                ],
              },
              {
                condition: `realm < ${realm}`,
                children: [
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'smiling',
                    text: `He glances at the slip and grins at the crowd. "One more for the ledger! {fullname} signed into this card from the realm below the field, then took the whole floor!"`,
                  },
                ],
              },
              {
                condition: `${shenHendaBenchWins} >= 1`,
                children: [
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'startled',
                    text: `His head snaps up from the ledger. "Hold on! This name is on my sheet from last year as well! You are watching the holder keep it, ladies and gentlemen!"`,
                  },
                ],
              },
              {
                condition: `${shenHendaArenaWins} >= 1`,
                children: [
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'examining',
                    text: `He runs a finger down the ledger and taps it twice. "And for those of you who came for the bouts! This one has taken the open bracket on this very sand. Fists in the morning, cauldrons in the afternoon!"`,
                  },
                ],
              },
              {
                condition: `${shenHendaTournamentWins} >= 1`,
                children: [
                  {
                    kind: 'speech',
                    character: announcer.name,
                    pose: 'examining',
                    text: `He checks the record sheet and holds it up. "One for the festival crowd! This crafter already holds a discipline crown from this city. Now they have the bench as well!"`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'reputation',
            name: shenHendaCityName,
            amount: '1',
          },
          {
            kind: 'flag',
            flag: shenHendaBenchWins,
            value: `${shenHendaBenchWins} + 1`,
            global: true,
          },
          ...tournamentRealmQualificationSteps(realm),
          {
            kind: 'text',
            text: 'You come off the floor through the tunnel with the noise still rolling down after you. Two of the Azure Dragon disciples have carried the cauldron in from the prize table and set it inside the door, and one of them is already unwinding the chain from around its belly.',
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: 'Your run ends at the bench a few rounds short of the prize. Two attendants come past to scrape your pot out for whoever takes it next. The stand nearest the tunnel is still clapping when you reach the shade of it.',
          },
        ],
      },
      {
        kind: 'gotoLabel',
        label: 'choices',
      },
    ],
  };
};

export const shenHendaArenaTournament: CalendarEvent = {
  name: 'Shen Henda Open Bracket',
  condition: `realm < pillarCreation && (${ENTERED_FLAG} != month || ${BENCH_ENTERED_FLAG} != month)`,
  year: 1066,
  month: 5,
  recurrenceYears: 1,
  reentrant: true,
  event: {
    location: shenHendaCityName,
    steps: [
      {
        // A player who has taken one of the two cards is walking back to the same tables an
        // hour later, so they get the short version rather than arriving in the city again.
        kind: 'conditional',
        branches: [
          {
            condition: `${ENTERED_FLAG} == month && ${BENCH_ENTERED_FLAG} == month`,
            children: [
              {
                kind: 'text',
                text: 'The queue has thinned to a few latecomers still arguing with the men taking names. Your name is inked into both ledgers already, and the crowd noise coming over the wall belongs to somebody else now.',
              },
            ],
          },
          {
            condition: `${ENTERED_FLAG} == month || ${BENCH_ENTERED_FLAG} == month`,
            children: [
              {
                kind: 'text',
                text: 'The queue has thinned since the morning, and the men at the trestle tables are working through the last of the latecomers. Your name is already inked into one of the two ledgers, and the man holding the other one looks up as you come back down the line.',
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'text',
                text: 'Noise carries from the eastern quarter and brings you out in front of the arena, where a queue runs back along the outer wall to a row of trestle tables under Chenmai Auction House pennants. Two ledgers lie open side by side on the nearest table, and the queue splits between them as it reaches the front.',
              },
            ],
          },
        ],
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm >= pillarCreation',
            children: [
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'bowing',
                text: `"Senior." The man presses fist to palm. "We stop at Core Formation. Every list here is below you." He tips his head at the upper tiers. "The boxes are free to you, if you want the view."`,
              },
              {
                kind: 'text',
                text: 'You step out of the queue and back into the market street.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            condition: `${ENTERED_FLAG} == month && ${BENCH_ENTERED_FLAG} == month`,
            children: [
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'examining',
                text: `The man finds your name on both pages and goes back to his ledger. "You are down for everything I have. Come and see me next year."`,
              },
            ],
          },
          {
            condition: `${ENTERED_FLAG} == month && ${BENCH_ENTERED_FLAG} != month`,
            children: [
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'examining',
                text: `He finds your name on the first page and lays the second ledger open on the table. "Crafting at the benches, then. Bench fee is chalked on the slate beside the cauldron."`,
              },
            ],
          },
          {
            condition: `${ENTERED_FLAG} != month && ${BENCH_ENTERED_FLAG} == month`,
            children: [
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'examining',
                text: `He finds your name on the second page and swings the first ledger round. "Fighting on the sand, then. Arena fee is chalked on the slate by the table leg."`,
              },
            ],
          },
          {
            condition: `${shenHendaArenaWins} >= 3`,
            children: [
              {
                kind: 'text',
                text: 'Someone near the back of the queue sees you first, and the recognition runs up the line ahead of you. The queue opens the whole way to the tables as you come, with people calling your name over the heads in front of them, and one of the bookmakers takes a look at you and starts wiping his board down to write it again.',
              },
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'smiling',
                text: `The man is grinning as he gets to his feet, a clean page already open. "I said you would come. People have been asking after you since the gates opened." He turns both books round to face you. "Which one?"`,
              },
            ],
          },
          {
            condition: `${shenHendaArenaWins} >= 1`,
            children: [
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'smiling',
                text: `The man's pen stops when he looks up, and he straightens in his chair. "Well. Good to have you back." He pulls a clean page across. "Sand or benches this time?"`,
              },
            ],
          },
          {
            condition: `${shenHendaTournamentWins} >= 1`,
            children: [
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'smiling',
                text: `"I know your face from the festival tournaments." The man squares both ledgers on the table. "We run two cards here. Fighting on the sand, crafting at the benches."`,
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                text: `"Here to enter?" The man dips his pen. "Fighting on the sand, or crafting at the benches? Fees are chalked on the slates."`,
              },
            ],
          },
        ],
      },
      {
        // The tables stay open all day, so entering one card returns here rather than ending
        // the visit. A card already signed for hides its own entry, which leaves a player who
        // has taken both with nothing to pick but the walk home.
        kind: 'label',
        label: 'choices',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Sign for the fighting card',
            showCondition: `${ENTERED_FLAG} != month`,
            children: [
              {
                kind: 'text',
                text: 'He turns the first ledger round. It is ruled into four columns, one for each realm from Body Forging up to Core Formation, and the fee for each is chalked on a slate propped against the table leg.',
              },
              {
                kind: 'choice',
                choices: [
                  ...ARENA_BRACKETS.map(bracketChoice),
                  {
                    text: `"Let me look at the other book."`,
                    children: [
                      {
                        kind: 'gotoLabel',
                        label: 'choices',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            text: 'Sign for the crafting benches',
            showCondition: `${BENCH_ENTERED_FLAG} != month`,
            children: [
              {
                kind: 'text',
                text: 'The second ledger is ruled into two columns, Qi Condensation and Core Formation. Behind that end of the table a squat iron cauldron sits chained to a frame with a disciple in Azure Dragon blue at each side of it.',
              },
              {
                kind: 'choice',
                choices: [
                  ...BENCH_BRACKETS.map(benchChoice),
                  {
                    text: `"Let me look at the other book."`,
                    children: [
                      {
                        kind: 'gotoLabel',
                        label: 'choices',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            text: `"Not this year."`,
            showCondition: `${ENTERED_FLAG} != month && ${BENCH_ENTERED_FLAG} != month`,
            children: [
              {
                kind: 'text',
                text: 'You step out of the queue and work your way back through the crowd to the market street, the noise of the stands rising behind you as the first bout is called.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            text: `"That is me for the year."`,
            showCondition: `${ENTERED_FLAG} == month || ${BENCH_ENTERED_FLAG} == month`,
            children: [
              {
                kind: 'text',
                text: 'You leave the tables to the last of the queue and walk out along the outer wall, the noise of the stands following you as far as the market street.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    ],
  },
};
