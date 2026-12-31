import { Box } from '@mui/material';
import { useSelector } from 'react-redux';
import { auctionEquipmentMerchant } from '../../data/auction/characters/equipmentMerchant';
import { auctionMerchant } from '../../data/auction/characters/merchant';
import type { RootState } from '../../store';
import type { AuctionCharacterData, Speech } from '../../types/auction';
import { getItemDesire } from '../../util/getItemDesire';
import { t, tr } from '../../util/translation';
import { AuctionBox } from './AuctionBox';

const merchantSpeechContexts = new Map<string, string>([
  [auctionMerchant.name, 'auctionMerchant'],
  [auctionEquipmentMerchant.name, 'auctionEquipmentMerchant'],
]);

function getAuctionSpeech({ character, speech }: AuctionCharacterData): Speech | undefined {
  if (!speech || typeof speech.text !== 'string') return speech;
  const context = merchantSpeechContexts.get(character.name);
  if (!context) return speech;

  let field: 'bid' | 'bowOut';
  if (character.bid.includes(speech.text)) field = 'bid';
  else if (character.bowOut.includes(speech.text)) field = 'bowOut';
  else return speech;

  return { ...speech, text: tr(speech.text, undefined, `${context}.${field}`) };
}

interface CharacterComponentProps {
  index: number;
  setBoxPos: (index: number, pos: DOMRect) => void;
  markDesire: boolean;
}

export const CharacterComponent: React.FC<CharacterComponentProps> = (props) => {
  const auctionCharacter = useSelector(
    (state: RootState) => state.auction.auction!.characters[props.index],
  );
  const inBidding = useSelector((state: RootState) => state.auction.characterIn[props.index]);

  const currentItem = useSelector(
    (state: RootState) => state.auction.auction!.items[state.auction.itemIndex],
  );

  const getTopMargin = () => {
    if (props.index === 0 || props.index === 5) {
      return '80px';
    } else if (props.index === 1 || props.index === 4) {
      return '45px';
    } else {
      return '20px';
    }
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        position: 'relative',
        mt: getTopMargin(),
      }}
    >
      <AuctionBox
        image={auctionCharacter.character.image}
        name={t(auctionCharacter.character.displayName ?? auctionCharacter.character.name)}
        allegiance={auctionCharacter.character.allegiance}
        inBidding={inBidding}
        funds={auctionCharacter.remainingFunds / auctionCharacter.startFunds}
        desire={getItemDesire(auctionCharacter, currentItem)}
        boxIndex={props.index + 1}
        setBoxPos={props.setBoxPos}
        speech={getAuctionSpeech(auctionCharacter)}
        markDesire={props.markDesire}
      />
    </Box>
  );
};
