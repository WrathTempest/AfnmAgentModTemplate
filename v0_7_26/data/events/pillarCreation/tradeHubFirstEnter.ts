import { GameEvent, TriggeredEvent } from '../../../types';
import { freeCultivatorRogueMale4 } from '../../characters/rogueTradeHub/freeCultivatorRogueMale4';
import { rogueTradeHubName } from '../../locations/locationNames';

const tradeHubFirstEnterEvent: GameEvent = {
  location: rogueTradeHubName,
  steps: [
    {
      kind: 'text',
      text: `Situated at the end of the Lu Yushan pass, a rundown settlement thrives near the base of the grand Heavenly Sword Sect's peak. Through time countless cultivators have gathered to beseech the disciples for help during trying times for the scattered villages of the Northern Expanse.`,
    },
    {
      kind: 'text',
      text: `This gathering of individuals grew to become the settlement you see surrounding you. It lacks any official ruling body, so the streets are tamped dirt, and the houses are cobbled messes of timber and stone. Despite the lackluster appearance, the area is thriving with activity. Stalls line the streets, and cultivators stand calling out the names of rare herbs or metals.`,
    },
    {
      kind: 'text',
      text: `You watch as a man approaches one of those shouters and shakes his hand. He is passed a spatial ring before they both rush off out of the city. As you turn to watch them leave you are bumped into and stagger back a few steps.`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale4.name,
      pose: 'bowing',
      text: `"Excuse me! Sorry friend, I wasn't paying attention. Normally everyone avoids each other, so even lost in thought I've never had this happen." He says while laughing bitterly. "Ah though... I don't recognize you, have you just arrived here? In that case I offer you a word of warning."`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale4.name,
      pose: 'worried',
      text: `"Be wary of this place and it's people. Most are helpless and anxious, and looking for help just as I am. But there are underground rulers lurking here, and they control everything to keep their pockets lined. Only those people who bring worthwhile treasures get assistance nowadays, and only if they are strong enough to not get them stolen outright."`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale4.name,
      text: `"These people here calling out treasure offerings are looking for help, and until just recently I was one as well. I do not have confidence that what I can offer is tempting enough however, nor am I strong enough to avoid the greedy eyes. It was because of this that I was rushing home, and I bumped into you."`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale4.name,
      pose: 'smiling',
      text: `"If you meet their criteria, I'd appreciate it if you offer your assistance, maybe one day it will be me getting your help. You can also earn a generous reward for helping them, but be careful of those greedy fellas I mentioned. They hover around the Gambler Den, preying on the weak who think themselves invincible."`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale4.name,
      text: `"Now I must be going, I have no idea how my family is fairing in my absence. Be careful here, I hope you take this warning to heart."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `As the man rushes off you look toward the center of the settlement and see a refined building, surrounded by courtyards and connected with paved roads. A closer inspection reveals people with low hoods, and you can see one of them watching a passerby before standing up and following behind them.`,
    },
    {
      kind: 'text',
      text: `Despite the pure desire for assistance that had founded this settlement, nowhere can remain untainted, and those with dark intent have wormed their way in. Keeping a much closer eye on your surroundings, you head further into the city.`,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'tradeHubFirstEntered',
    },
  ],
};

export const tradeHubFirstEnterEventTrigger: TriggeredEvent = {
  event: tradeHubFirstEnterEvent,
  name: 'tradeHubFirstEnterEvent',
  trigger: '1',
  screens: ['location'],
  locations: [rogueTradeHubName],
};
