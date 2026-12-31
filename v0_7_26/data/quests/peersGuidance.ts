import { tr } from '../../util/translation';
import { Quest } from '../../types';
import { firstElderName } from '../characters/firstElder';
import { firstMountainName } from '../locations/locationNames';
import { peersMet } from './questFlags';

const PEERS_TO_SPEAK_TO = 5;

export const peersGuidance: Quest = {
  name: "Peer's Guidance",
  description: tr(
    'Tidao Feng has instructed you to seek guidance for your upcoming breakthrough to Meridian Opening, starting with the {char_firstElder} on {loc_firstMountain}.',
    { char_firstElder: firstElderName, loc_firstMountain: firstMountainName },
  ),
  category: 'main',
  steps: [
    {
      kind: 'condition',
      hint: 'Speak to your seniors and elders within the sect for guidance on breaking through to Meridian Opening.',
      completionCondition: `${peersMet} >= ${PEERS_TO_SPEAK_TO} || realm >= meridianOpening`,
      progressBar: {
        flag: peersMet,
        target: PEERS_TO_SPEAK_TO,
      },
    },
  ],
  rewards: [],
};
