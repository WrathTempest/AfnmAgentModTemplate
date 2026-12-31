import { crops } from '../data/crops/crops';
import { Crop } from '../types/herbField';
import { CropReference } from '../types/reduxState';

/**
 * Looks up a crop by its reference (item name + realm)
 * @param cropRef The crop reference containing itemName and realm
 * @returns The crop data, or undefined if not found
 */
export function getCropByRef(cropRef: CropReference): Crop | undefined {
  if (!cropRef) {
    return undefined;
  }

  const realmCrops = crops[cropRef.realm];
  if (!realmCrops) return undefined;

  return realmCrops.find((c) => c.item === cropRef.itemName);
}

/**
 * Creates a crop reference from a crop object
 * @param crop The crop object
 * @param realm The realm this crop belongs to
 * @returns A crop reference
 */
export function createCropRef(crop: Crop, realm: string): CropReference {
  return {
    itemName: crop.item,
    realm: realm as CropReference['realm'],
  };
}
