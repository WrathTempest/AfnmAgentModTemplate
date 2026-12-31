import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { getRealmQi } from '../../../../util/getMaxQi';
import { feicuimanEgg } from '../../../items/treasure/feicuimanEgg';
import { lurkerTooth } from '../../../items/treasure/lurkerTooth';
import {
  ancestralBarrowsName,
  deepHeianForestName,
  lingyuMoorName,
} from '../../../locations/locationNames';
import { feicuiman } from '../../../monsters/bodyForging/feicuiman';
import { lingyuLurker } from '../../../monsters/bodyForging/lingyuLurker';
import { restlessAncestor } from '../../../monsters/bodyForging/restlessAncestor';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa1EarlyEncounters } from './aeiMa1EarlyEncounters';

export const aeiMa1MidEncounters: CharacterEncounter[] = [
  ...aeiMa1EarlyEncounters,

  //deep heian forest
  createCombatEvent(
    'fecuimanEgg',
    deepHeianForestName,
    [
      {
        kind: 'text',
        text: 'A voice calls to you as you weave through the trees of the forest.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}, how are you doing? You busy?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I am, sorry"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'shrugging',
                text: `"Shame. Another time then."`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            text: `"No, what's up?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"I'm not sure if you've been keeping track, but its ${feicuiman.name} egg laying season. The eggs sell for a crazy price back in town. I think I have a lead on a nest. Want to raid it with me?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'The sound of heavy wings buzzing catches your attention as Aei Ma leads you through the mists. Following the sound brings you to a large clearing, filled with a swarm of Feicuiman. At the center of the swarm is a clutch of eggs, the shapes of soon-to-hatch beasts shifting within.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Well, looks like we found the right place. Now, lets hit them before they can swarm!"`,
      },
    ],
    [feicuiman, feicuiman, feicuiman, feicuiman],
    [
      {
        kind: 'text',
        text: 'The final member of the mesmerizing beasts falls before you, and the clearing falls silent. You look over to Aei Ma, sharing a fierce smile, revelling in the giddy feeling of victory.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"What a fight! You were amazing {forename}, quite the dependable ally. Let's take the biggest two each, and smash the rest. No sense letting any more of the beasts out to harass the area."`,
      },
      {
        kind: 'addItem',
        item: { name: feicuimanEgg.name },
        amount: '2',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"I'm going to go sell this as soon as possible. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall beneath the vicious assault, only barely being saved by Aei Ma fending off the beasts and dragging you to safety.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),

  //lingyu moor
  createCombatEvent(
    'lurkerSwarm',
    lingyuMoorName,
    [
      {
        kind: 'text',
        text: 'You are walking through the moor when a familiar voice shouts out from behind you.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Lurker swarm, right side!" Aei Ma shouts, before skidding to a stop beside you. "Want to face them with me?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Here they come."`,
      },
    ],
    [lingyuLurker, lingyuLurker, lingyuLurker, lingyuLurker],
    [
      {
        kind: 'text',
        text: 'Beneath your combined assault the swarm is quickly wiped out.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `"Ha ha, we did it! {forename}, you are damned tough, I'm impressed. You can have the teeth, I hear the fetch a good price. I, however, have somewhere to be. See you around."`,
      },
      {
        kind: 'addItem',
        item: { name: lurkerTooth.name },
        amount: '3',
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall before the swarm, only barely saved by Aei Ma pulling you to safety. With a hail of searing light, she sends the stragglers fleeing back into the waters of the moor.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),

  // ancestral barrows
  createCombatEvent(
    'ancestorQiRoom',
    ancestralBarrowsName,
    [
      {
        kind: 'text',
        text: 'You are walking through the shrouded corridors of the ancestral barrows, when you round a corner and walk straight into another figure. Springing into an immediate combat stance, you barely hold yourself back as you recognise the bright red hair.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'startled',
        text: `"{forename}! You gave me quite the fright!" Aei Ma says, standing up and patting down her skirt. "But your presence may be of use. You feel that on the air?"`,
      },
      {
        kind: 'text',
        text: 'You raise your head, concentrating. After a moment, a sense of intense qi washes over you, faint but still pungent enough to make itself known.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `Aei Ma nods as she takes in the realisation dawning on your face. "Exactly. A natural qi treasure, ripe for the taking. Its close, I can smell it. Want to seek it out with me?"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You weave through the corridors, following the intensifying sense of qi, until you arrive at a broken door. The room within is lit with a sickly light, welling from a crack in the wall. Beside the crack stand a group of spectral figures, the restless souls of those buried in this place.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Looks like we aren't the only ones to find it. You take the two on the left, I'll take those on the right. On three. Two. One."`,
      },
    ],
    [alpha(restlessAncestor), alpha(restlessAncestor)],
    [
      {
        kind: 'text',
        text: 'When the last ancestor collapses into dust, you turn to find Aei Ma has similarly dealt with her opponents.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Looks like its all ours. Might as well get to absorbing the qi before we get more company."`,
      },
      {
        kind: 'qi',
        amount: '' + Math.floor(getRealmQi('bodyForging', 'Middle') * 0.75),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Oooh, that's a rush." Aei Ma says, shuddering. "Right, I'm going to go put this to use mastering my techniques. See you around."`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'You fall beneath the vicious assault, only barely being saved by Aei Ma fending off the beasts and dragging you to safety.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'stern',
        text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
      },
    ],
  ),
];
