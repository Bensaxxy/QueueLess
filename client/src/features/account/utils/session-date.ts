
export const formatSessionDate = (
  value: string
): string => {
  const date = new Date(value);

  if (
    Number.isNaN(date.getTime())
  ) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat(
    "en",
    {
      day: "numeric",

      month: "short",

      year: "numeric",

      hour: "numeric",

      minute: "2-digit",
    }
  ).format(date);
};

export const formatSessionActivity = (
  value: string
): string => {
  const date = new Date(value);

  if (
    Number.isNaN(date.getTime())
  ) {
    return "Activity unavailable";
  }

  const difference = Math.max(
    0,
    Date.now() - date.getTime()
  );

  const minutes = Math.floor(
    difference / 60_000
  );

  const hours = Math.floor(
    minutes / 60
  );

  const days = Math.floor(
    hours / 24
  );

  if (minutes < 1) {
    return "Recorded just now";
  }

  if (minutes < 60) {
    return `Last recorded ${minutes} ${
      minutes === 1
        ? "minute"
        : "minutes"
    } ago`;
  }

  if (hours < 24) {
    return `Last recorded ${hours} ${
      hours === 1
        ? "hour"
        : "hours"
    } ago`;
  }

  if (days < 30) {
    return `Last recorded ${days} ${
      days === 1
        ? "day"
        : "days"
    } ago`;
  }

  return `Last recorded ${formatSessionDate(
    value
  )}`;
};
