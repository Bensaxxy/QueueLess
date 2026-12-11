import { useCallback, useEffect, useState } from "react";

export const useCountdown = (initialSeconds = 0) => {
  const [endTime, setEndTime] = useState(
    () => Date.now() + initialSeconds * 1000,
  );

  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    const updateCountdown = () => {
      const remainingSeconds = Math.max(
        0,

        Math.ceil((endTime - Date.now()) / 1000),
      );

      setSeconds(remainingSeconds);
    };

    updateCountdown();

    const interval = window.setInterval(
      updateCountdown,

      250,
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [endTime]);

  const start = useCallback(
    (duration: number) => {
      const safeDuration = Math.max(
        0,

        Math.ceil(duration),
      );

      setSeconds(safeDuration);

      setEndTime(Date.now() + safeDuration * 1000);
    },

    [],
  );

  const reset = useCallback(() => {
    setEndTime(0);

    setSeconds(0);
  }, []);

  return {
    seconds,

    isRunning: seconds > 0,

    start,

    reset,
  };
};
