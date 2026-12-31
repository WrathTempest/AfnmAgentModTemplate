import React from 'react';
import useEventData from './useEventData';
import { completeOreExtractor } from '../../store/slices/event/eventSlice';
import { markChamberExtracting } from '../../store/slices/mineSlice';
import { getActiveMineConfig } from '../../util/getActiveMineConfig';
import { OreExtractorItem } from '../../types/item';
import { OreExtractorPickerDialog } from '../mine/OreExtractorPickerDialog';

const EventOreExtractorComponent: React.FC = () => {
  const { dispatch, currentStep, eventData, playSfx } = useEventData();

  if (currentStep?.kind !== 'oreExtractor') {
    return null;
  }

  const veinRealm = currentStep.realm;
  const ore = currentStep.ore;

  const mineLocation = eventData.gameEvent?.location;
  const mineId = mineLocation ? getActiveMineConfig(mineLocation)?.id : undefined;
  const chamberKey = eventData.sourceChamber;

  const install = (extractor: OreExtractorItem) => {
    if (mineId && chamberKey) {
      dispatch(
        markChamberExtracting({
          mineId,
          key: chamberKey,
          ore,
          ratePerMonth: extractor.extractionSpeed,
          extractorName: extractor.name,
        }),
      );
    }
    playSfx('Dig');
    dispatch(completeOreExtractor(extractor.name));
  };

  const refuse = () => {
    playSfx('Cancel');
    dispatch(completeOreExtractor(null));
  };

  return (
    <OreExtractorPickerDialog ore={ore} realm={veinRealm} onInstall={install} onClose={refuse} />
  );
};

export default EventOreExtractorComponent;
