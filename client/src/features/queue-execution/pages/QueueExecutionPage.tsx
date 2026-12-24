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
import { useQueueExecutionActions } from "../hooks/useQueueExecutionActions";

import ExecutionActionFeedback from "../components/ExecutionActionFeedback";

import type { ExecutionAction } from "../types/execution-actions.types";

import type { BusinessTicket } from "../types/queue-execution.types";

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

  const overview = overviewQuery.data;

  const isStale = overview
    ? isExecutionDataStale(overviewQuery.dataUpdatedAt, now)
    : true;

  const hasUnreliableData =
    !overview ||
    !isOnline ||
    isStale ||
    overviewQuery.isError ||
    overviewQuery.isPaused;

  const canExecute = Boolean(
    overview &&
    !hasUnreliableData &&
    overview.queue.isActive &&
    overview.permissions.hasConsistentState &&
    overview.permissions.canProcessTickets &&
    (overview.queue.status === "OPEN" || overview.queue.status === "PAUSED"),
  );

  const executionActions = useQueueExecutionActions({
    businessId,
    queueId,
    executionRevision: overview?.queue.executionRevision ?? -1,
    canExecute,
    isOnline,
  });

  const canPerformExecution =
    canExecute && !executionActions.isExecutionBlocked;

  const handleExecutionAction = (
    action: ExecutionAction,
    ticket: BusinessTicket,
  ) => {
    void executionActions.executeAction({
      action,
      ticket,
    });
  };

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

  if (!overview) {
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

  const { queue, statistics, currentCustomer, nextCustomer, permissions } =
    overview;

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

      <ExecutionActionFeedback
        feedback={executionActions.feedback}
        hasUncertainRequest={executionActions.hasUncertainRequest}
        isActionPending={executionActions.isActionPending}
        isOnline={isOnline}
        onDismiss={executionActions.dismissFeedback}
        onRetry={() => void executionActions.retryUncertainAction()}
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
            canExecute={canPerformExecution}
            isStale={hasUnreliableData}
            isActionPending={executionActions.isActionPending}
            onStartService={(ticket) =>
              handleExecutionAction("START_SERVICE", ticket)
            }
            onCompleteService={(ticket) =>
              handleExecutionAction("COMPLETE_SERVICE", ticket)
            }
            onSkipCustomer={(ticket) =>
              handleExecutionAction("SKIP_CUSTOMER", ticket)
            }
            onCancelCustomer={(ticket) =>
              handleExecutionAction("CANCEL_TICKET", ticket)
            }
          />

          <NextCustomerCard
            customer={nextCustomer}
            canExecute={canPerformExecution}
            canCallNext={permissions.canCallNext}
            hasActiveCustomer={permissions.hasActiveCustomer}
            isStale={hasUnreliableData}
            isActionPending={executionActions.isActionPending}
            pendingAction={executionActions.pendingAction}
            onCallNext={(ticket) => handleExecutionAction("CALL_NEXT", ticket)}
          />
        </div>
      </section>

      {/* Customer records */}
      <CustomerRecords
        key={`${businessId}:${queue.id}`}
        businessId={businessId}
        queueId={queue.id}
        executionRevision={queue.executionRevision}
        canExecute={canPerformExecution}
        isOnline={isOnline}
        isActionPending={executionActions.isActionPending}
        onAction={handleExecutionAction}
      />
    </div>
  );
}
