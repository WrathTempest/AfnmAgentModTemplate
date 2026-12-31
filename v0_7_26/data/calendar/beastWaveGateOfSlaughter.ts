import type { CalendarEvent } from '../../types/calendar';
import { gatekeeper } from '../characters/gatekeeper';
import { gateOfSlaughterName } from '../locations/locationNames';

const beastWaveGateOfSlaughterSeen = 'beastWaveGateOfSlaughterSeen';

export const beastWaveGateOfSlaughter: CalendarEvent = {
  name: 'Beast Wave',
  condition: `${beastWaveGateOfSlaughterSeen} == 0`,
  year: 1066,
  month: 11,
  realm: 'coreFormation',
  event: {
    location: gateOfSlaughterName,
    steps: [
      {
        kind: 'text',
        text: '<b>Boom!</b>',
      },
      {
        kind: 'text',
        text: 'The crack of tens of thousands of artefacts, all unleashing at once, sends powerful shockwaves through the air. The qi around you surges into the bristling formation of weaponry, and they fire once more, a second volley that shakes the ground beneath your feet.',
      },
      {
        kind: 'speech',
        character: gatekeeper.name,
        pose: 'shouting',
        text: `"Come on, keep it steady!" The gatekeeper shouts from his position atop the wall. "Let not a single one approach! You know the drill, complete annihilation!"`,
      },
      {
        kind: 'text',
        text: 'Pressing forward and climbing up to the wall, you can gaze out at the barren landscape beyond. The corpses of the beasts are already piling up, and the blood that flows from them has turned the ground into a slick, crimson morass. Still, yet more clamber over their fallen brethren, their eyes wide and wild and filled with terrible hunger.',
      },
      {
        kind: 'speech',
        character: gatekeeper.name,
        pose: 'shouting',
        text: `"You! Get down from there!" The gatekeeper shouts, pointing at you. "You want to fight, go to the south side of the city!"`,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm < qiCondensation',
            children: [
              {
                kind: 'text',
                text: 'The gatekeeper points at the street below without looking at you a second time.',
              },
              {
                kind: 'speech',
                character: gatekeeper.name,
                text: `"South side. Don't go past the third marker." He says it at the wall, not at you, and is already moving on before the words have finished.`,
              },
            ],
          },
          {
            condition: 'realm == qiCondensation',
            children: [
              {
                kind: 'text',
                text: 'The gatekeeper looks you over once, automatic and quick.',
              },
              {
                kind: 'speech',
                character: gatekeeper.name,
                text: `"South side. Keep your head down." He turns back to the artefact crews. "Not a request."`,
              },
            ],
          },
          {
            condition: 'realm == pillarCreation',
            children: [
              {
                kind: 'text',
                text: 'The gatekeeper starts the command and stops himself, catching it as your cultivation registers.',
              },
              {
                kind: 'speech',
                character: gatekeeper.name,
                text: `"South side." A pause. "Or stay up here, if you prefer." He steps back from the edge to give you room. "Your call."`,
              },
            ],
          },
          {
            condition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'The gatekeeper goes quiet, holds your gaze, and takes a step back from the wall edge.',
              },
              {
                kind: 'speech',
                character: gatekeeper.name,
                pose: 'bowing',
                text: `"My apologies, senior. I didn't realize." He says it simply, without performance. "The wall is yours. All of it."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You don't need cultivators to fight the wave?"`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= pillarCreation',
                    children: [
                      {
                        kind: 'speech',
                        character: gatekeeper.name,
                        pose: 'stern',
                        text: `"As a rule, no. Most who come here overestimate themselves and end up causing more trouble than the beasts would." He glances at you sidelong. "That rule has exceptions."`,
                      },
                      {
                        kind: 'flag',
                        flag: beastWaveGateOfSlaughterSeen,
                        value: '1',
                        global: true,
                      },
                      {
                        kind: 'text',
                        text: 'You stay on the wall until the last of the beasts are cut down. When it is over, you climb down into a city that did not know you were there.',
                      },
                    ],
                  },
                  {
                    condition: 'realm < pillarCreation',
                    children: [
                      {
                        kind: 'speech',
                        character: gatekeeper.name,
                        pose: 'worried',
                        text: `"The risk is too much, if even a single beast gets through it could spell disaster for the city. There's just too many cultivators who overestimate their abilities." The man says, shaking his head. "So get back down there and let the guards do their job."`,
                      },
                      {
                        kind: 'flag',
                        flag: beastWaveGateOfSlaughterSeen,
                        value: '1',
                        global: true,
                      },
                      {
                        kind: 'text',
                        text: 'With no other choice, you clamber down from the wall, the retort of the artefacts firing again and again your only accompaniment.',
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
  recurrenceYears: 1,
};
