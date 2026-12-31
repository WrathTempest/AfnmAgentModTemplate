/** Extra scale applied to background images to allow parallax drift without showing edges. */
export const BG_SCALE = 1.02;
export const BG_SIZE = `${BG_SCALE * 100}%`;
export const BG_OFFSET = `-${((BG_SCALE - 1) / 2) * 100}%`;

/** Maximum pixel drift in each direction during parallax movement. Must stay within the BG_SCALE margin. */
export const BG_MAX_DRIFT = 4;
