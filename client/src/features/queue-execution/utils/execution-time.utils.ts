const MILLISECONDS_PER_SECOND = 1_000;

const SECONDS_PER_MINUTE = 60;

const SECONDS_PER_HOUR = 3_600;

export const getElapsedSeconds = (
  startedAt: string | null | undefined,
  now: number = Date.now(),
): number | null => {
  if (!startedAt || !Number.isFinite(now)) {
    return null;
  }

  const timestamp = Date.parse(startedAt);

  if (!Number.isFinite(timestamp)) {
    return null;
  }

  return Math.max(0, Math.floor((now - timestamp) / MILLISECONDS_PER_SECOND));
};

export const formatElapsedTime = (totalSeconds: number | null): string => {
  if (totalSeconds === null || !Number.isFinite(totalSeconds)) {
    return "--:--";
  }

  const safeSeconds = Math.max(0, Math.floor(totalSeconds));

  const hours = Math.floor(safeSeconds / SECONDS_PER_HOUR);

  const minutes = Math.floor(
    (safeSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE,
  );

  const seconds = safeSeconds % SECONDS_PER_MINUTE;

  const formattedMinutes = String(minutes).padStart(2, "0");

  const formattedSeconds = String(seconds).padStart(2, "0");

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${formattedMinutes}:${formattedSeconds}`;
  }

  return `${formattedMinutes}:${formattedSeconds}`;
};

export const formatReadableElapsedTime = (totalSeconds: number): string => {
  if (!Number.isFinite(totalSeconds)) {
    return "Unavailable";
  }

  const safeSeconds = Math.max(0, Math.floor(totalSeconds));

  if (safeSeconds < 60) {
    return `${safeSeconds} sec`;
  }

  const hours = Math.floor(safeSeconds / SECONDS_PER_HOUR);

  const minutes = Math.floor(
    (safeSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE,
  );

  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours} hr ${minutes} min` : `${hours} hr`;
  }

  return seconds > 0 ? `${minutes} min ${seconds} sec` : `${minutes} min`;
};

export const formatExecutionDateTime = (
  value: string | null | undefined,
): string => {
  if (!value) {
    return "Unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export interface ServiceProgress {
  estimatedSeconds: number;

  elapsedSeconds: number;

  remainingSeconds: number;

  overrunSeconds: number;

  percentage: number;

  isOverrun: boolean;

  hasReachedEstimate: boolean;
}

export const getServiceProgress = (
  elapsedSeconds: number,
  estimatedDurationMinutes: number,
): ServiceProgress | null => {
  if (
    !Number.isFinite(elapsedSeconds) ||
    elapsedSeconds < 0 ||
    !Number.isFinite(estimatedDurationMinutes) ||
    estimatedDurationMinutes <= 0
  ) {
    return null;
  }

  const estimatedSeconds = estimatedDurationMinutes * SECONDS_PER_MINUTE;

  const remainingSeconds = Math.max(0, estimatedSeconds - elapsedSeconds);

  const overrunSeconds = Math.max(0, elapsedSeconds - estimatedSeconds);

  const percentage = Math.min(100, (elapsedSeconds / estimatedSeconds) * 100);

  return {
    estimatedSeconds,

    elapsedSeconds,

    remainingSeconds,

    overrunSeconds,

    percentage,

    isOverrun: overrunSeconds > 0,

    hasReachedEstimate: elapsedSeconds >= estimatedSeconds,
  };
};
