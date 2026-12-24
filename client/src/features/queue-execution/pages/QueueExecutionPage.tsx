import { useEffect, useState } from "react";

import { useParams } from "react-router-dom";

import { useBusiness } from "../../business/hooks/useBusiness";
import CustomerRecords from "../components/CustomerRecords";
import { useQueueExecutionOverview } from "../hooks/useQueueExecutionOverview";

import QueueExecutionHeader from "../components/QueueExecutionHeader";

import QueueExecutionSkeleton from "../components/QueueExecutionSkeleton";

import QueueExecutionError from "../components/QueueExecutionError";

import QueueExecutionNotice from "../components/QueueExecutionNotice";

import QueueExecutionStatistics from "../components/QueueExecutionStatistics";

import QueueExecutionCapacity from "../components/QueueExecutionCapacity";

import CurrentCustomerCard from "../components/CurrentCustomerCard";

import NextCustomerCard from "../components/NextCustomerCard";

import {
  isExecutionDataStale,
  isPermanentExecutionError,
  isValidResourceId,
} from "../utils/queue-execution.utils";

export default function QueueExecutionPage() {
  const { queueId = "" } = useParams<{
    queueId: string;
  }>();

  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  const [now, setNow] = useState(() => Date.now());

  const businessQuery = useBusiness();

  const businessId = businessQuery.data?.id ?? "";

  const isValidQueueId = isValidResourceId(queueId);

  const overviewQuery = useQueueExecutionOverview(
    businessId,
    queueId,
    isValidQueueId && businessQuery.isSuccess,
  );

  // --------------------------------------------------
  // Network connection monitoring
  // --------------------------------------------------

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);

      setNow(Date.now());
    };

    const handleOffline = () => {
      setIsOnline(false);

      setNow(Date.now());
    };

    window.addEventListener("online", handleOnline);

    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);

      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // --------------------------------------------------
  // Data freshness timer
  // --------------------------------------------------

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 5_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        setNow(Date.now());
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // --------------------------------------------------
  // Invalid queue ID
  // --------------------------------------------------

  if (!isValidQueueId) {
    return <QueueExecutionError invalidQueueId />;
  }

  // --------------------------------------------------
  // Business loading
  // --------------------------------------------------

  if (businessQuery.isPending) {
    if (!isOnline) {
      return (
        <QueueExecutionError
          isOnline={false}
          onRetry={() => void businessQuery.refetch()}
        />
      );
    }

    return <QueueExecutionSkeleton />;
  }

  // --------------------------------------------------
  // Business error
  // --------------------------------------------------

  if (businessQuery.isError) {
    return (
      <QueueExecutionError
        error={businessQuery.error}
        isFetching={businessQuery.isFetching}
        isOnline={isOnline}
        onRetry={() => void businessQuery.refetch()}
      />
    );
  }

  if (!isValidResourceId(businessId)) {
    return <QueueExecutionError />;
  }

  // --------------------------------------------------
  // Permanent overview errors
  // --------------------------------------------------

  if (overviewQuery.isError && isPermanentExecutionError(overviewQuery.error)) {
    return (
      <QueueExecutionError error={overviewQuery.error} isOnline={isOnline} />
    );
  }

  // --------------------------------------------------
  // Initial loading
  // --------------------------------------------------

  if (overviewQuery.isPending && !overviewQuery.data) {
    if (!isOnline) {
      return (
        <QueueExecutionError
          isOnline={false}
          onRetry={() => void overviewQuery.refetch()}
        />
      );
    }

    return <QueueExecutionSkeleton />;
  }

  // --------------------------------------------------
  // Initial request failure
  // --------------------------------------------------

  if (!overviewQuery.data) {
    return (
      <QueueExecutionError
        error={overviewQuery.error}
        isFetching={overviewQuery.isFetching}
        isOnline={isOnline}
        onRetry={() => void overviewQuery.refetch()}
      />
    );
  }

  // --------------------------------------------------
  // Queue execution data
  // --------------------------------------------------

  const overview = overviewQuery.data;

  const { queue, statistics, currentCustomer, nextCustomer, permissions } =
    overview;

  const isStale = isExecutionDataStale(overviewQuery.dataUpdatedAt, now);

  const hasUnreliableData =
    !isOnline || isStale || overviewQuery.isError || overviewQuery.isPaused;

  // --------------------------------------------------
  // Global execution permission
  // --------------------------------------------------

  const canExecute =
    !hasUnreliableData &&
    queue.isActive &&
    permissions.hasConsistentState &&
    permissions.canProcessTickets &&
    (queue.status === "OPEN" || queue.status === "PAUSED");

  return (
    <div className="min-w-0 space-y-6 pb-8">
      {/* Queue header */}

      <QueueExecutionHeader
        queue={queue}
        isFetching={overviewQuery.isFetching}
        isOnline={isOnline}
        isStale={isStale || overviewQuery.isError}
        dataUpdatedAt={overviewQuery.dataUpdatedAt}
        now={now}
        onRefresh={() => void overviewQuery.refetch()}
      />

      {/* Queue notices */}

      <QueueExecutionNotice
        overview={overview}
        isOnline={isOnline}
        isStale={isStale}
        hasRefreshError={overviewQuery.isError}
      />

      {/* Queue statistics */}

      <QueueExecutionStatistics statistics={statistics} />

      {/* Queue capacity */}

      <QueueExecutionCapacity
        queue={queue}
        statistics={statistics}
        hasConsistentState={permissions.hasConsistentState}
      />

      {/* Customer execution workspace */}

      <section
        aria-labelledby="customer-execution-heading"
        className="min-w-0 space-y-4"
      >
        <div>
          <h2
            id="customer-execution-heading"
            className="text-lg font-semibold text-gray-900"
          >
            Customer execution
          </h2>

          <p className="mt-1 text-sm leading-6 text-gray-500">
            Manage the current customer and call the next customer in line.
          </p>
        </div>

        <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
          <CurrentCustomerCard
            customer={currentCustomer}
            canExecute={canExecute}
            isStale={hasUnreliableData}
          />

          <NextCustomerCard
            customer={nextCustomer}
            canExecute={canExecute}
            canCallNext={permissions.canCallNext}
            hasActiveCustomer={permissions.hasActiveCustomer}
            isStale={hasUnreliableData}
          />
        </div>
      </section>

      {/* Customer records */}
      <CustomerRecords
        key={`${businessId}:${queue.id}`}
        businessId={businessId}
        queueId={queue.id}
        executionRevision={queue.executionRevision}
        canExecute={canExecute}
        isOnline={isOnline}
      />
    </div>
  );
}
