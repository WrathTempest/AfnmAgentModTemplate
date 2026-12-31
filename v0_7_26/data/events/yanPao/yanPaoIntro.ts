import { GameEvent, TriggeredEvent } from '../../../types';
import { yanPao } from '../../characters/yanPao';
import {
  deepHeianForestName,
  gaoyuPlateauName,
  jingdiRiseName,
  refuseShowerName,
  sinnersPitName,
  spiritWellName,
  theAscentName,
  valleyOfHungrySoulsName,
} from '../../locations/locationNames';

export const yanPaoIntroEvent: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: `A loud bang suddenly captures your attention. Just up ahead, in a hollow in the rocks, a quick rattling string of smaller pops follows another boom that splits the air. Pale yellow smoke twists up over the ridge and the wind catches it, dragging a sharp bite of sulphur into your nose.`,
    },
    {
      kind: 'text',
      text: `You climb toward the smoke and find a young woman crouched in a shallow blast pit. Her sleeves are rolled past her elbows and both forearms are freckled black with old burn marks. A half-built clay jar sits in her lap with a length of fuse threaded through the wax cap, and another like it hisses between two flat stones in front of her, the fuse burning down toward its wax.`,
    },
    {
      kind: 'speech',
      character: yanPao.name,
      pose: 'smiling',
      text: `She is counting under her breath, fingers drumming on the side of the jar in her lap. "Three, two, one, oh wait for it wait for it..."`,
    },
    {
      kind: 'text',
      text: `The jar between the stones bursts in a clean white flash. The crack of it slams against your chest, and a wash of heat passes across your face as pebbles ping off your shins. She throws both arms up and shrieks at the sky, then her head whips around toward you, arms still raised.`,
    },
    {
      kind: 'speech',
      character: yanPao.name,
      text: `"You saw that. Tell me you saw that. Third casing iteration, the burn was even, the fragments were even, the pitch was exactly where I wanted it." She vaults out of the blast pit toward you in two long strides. "Hello. Hi. I am Yan Pao. Who are you?"`,
    },
    {
      kind: 'speech',
      character: yanPao.name,
      pose: 'smiling',
      text: `Her eyes drop to your storage ring, then your belt, then the calluses across your knuckles. "You craft. You have alchemist hands." She is grinning at you. "Please tell me you are an alchemist. I would kill for a real conversation."`,
    },
    {
      kind: 'flag',
      flag: 'yanPaoMet',
      value: `1`,
      global: true,
    },
    {
      kind: 'speech',
      character: yanPao.name,
      text: `She drags her pack between you and flips the top open. The smell of sulphur and rendered fat rolls out, and a thin curl of smoke rises from one corner of it. "I sell what I make. The pieces that survive testing. If you want something that goes boom on your enemies, find me out here. I am always out here."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Take a look at her wares.`,
          children: [
            {
              kind: 'updateCharacterDefinition',
              character: yanPao.name,
            },
            {
              kind: 'tradeWithCharacter',
              character: yanPao.name,
            },
            {
              kind: 'speech',
              character: yanPao.name,
              pose: 'weary',
              text: `"If you are ever interested in more things that go boom, come find me. I will be wherever the corpses are freshest." She tilts her head and grimaces. "That sounded better in my head."`,
            },
          ],
        },
        {
          text: `Move on.`,
          children: [
            {
              kind: 'speech',
              character: yanPao.name,
              pose: 'weary',
              text: `"Suit yourself. If you change your mind, I will be wherever the corpses are freshest." She tilts her head and grimaces. "That sounded better in my head."`,
            },
          ],
        },
      ],
    },
  ],
};

export const yanPaoIntro: TriggeredEvent = {
  event: yanPaoIntroEvent,
  name: 'yanPaoIntro',
  trigger: `(craftskill > 50) && (yanPaoMet == 0)`,
  triggerChance: 0.3,
  screens: ['location'],
  locations: [
    deepHeianForestName,
    spiritWellName,
    gaoyuPlateauName,
    valleyOfHungrySoulsName,
    refuseShowerName,
    sinnersPitName,
    theAscentName,
    jingdiRiseName,
  ],
};
