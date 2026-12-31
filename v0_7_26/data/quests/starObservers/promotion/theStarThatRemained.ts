import { EnemyEntity, Quest } from '../../../../types';
import { applyLocalMapModifier, frenziedModifier } from '../../../../util/localMapModifiers';
import { astronomerJiaName } from '../../../characters/characterNames';
import { genericFemaleCultivator2 } from '../../../characters/genericFemaleCultivator';
import { star6 } from '../../../fallenStar/star6';
import { observerRecipes } from '../../../flags/guildFlags';
import {
  fallingStarObservatoryName,
  researchCampName,
  starObserversName,
} from '../../../locations/locationNames';
import { lfPrismaticComet } from '../../../monsters/fallenStar/lfPrismaticComet';
import { lfStellarFragment } from '../../../monsters/fallenStar/lfStellarFragment';

const createFadingBeast = (enemy: EnemyEntity): EnemyEntity => {
  return applyLocalMapModifier(enemy, frenziedModifier);
};

const fadingFragment = createFadingBeast(lfStellarFragment);
const fadingComet = createFadingBeast(lfPrismaticComet);

export const theStarThatRemained: Quest = {
  name: 'The Star That Remained',
  description: `A ${star6.name} in the Northern Wastes has persisted after being raided to its final fragments. Investigate it before it disappears.`,
  category: 'guild',
  guild: starObserversName,
  steps: [
    {
      kind: 'event',
      hint: `Meet the Observers at the ${researchCampName}.`,
      event: {
        location: researchCampName,
        steps: [
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            pose: 'bowing',
            text: `An Observer with a long-handled hammer strapped across her back waits at the edge of the camp. She bows when you approach. "Senior {forename}. I am assigned to the <name>${star6.name}</name> you came to inspect. The impact site is deep in the wastes. I will guide you from here."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Lead the way"',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You follow the Observer between ridges of broken stone until the Research Camp disappears behind you. Farther into the wastes, the ground turns black and glassy beneath your feet. The impact tore a crater across the floor of an entire valley, collapsing its walls and throwing slabs of stone high along the rim.',
          },
          { kind: 'pose', character: genericFemaleCultivator2.name, pose: 'worried' },
          {
            kind: 'text',
            text: 'You descend into the crater. Several Observers stand at its centre beside empty elixir cases and broken tools. The star they surround has been reduced to a ragged mass of dark, translucent material no higher than your knee.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            text: 'The Observer points to a row of fresh breaks along the remnant. "No matter what we do it refuses to break. We are far past our official supply of elixirs and yet..."',
          },
          {
            kind: 'text',
            text: 'A bright seam opens through the remnant. With a bright flash of discharging qi two shapes pull themselves from the translucent material, shedding flakes that vanish before they touch the ground.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            pose: 'shouting',
            text: '"Star beasts! Back back!" She shouts, sending a wave of movement through the others. "Senior! Please handle them!"',
          },
          {
            kind: 'text',
            text: 'You turn and face the beasts. They look... strange. Jittering and with fractures crisscrossing their bodies. They will break down soon. But, until that time, they will be a deadly threat. One you can put down.',
          },
          {
            kind: 'combat',
            enemies: [fadingFragment, fadingComet],
            victory: [],
            defeat: [
              {
                kind: 'text',
                text: 'The creatures drive you back across the crater. Two Observers drag you beyond their reach while the others close around the remnant and cover your retreat.',
              },
              {
                kind: 'exit',
                preventQuestStepCompletion: true,
              },
            ],
          },
          { kind: 'pose', character: genericFemaleCultivator2.name, pose: 'worried' },
          {
            kind: 'text',
            text: 'When the final beast falls you see the observers tentatively moving back into the crater. They each bow to you, then turn to collecting their discarded tools.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            pose: 'bowing',
            text: '"Thank you, Senior. Maybe now we can clear this thing fully." She turns to her companions. "Come on, lets seal this seam."',
          },
          {
            kind: 'text',
            text: 'As they surround the core once more, you feel something. A resonance, or an echo. Something that calls to you. Stepping forward, you raise a hand.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Wait. Leave it exposed"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            text: '"Senior?"',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Hand me one of those vials"',
                children: [],
              },
            ],
          },
          { kind: 'pose', character: genericFemaleCultivator2.name, pose: 'offering' },
          {
            kind: 'text',
            text: 'You take the open bottle from the Observer and pour a thin stream of condensed qi over the core. It fizzles, and the surface melts away. Beneath... is something else.',
          },
          {
            kind: 'text',
            text: 'A swirling chaotic mass, filled with ever shifting light. It draws your gaze deeper, and you can start to make out shapes. Clouds, water, continents, life. Each is but a fleeting impression. A distorted fragment of reality that instantly collapses once more.',
          },
          {
            kind: 'text',
            text: "Then, within, you see more. There's a pattern to the images. Each coming from a distinct fragment, forced together and overlapping one another, as if two paintings drawn onto the same canvas. A distortion of so many other places, crushed into a single object and spat out by the heavens.",
          },
          {
            kind: 'text',
            text: 'This must be what the fallen stars truely are. The discarded dregs of another reality.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            pose: 'worried',
            text: '"Senior, are you alright?" The voice breaks you from your reverie. You dump the rest of the vial over the core, dimming its light once more.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Block off the area and wait it out. The world\'s qi will dispose of it eventually"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            pose: 'bowing',
            text: 'She gives you a deep bow. "As you wish, Senior. May the heavens smile on you."',
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: `Take your findings to the Fallen Star Archives at the ${fallingStarObservatoryName}.`,
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'speech',
            character: astronomerJiaName,
            text: 'Jia closes the volume before him when you enter the Fallen Star Archives. "Senior {forename}. What a pleasure. I hear you\'ve been helping us quite a bit recently."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"I wanted to do some research"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            pose: 'smiling',
            text: '"The archives are yours, as always."',
          },
          {
            kind: 'text',
            text: 'Nodding to him, you turn to the rows of books. With a careful eye, you begin scanning for any mention of what you saw. It takes a while, but eventually you find it. In the older tomes, similar accounts.',
          },
          {
            kind: 'text',
            text: '<i>Factured realities, remnants of broken universes. This is what the firmament uses as its weapons. There is no design in this. No malice. We are like the torch in the dark, drawing the night-fliers to us in their hundreds. The longer we blaze without a cover, the more bodies we find burning within our confines. I fear that eventually the press will grow so strong we cannot withstand it any more.</i>',
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            pose: 'smiling',
            text: '"That\'s quite the expression you have on your face." A voice says from over your shoulder. "Did you find something concerning?"',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"I think fallen stars are fragments of other realities"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            text: '"Other realities? That is interesting." He says, tapping his chin. "I think that\'s worth further investigation. Maybe we can even make more effective elixirs for clearing them."',
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            pose: 'smiling',
            text: '"Once again, thank you {forename}. Without your efforts the Observers would be a shadow of our current might. There is no further official rank to give you, but regardless I name you <name>Linghe\'s Watcher</name>."',
          },

          {
            kind: 'advanceGuildRank',
            guild: starObserversName,
          },
          {
            kind: 'flag',
            flag: observerRecipes,
            value: `${observerRecipes} + 1`,
            global: true,
          },
          {
            kind: 'speech',
            character: astronomerJiaName,
            text: '"I\'ll look into what you brought me. Good luck, {forename}"',
          },
        ],
      },
    },
  ],
  rewards: [],
};
