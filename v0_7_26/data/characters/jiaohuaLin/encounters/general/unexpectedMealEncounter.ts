import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import {
  jiaohuaLinName,
  jiaohuaLinFriendsUnlocked,
  jiaohuaLinConfidantUnlocked,
  jiaohuaLinPathSelected,
} from '../../jiaohuaLinFlags';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;

export const unexpectedMealEncounter: CharacterEncounter = {
  id: 'jiaohuaLinUnexpectedMeal',
  condition: `1`,
  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `The smell reaches you before you turn the corner. Roasted pork and scallion oil, thick enough to taste on the back of your tongue. A street vendor has set up a pair of low tables under an awning near the market junction, and Jiaohua sits at the far one with a clay bowl in front of her, chopsticks resting across the rim.`,
    },
    {
      kind: 'text',
      text: `A second bowl sits across the table, still covered. Steam leaks from under the lid. The vendor's wife sets down a pot of tea between the two bowls and retreats behind the counter. Jiaohua has not touched her own food yet.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinPathSelected} >= 1 && ${devotedPath}`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `She looks up from her bowl. "Sit! I ordered for you when I saw you crossing the square. It is getting cold."`,
            },
            {
              kind: 'text',
              text: `You sit. She lifts the lid off your bowl for you and pushes it across the table, then pours your tea before her own. Her hand finds your knee under the table and stays there.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"Eat. I have an hour before my next appointment, and you are spending it here with me." She breaks a steamed bun in half and sets the larger piece on the edge of your bowl. "The vendor knows not to rush me, {forename}. No one does."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinPathSelected} >= 1 && ${defiantPath}`,
          children: [
            {
              kind: 'text',
              text: `She spots you and her chopsticks pause over her bowl. She glances at the second serving, then back at you, and sets her chopsticks down.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `"The vendor's wife made a second bowl. I did not correct her." She pushes the covered bowl toward your side of the table. "Sit, if you want. I was not sure you would come this way today."`,
            },
            {
              kind: 'text',
              text: `You sit and lift the lid, and the smell of dark soy and ginger rises from the broth, the pork cut thick in the bowl. She picks her own chopsticks back up once you start eating.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"The noodles here are hand-pulled. Better than the sect kitchens." She refills the teacup nearest to you before touching her own. "I found this place last year. I have been meaning to bring you here, {forename}."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinPathSelected} >= 1`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `"Good timing. I was about to send someone." She lifts the lid off the second bowl and steam rises between you, thick with the smell of dark vinegar. "The vendor's wife gave me extra portions. Eat before the next meeting."`,
            },
            {
              kind: 'text',
              text: `You settle across from her. She pours tea for both of you, her wrist turning in short, precise arcs.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"I found this place two years ago. The pork here is raised on qi-enriched grain. You can taste the difference." She lifts her bowl and drinks from the rim. "We have forty minutes, {forename}."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinConfidantUnlocked} >= 1`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `She spots you and gestures at the bench with her chopsticks. "Oh, {forename}! I have twenty minutes before my next meeting. Sit." She slides the second bowl across. "I ordered extra by accident. The portions here are larger than I remembered."`,
            },
            {
              kind: 'text',
              text: `The broth is thick and fragrant. She has already started on hers, eating without ceremony, chopsticks moving between the bowl and a small plate of pickled vegetables.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"The noodles are passable and the tea is free with a meal, which is the important part." She refills her cup from the pot. "There is a second set of chopsticks in the basket behind you, {forename}."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `She looks up from her bowl and her face brightens. "{forename}! There is a seat, if you want it." She taps the lid of the second bowl with one chopstick. "The vendor made too much. It will go to waste otherwise."`,
            },
            {
              kind: 'text',
              text: `You sit and wrap your hands around the bowl, the clay hot against your palms, while she returns to her own food in silence and the vendor's wife refills the tea pot without being asked.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `"The pork is decent. The pickles are better." She pushes the small plate toward the center of the table. "Help yourself."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `She glances up when you pass, chopsticks pausing over her bowl, the second serving still covered and untouched across from her.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"Oh, are you eating? There is space!" She gestures at the empty bench. "The vendor overestimated my appetite."`,
            },
            {
              kind: 'text',
              text: `You sit and she nods once before returning to her food. The two of you eat without speaking, the broth good, the tea hot, and Jiaohua content to let the silence hold.`,
            },
          ],
        },
      ],
    },
  ],
};
