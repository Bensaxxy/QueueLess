export const combineSessionSignals = (
  signals: readonly AbortSignal[],
): AbortSignal => {
  if (signals.length === 1) {
    return signals[0];
  }

  return AbortSignal.any([...signals]);
};
