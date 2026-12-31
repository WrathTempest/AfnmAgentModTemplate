import { Realm, realms } from '../../types/realm';
import { TournamentIntro, TournamentIntroEntry } from '../../types/event';
import {
  luBuLinShenHendaWins,
  luBuLinLiangTiaoWins,
  diaoGianShenHendaWins,
  diaoGianLiangTiaoWins,
  dongTiangShenHendaWins,
  dongTiangLiangTiaoWins,
  ruGongShenHendaWins,
  ruGongLiangTiaoWins,
  teJinshuShenHendaWins,
  teJinshuLiangTiaoWins,
  yingMeihuaShenHendaWins,
  yingMeihuaLiangTiaoWins,
  shenHendaTournamentWins,
  liangTiaoTournamentWins,
  shenHendaLowerRealmWin,
  liangTiaoLowerRealmWin,
  shAll6WonCondition,
  ltAll6WonCondition,
  shenHendaArenaWins,
  shenHendaBenchWins,
} from '../encounters/tournamentFlags';
import { elementToName } from '../../types';
import { tr } from '../../util/translation';

/* The announcer's opening introduction of the PLAYER, built PER TOURNAMENT so each festival
 * reacts to its own cross-tournament record. The hype lines are shared across the six
 * disciplines (they differ only by {progenitor}/{school}/{city}, filled per festival); the
 * CONDITIONS are wired to each festival's own win flags. A festival step sets
 * `announcerIntro: shenHendaIntro({...}, realm)` and the bracket announcer speaks the strongest
 * matching credential plus a flavour line about the player's realm against the field.
 *
 * The bracket translates the selected template before filling its names and win count. */

/* ---- Shared hype pools (3 variants each) --------------------------------- */

const GRAND_SLAM = [
  'And here they are! {player}, the ONLY soul to hold all six crowns of {city}! A living legend on this platform!',
  'Bow your heads! {player} has conquered every discipline {city} offers. All SIX! Greatness walks among us!',
  'Six crowns, six schools, one cultivator. {player} stands above this entire festival!',
];

const ALMOST_SLAM = [
  "One crown from history! {player} holds five of {city}'s six disciplines. Could the {progenitor} title complete the set?",
  '{player} needs only this school to take all six! Five crowns already, and hungry for the last!',
  'So close to the impossible! {player}, five-time discipline champion of {city}, here for the sixth crown!',
];

const TRIPLE_CHAMP = [
  'A dynasty on the platform! {player} has won the {progenitor} festival {n} times! Who dares end the reign?',
  'So, who are we betting on for second place? {player} has won the {progenitor} festival {n} times already!',
  'The bookkeepers have {player} down as the favorite after {n} {progenitor} festival wins. The rest of the field can argue over second.',
  '{n} times {player} has taken the {progenitor} crown. The bookmakers are already asking who wants the odds on second place.',
  '{n}-time champion of this very tournament, {player}! The {progenitor} crown all but belongs to them!',
  'They keep coming back for more! {player}, {n} times the {progenitor} champion, and counting!',
];

const SCHOOL_MASTER = [
  'A true master of the {school} arts! {player} has taken this crown in both great cities!',
  '{player} rules the {school} school wherever they go. City to city, crown to crown!',
  'Nobody knows the {school} arts like {player}. A champion in every hall that hosts them!',
];

const REIGNING = [
  'The reigning champion returns! {player} took the {progenitor} crown before, and means to keep it!',
  'The one to beat! {player} has won this festival before, and every fighter here knows it!',
  'Cheer or tremble, {player} is back to defend the {progenitor} title!',
];

const CROSS_CITY = [
  'A champion in both great cities! {player} holds crowns far beyond {city}. A name known across the land!',
  "{player}'s glory is not bound to one arena. Champion here, champion elsewhere!",
  'They have won on platforms far from here. {player}, a champion of two cities!',
];

const VETERAN = [
  'A veteran of these grounds! {player} owns {n} victories here in {city}. Experience like that is lethal!',
  'The crowd knows this face. {player}, {n} times a champion at {city}!',
  '{n} wins on the {city} platforms! {player} did not come to make up the numbers!',
];

const KNOWN = [
  'A proven champion steps up! {player} has lifted a crown before, and hungers for another!',
  'No stranger to victory, {player}! The crowd remembers, and the crowd expects!',
  '{player} has tasted glory before. Watch closely, this one knows how to win!',
];

const NEWCOMER = [
  'A fresh face on the platform! {player}, unknown today, here to make their name. Every legend starts somewhere!',
  'Nobody has heard of {player} yet. Let us see if that changes right now!',
  'A newcomer steps into the arena! {player}, everything to prove and nothing to lose!',
];

/* ---- Realm flavour: how far under the field the player stands ------------- */

const REALM_1_UNDER = [
  'And a full realm below the field! {player} is punching above their weight. Madness, or brilliance?',
  'A full realm below the bracket. The bookmaker wipes his slate clean. "I need to see the first bout before I put odds on this one."',
  '{player} stands a realm below the field, and nobody has posted odds yet. The bookkeepers want to see the first bout.',
  'One realm separates {player} from the bracket. The bookkeepers are still arguing over the odds.',
  'Look close, {player} stands a whole realm beneath this bracket. If they win, we riot!',
  'A realm under the competition and unafraid! {player}, the odds are laughing. Who laughs last?',
];

const REALM_2_UNDER = [
  'TWO realms below this bracket! {player} should not even be standing here, and yet here they are!',
  'Two realms under the field. The head bookkeeper checks {player}’s entry against the ledger and tells his runners to wait for the first bouts.',
  'The odds board has been wiped clean twice. {player} is two realms below the field, and nobody wants to post first.',
  'Two realms separate {player} from the bracket. The bookkeepers are still arguing over the odds.',
  'Sharpen your eyes! {player} is two full realms beneath the field. This is not supposed to happen!',
  "Two realms down and stepping up anyway! {player} has either lost their mind or found something the rest of us haven't!",
];

const REALM_3_UNDER = [
  'THREE realms below the field! {player}, this is not a bout, it is a legend being written!',
  'Three realms below the bracket. The bookkeeper confirms {player}’s registration, then sends a runner to fetch the head office. The odds board stays blank.',
  'The head bookkeeper checks the ledger, then checks {player}’s entry again. Three realms below the field. He asks for more ink.',
  'Three realms separate {player} from the bracket. Nobody has posted odds, and the whole front row is watching the bookkeepers.',
  'I have to say it twice. THREE realms under. {player} is here to break every rule we know!',
  'Three realms beneath this bracket and still they climbed the steps! {player}, remember this name!',
];

const LOWER_REALM = [
  'You have seen {player} do the impossible, toppling cultivators above their realm! Never count them out!',
  'The board is set. {player} has beaten a higher realm before, and the bookkeepers give them a narrow edge today.',
  'The last time {player} entered above their own realm, they walked out a champion. The bookmakers have kept that result close.',
  '{player} has already taken a tournament above their realm. The bookkeepers remember, and the odds show it.',
  'This one made their name beating bigger foes! {player} fears no higher realm!',
  '{player}, famous for felling giants. The mightier they are, the harder they fall!',
];

const CIRCUIT_UPSET = [
  'What an upset! {opponent} has knocked {player}, a multiple-time tournament champion in this city, out of the draw!',
  'The favorite is out! {opponent} has ended {player}’s run, and the bookkeepers are checking every ticket in the house.',
];

const REALM_UPSET = [
  'The bookkeepers gave {player} the edge after their last realm-breaking win. Today, {opponent} takes the upset and sends them out.',
  'The odds favored {player} after their win above their realm. {opponent} has turned the board upside down and ended their run.',
];

/* ---- Builder ------------------------------------------------------------- */

interface CityIntro {
  city: string;
  cityWins: string; // total wins at this city
  otherCityWins: string; // total wins at the other city
  cityLowerRealm: string;
  otherCityLowerRealm: string;
  all6Condition: string; // "won all six disciplines at this city"
  schoolFlags: string[]; // the six per-discipline win flags at this city
}

interface ProgenitorIntro {
  progenitor: string;
  school: string;
  festivalWins: string; // this festival's win flag (this school at this city)
  schoolOtherCity: string; // this school's win flag at the other city
}

/**
 * The lines a card reaches for when the player stands under the field it declares. Held as a
 * set so a card contested at a cauldron can carry its own without a second copy of the walk
 * down the realms.
 */
interface RealmFlavourPools {
  /** Standing 3, 2 and 1 realms under the field, in that order. */
  under: [string[], string[], string[]];
  /** The same realm gaps when the record already shows a win above the player's realm. */
  underWithRecord?: [string[], string[], string[]];
  /** A player whose record already shows a card taken above their own realm. */
  lower: string[];
}

const REALM_BREAKER_3_UNDER = [
  '{player} stands three realms below this field and has already won a tournament above their realm. The bookkeepers give them a narrow edge again.',
];

const REALM_BREAKER_2_UNDER = [
  '{player} is two realms below this bracket. A past win above their realm has shifted the odds slightly in their favor.',
];

const REALM_BREAKER_1_UNDER = [
  '{player} is a realm under the field, and the old sheet says they have won above their realm before. The bookmakers give them a slight edge.',
];

const FIGHT_REALM_FLAVOUR: RealmFlavourPools = {
  under: [REALM_3_UNDER, REALM_2_UNDER, REALM_1_UNDER],
  underWithRecord: [
    REALM_BREAKER_3_UNDER,
    REALM_BREAKER_2_UNDER,
    REALM_BREAKER_1_UNDER,
  ],
  lower: LOWER_REALM,
};

/**
 * How far under the bracket the player stands, deepest gap first so the first match is the most
 * extreme thing true. Shared by the festival, arena and bench builders.
 */
const realmFlavour = (
  bracketRealm: Realm,
  lowerRealmCondition: string,
  pools: RealmFlavourPools = FIGHT_REALM_FLAVOUR,
): TournamentIntroEntry[] => {
  const bracketIdx = realms.indexOf(bracketRealm);
  const flavour: TournamentIntroEntry[] = [];
  pools.under.forEach((pool, index) => {
    const idx = bracketIdx - (pools.under.length - index);
    if (idx < 0) return;
    const realmCondition = `realm <= ${realms[idx]}`;
    const recordPool = pools.underWithRecord?.[index];
    if (recordPool) {
      flavour.push({
        condition: `(${lowerRealmCondition}) && ${realmCondition}`,
        lines: [...recordPool],
      });
    }
    flavour.push({ condition: realmCondition, lines: [...pool] });
  });
  flavour.push({ condition: lowerRealmCondition, lines: [...pools.lower] });
  return flavour;
};

const buildIntro = (
  cityCfg: CityIntro,
  prog: ProgenitorIntro,
  bracketRealm: Realm,
): TournamentIntro => {
  // "Won at least five of the six disciplines here." Booleans coerce to 0/1 in the flag-
  // expression evaluator; if it ever cannot, the entry just fails its condition and is skipped.
  const fiveOfSix = `(${cityCfg.schoolFlags.map((f) => `(${f} >= 1)`).join(' + ')}) >= 5`;

  const credentials: TournamentIntroEntry[] = [
    { condition: cityCfg.all6Condition, lines: [...GRAND_SLAM] },
    { condition: fiveOfSix, lines: [...ALMOST_SLAM] },
    {
      condition: `${prog.festivalWins} >= 3`,
      countFlag: prog.festivalWins,
      lines: [...TRIPLE_CHAMP],
    },
    {
      condition: `${prog.festivalWins} >= 1 && ${prog.schoolOtherCity} >= 1`,
      lines: [...SCHOOL_MASTER],
    },
    { condition: `${prog.festivalWins} >= 1`, lines: [...REIGNING] },
    {
      condition: `${cityCfg.cityWins} >= 1 && ${cityCfg.otherCityWins} >= 1`,
      lines: [...CROSS_CITY],
    },
    { condition: `${cityCfg.cityWins} >= 5`, countFlag: cityCfg.cityWins, lines: [...VETERAN] },
    { condition: `${cityCfg.cityWins} + ${cityCfg.otherCityWins} >= 1`, lines: [...KNOWN] },
    { condition: '1', lines: [...NEWCOMER] },
  ];

  return {
    openingVariables: {
      city: cityCfg.city,
      progenitor: prog.progenitor,
      school: tr(prog.school, undefined, 'element'),
    },
    credentials,
    flavour: realmFlavour(
      bracketRealm,
      `${cityCfg.cityLowerRealm} >= 1 || ${cityCfg.otherCityLowerRealm} >= 1`,
    ),
    upset: [
      {
        condition: `${cityCfg.cityWins} >= 3`,
        lines: CIRCUIT_UPSET,
      },
      {
        condition: `${cityCfg.cityLowerRealm} >= 1 || ${cityCfg.otherCityLowerRealm} >= 1`,
        lines: REALM_UPSET,
      },
    ],
  };
};

/* ---- Arena-only credential pools ----------------------------------------- */

/* The open bracket has no progenitor and no six-year wait, so its credentials read off the arena's
 * own record instead of a discipline's. */

const ARENA_DYNASTY = [
  'The arena belongs to this one! {player} has taken the open bracket {n} times! Who ends the reign?',
  'The bookkeepers have opened a second-place line. {player} has taken this bracket {n} times already.',
  '{n} open crowns at Shen Henda, all of them {player}. This is a dynasty on the sand!',
  'They keep coming back and keep walking out champion! {player}, {n} times over!',
];

const ARENA_HOLDER = [
  'The holder returns! {player} took this arena last time and means to keep it!',
  'Every fighter here knows the name. {player} has held the open bracket before!',
  'Cheer or tremble: {player} is back to defend the open crown!',
];

const ARENA_FESTIVAL_CHAMP = [
  'A festival champion on the open sand! {player} has taken a progenitor crown in this very city!',
  '{player} won under the festival banners, and now comes for the open bracket!',
  'This one already holds a discipline crown. Now {player} wants the whole field!',
];

const ARENA_SIX_CROWNS = [
  'Every discipline crown {city} offers belongs to this one, and now the open field too! {player}!',
  '{player} holds all six discipline crowns of {city}. The open bracket is the last thing left to take!',
  'Six crowns under the festival banners, and here for a seventh kind of glory. {player}!',
];

const ARENA_NEWCOMER = [
  'A fresh face on the open sand! {player}, unknown today, here to make their name!',
  'Nobody has heard of {player} yet. The open bracket is where that changes!',
  'One more name on the ledger. {player} steps up against the whole field!',
];

/* ---- Bench-card credential pools ----------------------------------------- */

/* The card contested at a cauldron on the same sand and the same day. Its credentials read off
 * its own ledger first, then off the fighting card the player may already have taken. */

const BENCH_DYNASTY = [
  'That cauldron has an owner! {player} has taken this bench {n} times. Here they come for another!',
  '{n} bench crowns at Shen Henda, every one of them {player}. Somebody take it off them!',
  'They keep signing the ledger and they keep walking off with the prize! {player}, {n} times over!',
];

const BENCH_HOLDER = [
  'The holder is back! {player} took this bench last year. Who stops them today?',
  'Every crafter on this floor knows the name. {player} has held the open bench before!',
  'Clear a place at the front! {player} returns to defend the bench crown!',
];

const BENCH_ARENA_CHAMP = [
  'A champion off the sand, at a cauldron! {player} has taken the open bracket in this very arena!',
  '{player} won this arena with their fists. Today they mean to win it with a pot!',
  'You have watched this one fight here. Today {player} takes a bench instead!',
];

const BENCH_FESTIVAL_CHAMP = [
  'A festival champion at the benches! {player} has lifted a crown under the progenitor banners!',
  '{player} won on the festival platforms. Now they come for the cauldron!',
  'This one already holds a crown from this city. Now {player} wants the bench as well!',
];

const BENCH_NEWCOMER = [
  'A fresh face at the benches! {player}, unknown this morning, here to fix that!',
  'Nobody has heard of {player} yet. One good pot changes that for good!',
  'One more name in the ledger. {player} takes a bench against the entire field!',
];

const BENCH_REALM_1_UNDER = [
  'And a full realm under the field! {player} has taken a bench they have no business at!',
  'Read the ledger and weep. {player} stands a whole realm beneath this floor and signed anyway!',
  'A realm under every crafter on this floor! {player} has their flame lit already!',
];

const BENCH_REALM_2_UNDER = [
  'TWO realms below this field! {player} belongs up in the stands. Look where they are instead!',
  'Sharpen your eyes! {player} is two full realms under every crafter on that floor!',
  'Two realms down and they lit the flame anyway! {player} has found something the rest of us have not!',
];

const BENCH_REALM_3_UNDER = [
  'THREE realms below the field! {player}, that pot has no right to hold together!',
  'I have to say it twice. THREE realms under, at a bench like this one. {player}!',
  'Three realms beneath this floor and they still signed the ledger! {player}, remember the name!',
];

const BENCH_LOWER_REALM = [
  'You have watched {player} take cards off cultivators above their realm! Never count them out!',
  'This one made their name working above their realm! {player} fears nothing on this floor!',
  '{player}, who keeps walking off with prizes meant for their betters!',
];

const BENCH_REALM_FLAVOUR: RealmFlavourPools = {
  under: [BENCH_REALM_3_UNDER, BENCH_REALM_2_UNDER, BENCH_REALM_1_UNDER],
  underWithRecord: [
    REALM_BREAKER_3_UNDER,
    REALM_BREAKER_2_UNDER,
    REALM_BREAKER_1_UNDER,
  ],
  lower: BENCH_LOWER_REALM,
};

const SHEN_HENDA: CityIntro = {
  city: 'Shen Henda',
  cityWins: shenHendaTournamentWins,
  otherCityWins: liangTiaoTournamentWins,
  cityLowerRealm: shenHendaLowerRealmWin,
  otherCityLowerRealm: liangTiaoLowerRealmWin,
  all6Condition: shAll6WonCondition,
  schoolFlags: [
    luBuLinShenHendaWins,
    diaoGianShenHendaWins,
    dongTiangShenHendaWins,
    ruGongShenHendaWins,
    teJinshuShenHendaWins,
    yingMeihuaShenHendaWins,
  ],
};

const LIANG_TIAO: CityIntro = {
  city: 'Liang Tiao',
  cityWins: liangTiaoTournamentWins,
  otherCityWins: shenHendaTournamentWins,
  cityLowerRealm: liangTiaoLowerRealmWin,
  otherCityLowerRealm: shenHendaLowerRealmWin,
  all6Condition: ltAll6WonCondition,
  schoolFlags: [
    luBuLinLiangTiaoWins,
    diaoGianLiangTiaoWins,
    dongTiangLiangTiaoWins,
    ruGongLiangTiaoWins,
    teJinshuLiangTiaoWins,
    yingMeihuaLiangTiaoWins,
  ],
};

/** A Shen Henda festival's announcer intro, keyed to that discipline's flags. */
export const shenHendaIntro = (prog: ProgenitorIntro, bracketRealm: Realm): TournamentIntro =>
  buildIntro(SHEN_HENDA, prog, bracketRealm);

/** A Liang Tiao festival's announcer intro, keyed to that discipline's flags. */
export const liangTiaoIntro = (prog: ProgenitorIntro, bracketRealm: Realm): TournamentIntro =>
  buildIntro(LIANG_TIAO, prog, bracketRealm);

/* Per-festival builders: each festival step calls its own with the bracket realm. The lines are
 * shared; only the progenitor identity and the win flags differ, so this is the whole of the
 * per-tournament wiring. A festival wanting a bespoke reaction can spread one of these and add
 * its own entry. */

export const luBuLinShenHendaIntro = (r: Realm): TournamentIntro =>
  shenHendaIntro(
    {
      progenitor: 'Lu Bu Lin',
      school: elementToName.celestial,
      festivalWins: luBuLinShenHendaWins,
      schoolOtherCity: luBuLinLiangTiaoWins,
    },
    r,
  );
export const luBuLinLiangTiaoIntro = (r: Realm): TournamentIntro =>
  liangTiaoIntro(
    {
      progenitor: 'Lu Bu Lin',
      school: elementToName.celestial,
      festivalWins: luBuLinLiangTiaoWins,
      schoolOtherCity: luBuLinShenHendaWins,
    },
    r,
  );

export const diaoGianShenHendaIntro = (r: Realm): TournamentIntro =>
  shenHendaIntro(
    {
      progenitor: 'Diao Gian',
      school: elementToName.cloud,
      festivalWins: diaoGianShenHendaWins,
      schoolOtherCity: diaoGianLiangTiaoWins,
    },
    r,
  );
export const diaoGianLiangTiaoIntro = (r: Realm): TournamentIntro =>
  liangTiaoIntro(
    {
      progenitor: 'Diao Gian',
      school: elementToName.cloud,
      festivalWins: diaoGianLiangTiaoWins,
      schoolOtherCity: diaoGianShenHendaWins,
    },
    r,
  );

export const yingMeihuaShenHendaIntro = (r: Realm): TournamentIntro =>
  shenHendaIntro(
    {
      progenitor: 'Ying Meihua',
      school: elementToName.fist,
      festivalWins: yingMeihuaShenHendaWins,
      schoolOtherCity: yingMeihuaLiangTiaoWins,
    },
    r,
  );
export const yingMeihuaLiangTiaoIntro = (r: Realm): TournamentIntro =>
  liangTiaoIntro(
    {
      progenitor: 'Ying Meihua',
      school: elementToName.fist,
      festivalWins: yingMeihuaLiangTiaoWins,
      schoolOtherCity: yingMeihuaShenHendaWins,
    },
    r,
  );

export const teJinshuShenHendaIntro = (r: Realm): TournamentIntro =>
  shenHendaIntro(
    {
      progenitor: 'Te Jinshu',
      school: elementToName.weapon,
      festivalWins: teJinshuShenHendaWins,
      schoolOtherCity: teJinshuLiangTiaoWins,
    },
    r,
  );
export const teJinshuLiangTiaoIntro = (r: Realm): TournamentIntro =>
  liangTiaoIntro(
    {
      progenitor: 'Te Jinshu',
      school: elementToName.weapon,
      festivalWins: teJinshuLiangTiaoWins,
      schoolOtherCity: teJinshuShenHendaWins,
    },
    r,
  );

export const ruGongShenHendaIntro = (r: Realm): TournamentIntro =>
  shenHendaIntro(
    {
      progenitor: 'Ru Gong',
      school: elementToName.blood,
      festivalWins: ruGongShenHendaWins,
      schoolOtherCity: ruGongLiangTiaoWins,
    },
    r,
  );
export const ruGongLiangTiaoIntro = (r: Realm): TournamentIntro =>
  liangTiaoIntro(
    {
      progenitor: 'Ru Gong',
      school: elementToName.blood,
      festivalWins: ruGongLiangTiaoWins,
      schoolOtherCity: ruGongShenHendaWins,
    },
    r,
  );

export const dongTiangShenHendaIntro = (r: Realm): TournamentIntro =>
  shenHendaIntro(
    {
      progenitor: 'Dong Tiang',
      school: elementToName.blossom,
      festivalWins: dongTiangShenHendaWins,
      schoolOtherCity: dongTiangLiangTiaoWins,
    },
    r,
  );
export const dongTiangLiangTiaoIntro = (r: Realm): TournamentIntro =>
  liangTiaoIntro(
    {
      progenitor: 'Dong Tiang',
      school: elementToName.blossom,
      festivalWins: dongTiangLiangTiaoWins,
      schoolOtherCity: dongTiangShenHendaWins,
    },
    r,
  );

/**
 * The yearly open bracket at the Shen Henda arena. It honours nobody, so its credentials read off
 * the arena's own ledger first and fall back to the festival record the player has built in the
 * same city.
 */
export const shenHendaArenaIntro = (bracketRealm: Realm): TournamentIntro => {
  return {
    openingVariables: { city: SHEN_HENDA.city },
    credentials: [
      {
        condition: `${shenHendaArenaWins} >= 3`,
        countFlag: shenHendaArenaWins,
        lines: [...ARENA_DYNASTY],
      },
      { condition: shAll6WonCondition, lines: [...ARENA_SIX_CROWNS] },
      { condition: `${shenHendaArenaWins} >= 1`, lines: [...ARENA_HOLDER] },
      { condition: `${shenHendaTournamentWins} >= 1`, lines: [...ARENA_FESTIVAL_CHAMP] },
      {
        condition: `${shenHendaTournamentWins} + ${liangTiaoTournamentWins} >= 1`,
        lines: [...KNOWN],
      },
      { condition: '1', lines: [...ARENA_NEWCOMER] },
    ],
    flavour: realmFlavour(
      bracketRealm,
      `${shenHendaLowerRealmWin} >= 1 || ${liangTiaoLowerRealmWin} >= 1`,
    ),
    upset: [
      {
        condition: `${shenHendaArenaWins} >= 3 || ${shenHendaTournamentWins} >= 3`,
        lines: CIRCUIT_UPSET,
      },
      {
        condition: `${shenHendaLowerRealmWin} >= 1 || ${liangTiaoLowerRealmWin} >= 1`,
        lines: REALM_UPSET,
      },
    ],
  };
};

/**
 * The bench card run alongside the open bracket. It reads its own ledger first, then the
 * fighting card in the same arena, then the festival record, so a crafter who has never
 * thrown a punch is still introduced by something they did.
 */
export const shenHendaBenchIntro = (bracketRealm: Realm): TournamentIntro => {
  return {
    openingVariables: { city: SHEN_HENDA.city },
    credentials: [
      {
        condition: `${shenHendaBenchWins} >= 3`,
        countFlag: shenHendaBenchWins,
        lines: [...BENCH_DYNASTY],
      },
      { condition: `${shenHendaBenchWins} >= 1`, lines: [...BENCH_HOLDER] },
      { condition: `${shenHendaArenaWins} >= 1`, lines: [...BENCH_ARENA_CHAMP] },
      { condition: `${shenHendaTournamentWins} >= 1`, lines: [...BENCH_FESTIVAL_CHAMP] },
      {
        condition: `${shenHendaTournamentWins} + ${liangTiaoTournamentWins} >= 1`,
        lines: [...KNOWN],
      },
      { condition: '1', lines: [...BENCH_NEWCOMER] },
    ],
    flavour: realmFlavour(
      bracketRealm,
      `${shenHendaLowerRealmWin} >= 1 || ${liangTiaoLowerRealmWin} >= 1`,
      BENCH_REALM_FLAVOUR,
    ),
  };
};
