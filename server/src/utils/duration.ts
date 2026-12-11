const DURATION_UNITS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
} as const;

type DurationUnit = keyof typeof DURATION_UNITS;

export const durationToMilliseconds = (duration: string): number => {
  const match = duration.match(/^([1-9]\d*)([smhd])$/);

  if (!match) {
    throw new Error(`Invalid duration format: ${duration}`);
  }

  const value = Number(match[1]);
  const unit = match[2] as DurationUnit;

  const milliseconds = value * DURATION_UNITS[unit];

  if (!Number.isSafeInteger(milliseconds)) {
    throw new Error("Duration exceeds the supported range");
  }

  return milliseconds;
};

export const durationToSeconds = (duration: string): number => {
  return durationToMilliseconds(duration) / 1000;
};
