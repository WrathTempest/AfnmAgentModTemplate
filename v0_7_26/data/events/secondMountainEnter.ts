import { GameEvent, TriggeredEvent } from '../../types/event';
import { needleFairy } from '../characters/needleFairy';
import { heartFiber } from '../items/treasure/heartFiber';
import { secondMountainName } from '../locations/locationNames';
import { needleFairyHuntQuest } from '../quests/needleFairyHuntQuest';
import { needleFairyUnlocked } from '../quests/questFlags';

const secondMountainEnterEvent: GameEvent = {
  location: secondMountainName,
  steps: [
    {
      kind: 'text',
      text: "You've been climbing the slopes of the Second Mountain for nearly an hour, following the trail the disciples at the base pointed you towards, before a commotion stops you in your tracks. A shout cuts through the silence, followed by the breaking of branches that steadily moves closer.",
    },
    {
      kind: 'text',
      text: 'Then, suddenly, a figure bursts out of the undergrowth. It looks like a woman, but made from cloth, billowing and shifting in strange, unsettling ways. Before you can react, it is off back into the trees. Moments later, a beautiful and voluptuous woman walks out and stops on the path ahead of you.',
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'weary',
      text: `"Well, there goes another. Such a shame." She lets out a sigh, then turns towards to face you. "You, disciple, why did you not stop it? That's what you disciples do, is it not?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Stop what?"`,
          children: [],
        },
        {
          text: `"How could I have stopped it?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      text: `"That was one of my experiments that just ran past you, a little work on imbuing life into fabric that I've been working on for a while now. They have a tendency to... run off, and I have an open bounty out on their ${heartFiber.name}s. I will reward any disciple who brings them back with teaching and sect favour."`,
    },
    {
      kind: 'quest',
      quest: needleFairyHuntQuest.name,
    },
    {
      kind: 'flag',
      flag: needleFairyUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'secondMountainEnter',
    },
    {
      kind: 'speech',
      character: needleFairy.name,
      pose: 'weary',
      text: `"So, uh, get to it. Come find me once you've tracked it down." She waves dismissively, then simply... vanishes.`,
    },
  ],
};

export const secondMountainEnterEventTrigger: TriggeredEvent = {
  event: secondMountainEnterEvent,
  name: 'secondMountainEnterEvent',
  trigger: 'realm < pillarCreation',
  screens: ['location'],
  locations: [secondMountainName],
};
