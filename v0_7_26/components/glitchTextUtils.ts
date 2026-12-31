export const GLITCH_SYMBOLS = [...'!@#$%^&*()_+-=[]{};:,.?/~|£'];

export const getDifferentGlitchSymbol = (
  current: string,
  random: () => number = Math.random,
): string => {
  const available = GLITCH_SYMBOLS.filter((symbol) => symbol !== current);
  return available[Math.floor(random() * available.length)];
};
