import {
  useCallback,
  useState,
} from "react";

export const useAnalyticsChartSeries = <
  T extends string,
>(
  seriesKeys: readonly T[],
) => {
  const [hiddenSeries, setHiddenSeries] =
    useState<T[]>([]);

  const visibleSeries = seriesKeys.filter(
    (key) => !hiddenSeries.includes(key),
  );

  const isSeriesVisible = useCallback(
    (key: T): boolean => {
      return !hiddenSeries.includes(key);
    },
    [hiddenSeries],
  );

  const toggleSeries = useCallback(
    (key: T) => {
      if (!seriesKeys.includes(key)) {
        return;
      }

      setHiddenSeries((previous) => {
        if (previous.includes(key)) {
          return previous.filter(
            (item) => item !== key,
          );
        }

        const visibleCount = seriesKeys.filter(
          (item) => !previous.includes(item),
        ).length;

        // Always keep at least one series visible.
        if (visibleCount <= 1) {
          return previous;
        }

        return [...previous, key];
      });
    },
    [seriesKeys],
  );

  const resetSeries = useCallback(() => {
    setHiddenSeries([]);
  }, []);

  const showOnlySeries = useCallback(
    (key: T) => {
      if (!seriesKeys.includes(key)) {
        return;
      }

      setHiddenSeries(
        seriesKeys.filter(
          (item) => item !== key,
        ),
      );
    },
    [seriesKeys],
  );

  return {
    hiddenSeries,
    visibleSeries,

    isSeriesVisible,
    toggleSeries,
    resetSeries,
    showOnlySeries,

    hasHiddenSeries: hiddenSeries.length > 0,
  };
};