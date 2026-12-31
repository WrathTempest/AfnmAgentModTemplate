import { describe, expect, it } from 'vitest';

import {
  jadeSerpentSectName,
  liangTiaoVillageName,
  shenTianCourtName,
} from '../data/locations/locationNames';
import { demonicStronghold } from '../data/locations/pillarCreation/demonicStronghold';
import {
  demonicStrongholdCaptured,
  strongholdBranchEstablished,
  strongholdDiscovered,
} from '../data/quests/demonicStrongholdFlags';
import type { GameLocation, HouseBuilding, LocationBuilding } from '../types/location';
import { getUnlockedOmniDestinations } from './getUnlockedOmniDestinations';

const makeHouse = (unlockCondition = '1'): HouseBuilding => ({
  kind: 'house',
  houseDef: {} as HouseBuilding['houseDef'],
  unlockCondition,
});

const makeLocation = (name: string, buildings: LocationBuilding[] = []): GameLocation =>
  ({
    name,
    buildings,
  }) as unknown as GameLocation;

describe('getUnlockedOmniDestinations', () => {
  it.each([0, 1, 2])('evaluates a location-defined seal condition (progress: %s)', (progress) => {
    const location: GameLocation = {
      ...makeLocation(shenTianCourtName),
      omniSealCondition: 'terraceProgress >= 2',
    };

    expect(getUnlockedOmniDestinations([location], { terraceProgress: progress })).toEqual(
      progress >= 2 ? [location] : [],
    );
  });

  it.each([0, 1])(
    'excludes the stronghold before its terrace is restored (captured: %s)',
    (captured) => {
      const stronghold = demonicStronghold;

      expect(
        getUnlockedOmniDestinations([stronghold], {
          [strongholdDiscovered]: 1,
          [demonicStrongholdCaptured]: captured,
        }),
      ).toEqual([]);
    },
  );

  it('includes the stronghold once its transport terrace is restored', () => {
    const stronghold = demonicStronghold;

    expect(
      getUnlockedOmniDestinations([stronghold], {
        [strongholdDiscovered]: 1,
        [demonicStrongholdCaptured]: 1,
        [strongholdBranchEstablished]: 1,
      }),
    ).toEqual([stronghold]);
  });

  it('includes a transport-seal location with an unlocked house', () => {
    const liangTiao = makeLocation(liangTiaoVillageName, [makeHouse('1')]);

    const result = getUnlockedOmniDestinations([liangTiao], {});

    expect(result.map((location) => location.name)).toContain(liangTiaoVillageName);
  });

  it('excludes a transport-seal location whose house is locked', () => {
    const liangTiao = makeLocation(liangTiaoVillageName, [makeHouse('0')]);

    const result = getUnlockedOmniDestinations([liangTiao], {});

    expect(result.map((location) => location.name)).not.toContain(liangTiaoVillageName);
  });

  it('includes a transport-seal location without a house even when location has no house', () => {
    const jadeSerpent = makeLocation(jadeSerpentSectName, [{ kind: 'market' } as LocationBuilding]);

    const result = getUnlockedOmniDestinations([jadeSerpent], {});

    expect(result.map((location) => location.name)).toContain(jadeSerpentSectName);
  });

  it('includes the gilded seal destination via the gilded transport seal', () => {
    const shenTianCourt = makeLocation(shenTianCourtName);

    const result = getUnlockedOmniDestinations([shenTianCourt], {});

    expect(result.map((location) => location.name)).toContain(shenTianCourtName);
  });

  it('excludes locations that have no transport seal', () => {
    const noSealLocation = makeLocation('Some Other Settlement');

    const result = getUnlockedOmniDestinations([noSealLocation], {});

    expect(result.map((location) => location.name)).not.toContain('Some Other Settlement');
  });
});
