import { CharacterEncounter } from '../../../../../types/character';
import { jiaohuaLinName, jiaohuaLinFriendsUnlocked } from '../../jiaohuaLinFlags';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../../../../locations/locationNames';
import { traderIII } from '../../../traders/traderIII';

export const marketGossipEncounter: CharacterEncounter = {
  id: 'jiaohuaLinMarketGossip',
  condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You shoulder through the lower market, the clatter of bronze scales and vendor shouts pressing in from both sides. You are passing a tea stall when a pair of merchants at the counter fall silent mid-sentence. One sets his cup down. The other leans close, and his whisper carries over the noise of the crowd because he is bad at whispering.`,
    },
    {
      kind: 'speech',
      character: traderIII.name,
      text: `"...Lin's girl, the one with the silver pins. Seen with that outsider again near the tomb gate. Third time this week." He glances toward you and his voice drops, but not enough. "You do not get that kind of access to Lin property without giving something in return."`,
    },
    {
      kind: 'text',
      text: `The second merchant spots you first. His hand shoots to the first man's elbow, gripping hard, and both of them discover something fascinating in their teacups. The stall vendor wipes the counter in front of them with pointed focus.`,
    },
    {
      kind: 'text',
      text: `Jiaohua steps up beside you, the silver pin at her collar catching the market light as she tilts her head toward the tea stall, and the two merchants shrink lower over their cups.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smug',
      text: `She adjusts the pin at her collar without looking at either of them. "The short one is a reagent dealer who lost his Lin supply contract six months ago. Very bitter about it. The tall one buys Jinshu seconds and pretends he does not." Her mouth curves. "They have been talking about me since I cut the contract. It makes them feel important, so I let them."`,
    },
    {
      kind: 'text',
      text: `She walks you past the stall. The two merchants do not look up. The stall vendor bows as Jiaohua passes, low and automatic, and his rag makes three fast circles on the counter.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'serious',
      text: `"Let them talk, {forename}. If they are busy discussing me, they leave someone more vulnerable alone." She straightens the front of her robe and keeps walking. "Besides, they are not wrong about how often you are seen near Lin property. They are only wrong about why."`,
    },
  ],
};
