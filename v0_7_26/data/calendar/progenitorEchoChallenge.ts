import { CalendarEvent } from '../../types/calendar';
import { shenTianCourtName } from '../locations/locationNames';

export const progenitorEchoChallengeBlood: CalendarEvent = {
  name: 'Echo of Ru Gong Awakens',
  condition: 'ruGongEchoDefeated != 1', // Only show if not defeated
  year: 1066,
  month: 11,
  recurrenceYears: 6, // Every blood year
  location: shenTianCourtName,
};

export const progenitorEchoChallengeBlossom: CalendarEvent = {
  name: 'Echo of Dong Tiang Awakens',
  condition: 'dongTiangEchoDefeated != 1',
  location: shenTianCourtName,
  year: 1067,
  month: 11,
  recurrenceYears: 6, // Every blossom year
};

export const progenitorEchoChallengeFist: CalendarEvent = {
  name: 'Echo of Ying Meihua Awakens',
  condition: 'yingMeihuaEchoDefeated != 1',
  location: shenTianCourtName,
  year: 1068,
  month: 11,
  recurrenceYears: 6, // Every fist year
};

export const progenitorEchoChallengeCloud: CalendarEvent = {
  name: 'Echo of Diao Gian Awakens',
  condition: 'diaoGianEchoDefeated != 1',
  location: shenTianCourtName,
  year: 1069,
  month: 11,
  recurrenceYears: 6, // Every cloud year
};

export const progenitorEchoChallengeWeapon: CalendarEvent = {
  name: 'Echo of Te Jinshu Awakens',
  condition: 'teJinshuEchoDefeated != 1',
  location: shenTianCourtName,
  year: 1070,
  month: 11,
  recurrenceYears: 6, // Every weapon year
};

export const progenitorEchoChallengeCelestial: CalendarEvent = {
  name: 'Echo of Lu Bu Lin Awakens',
  condition: 'luBuLinEchoDefeated != 1',
  location: shenTianCourtName,
  year: 1071,
  month: 11,
  recurrenceYears: 6, // Every celestial year
};
