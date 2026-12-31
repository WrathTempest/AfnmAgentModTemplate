export const getAudioLoopEnd = (buffer: Pick<AudioBuffer, 'length' | 'sampleRate'>): number => {
  // Chromium 152 converts loop seconds back to frames. Rounding past the buffer
  // end can leave it repeating the last render block (crbug.com/553218226).
  // Use the nearest preceding frame that survives that conversion exactly.
  let frames = buffer.length;
  while (frames > 0 && (frames / buffer.sampleRate) * buffer.sampleRate !== frames) {
    frames--;
  }
  return frames / buffer.sampleRate;
};
