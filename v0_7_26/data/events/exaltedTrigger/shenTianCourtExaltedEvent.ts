import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { courtOfficial } from '../../characters/courtOfficial';
import { pavilionHost } from '../../characters/pavilionHost';
import { gildedSeal } from '../../items/transportSeals/gildedTransportSeal';
import { shenTianCourtName } from '../../locations/locationNames';
import { shenTianCourtExaltedFlag } from './exaltedflags';

export const shenTianCourtExaltedEvent: GameEvent = {
  location: shenTianCourtName,
  steps: [
    {
      kind: 'text',
      text: 'As you are walking along the gilded bridges of the court, a messenger gestures to you from the end of a rainbow bridge.',
    },
    {
      kind: 'speech',
      character: courtOfficial.name,
      pose: 'bowing',
      text: `"Cultivator {surname}, your works have drawn much attention. The court has requested your presence in the pavilion, if you would follow me."`,
    },
    {
      kind: 'text',
      text: 'Bowing, the messenger turns and pushes open two heavy doors, before gesturing for you to step within. Beyond them, an open gallery overlooks Shen Henda far below. A lacquered table stands at its centre with a single jade case upon it.',
    },
    {
      kind: 'speech',
      character: courtOfficial.name,
      text: `The official rests one hand on the closed case. "Your work has carried you between this court and the Yanshi Yun islands, and our records show what you accomplished on every journey."`,
    },
    {
      kind: 'speech',
      character: courtOfficial.name,
      pose: 'bowing',
      text: `"The Shen Tian Court accords you exalted standing in recognition of your service to the realm. The three houses have agreed upon a gift suited to a cultivator who travels as widely as you do."`,
    },
    {
      kind: 'text',
      text: 'The pavilion host opens the case. Inside lies a transport seal cut from dark jade and edged in gold. Fine channels cover both faces, converging on a ring of empty glyphs around the centre.',
    },
    {
      kind: 'speech',
      character: pavilionHost.name,
      text: `"A Gilded Transport Seal, able to take you to any transportation formation you register within it, as many times as you need. A rare gift, and one the court hopes will serve you well."`,
    },
    {
      kind: 'speech',
      character: courtOfficial.name,
      pose: 'offering',
      text: `The official slides the jade case across the lacquered table. "Carry it with the court's thanks, {forename}. There will always be another road that needs a cultivator of your standing."`,
    },
    {
      kind: 'addItem',
      item: { name: gildedSeal.name },
      amount: '1',
    },
    {
      kind: 'flag',
      flag: shenTianCourtExaltedFlag,
      value: '1',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'shenTianCourtExaltedEvent',
    },
  ],
};

export const shenTianCourtExaltedTrigger: TriggeredEvent = {
  event: shenTianCourtExaltedEvent,
  name: 'shenTianCourtExaltedTrigger',
  trigger: `${flag(shenTianCourtName)} >= 25`,
  locations: [shenTianCourtName],
  screens: ['location'],
};
