import { useEffect, useRef, useState } from "react";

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

import ExecutionConfirmationModal from "../components/ExecutionConfirmationModal";

import CustomerDetailsModal from "../components/CustomerDetailsModal";

import { requiresExecutionConfirmation } from "../constants/execution-confirmation.constants";

import { isExecutionActionAllowed } from "../utils/execution-actions.utils";

import type { ExecutionAction } from "../types/execution-actions.types";

import type { BusinessTicket } from "../types/queue-execution.types";

import type {
  ExecutionConfirmationRequest,
  SelectedCustomerDetails,
} from "../types/execution-confirmation.types";

import {
  isExecutionDataStale,
  isPermanentExecutionError,
  isValidResourceId,
} from "../utils/queue-execution.utils";
import { EXECUTION_LAYOUT } from "../constants/execution-layout.constants";
import { useQueueRealtime } from "../hooks/useQueueRealtime";

interface QueueExecutionWorkspaceProps {
  businessId: string;

  queueId: string;
}

// --------------------------------------------------
// Queue execution workspace
// --------------------------------------------------

function QueueExecutionWorkspace({
  businessId,
  queueId,
}: QueueExecutionWorkspaceProps) {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  const [now, setNow] = useState(() => Date.now());

  const [confirmationRequest, setConfirmationRequest] =
    useState<ExecutionConfirmationRequest | null>(null);

  const [selectedCustomer, setSelectedCustomer] =
    useState<SelectedCustomerDetails | null>(null);

  const [isConfirming, setIsConfirming] = useState(false);

  const confirmationLockRef = useRef(false);

  const overviewQuery = useQueueExecutionOverview(businessId, queueId, true);
  useQueueRealtime(queueId, businessId);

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
  // Queue execution permissions
  // --------------------------------------------------

  const overview = overviewQuery.data;

  const isStale = overview
    ? isExecutionDataStale(overviewQuery.dataUpdatedAt, now)
    : true;
  const hasUnreliableData =
    !overview ||
    !isOnline ||
    isStale ||
    overviewQuery.isError ||
    overviewQuery.isPaused ||
    overviewQuery.isPlaceholderData;

  const canExecute = Boolean(
    overview &&
    !hasUnreliableData &&
    overview.queue.isActive &&
    overview.permissions.hasConsistentState &&
    overview.permissions.canExecuteActions &&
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
    canExecute &&
    !executionActions.isExecutionBlocked &&
    !confirmationRequest &&
    !selectedCustomer;

  // --------------------------------------------------
  // Validate selected customer
  // --------------------------------------------------

  const belongsToQueue = (ticket: BusinessTicket): boolean => {
    return (
      ticket.businessId === businessId &&
      ticket.queueId === queueId &&
      isValidResourceId(ticket.id)
    );
  };

  // --------------------------------------------------
  // Handle execution action
  // --------------------------------------------------

  const handleExecutionAction = (
    action: ExecutionAction,
    ticket: BusinessTicket,
  ) => {
    if (
      !overview ||
      !canPerformExecution ||
      !navigator.onLine ||
      confirmationLockRef.current ||
      isExecutionDataStale(overviewQuery.dataUpdatedAt, Date.now()) ||
      !belongsToQueue(ticket) ||
      !isExecutionActionAllowed(action, ticket)
    ) {
      return;
    }

    // Calling is a queue-level operation.
    // Ensure the displayed ticket is still
    // the next eligible customer.

    if (
      action === "CALL_NEXT" &&
      (!overview.permissions.canCallNext ||
        overview.nextCustomer?.id !== ticket.id)
    ) {
      void overviewQuery.refetch();

      return;
    }

    // Open confirmation for sensitive actions.

    if (requiresExecutionConfirmation(action)) {
      setConfirmationRequest({
        action,

        ticket,

        expectedRevision: overview.queue.executionRevision,
      });

      return;
    }

    // Call and start service are immediate.

    void executionActions.executeAction({
      action,

      ticket,
    });
  };

  // --------------------------------------------------
  // Confirm execution action
  // --------------------------------------------------

  const handleConfirmExecution = async (): Promise<void> => {
    const request = confirmationRequest;

    if (
      !request ||
      !overview ||
      !canExecute ||
      !navigator.onLine ||
      executionActions.isExecutionBlocked ||
      confirmationLockRef.current ||
      isExecutionDataStale(overviewQuery.dataUpdatedAt, Date.now()) ||
      !belongsToQueue(request.ticket) ||
      request.expectedRevision !== overview.queue.executionRevision ||
      !isExecutionActionAllowed(request.action, request.ticket)
    ) {
      return;
    }

    confirmationLockRef.current = true;

    setIsConfirming(true);

    try {
      await executionActions.executeAction({
        action: request.action,
        ticket: request.ticket,
      });
    } finally {
      confirmationLockRef.current = false;

      setIsConfirming(false);

      setConfirmationRequest(null);
    }
  };

  // --------------------------------------------------
  // Close confirmation
  // --------------------------------------------------

  const handleCloseConfirmation = () => {
    if (
      confirmationLockRef.current ||
      isConfirming ||
      executionActions.isActionPending
    ) {
      return;
    }

    setConfirmationRequest(null);
  };

  // --------------------------------------------------
  // View customer details
  // --------------------------------------------------

  const handleViewCustomerDetails = (ticket: BusinessTicket) => {
    if (
      !belongsToQueue(ticket) ||
      confirmationRequest ||
      confirmationLockRef.current
    ) {
      return;
    }

    setSelectedCustomer({
      businessId,

      queueId,

      ticketId: ticket.id,
    });
  };

  const handleCloseCustomerDetails = () => {
    setSelectedCustomer(null);
  };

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

  if (overviewQuery.isPending && !overview) {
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
    <div className={EXECUTION_LAYOUT.PAGE}>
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

      {/* Execution feedback */}

      <ExecutionActionFeedback
        feedback={executionActions.feedback}
        hasUncertainRequest={executionActions.hasUncertainRequest}
        recoveryBlocked={executionActions.recoveryBlocked}
        isActionPending={executionActions.isActionPending}
        isOnline={isOnline}
        onDismiss={executionActions.dismissFeedback}
        onRetry={() => void executionActions.retryUncertainAction()}
      />

      {executionActions.recoveryBlocked &&
        !executionActions.hasUncertainRequest && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <h3 className="text-sm font-semibold text-red-800">
              Customer execution is blocked
            </h3>

            <p className="mt-2 text-sm leading-6 text-red-700">
              The previous execution request could not be recovered safely.
              Review the customer records and resolve the recovery issue before
              continuing.
            </p>

            <button
              type="button"
              onClick={() => {
                executionActions.refreshRecovery();

                if (navigator.onLine) {
                  void overviewQuery.refetch();
                }
              }}
              className="mt-3 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100"
            >
              Check recovery status
            </button>
          </div>
        )}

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

        <div className={EXECUTION_LAYOUT.CUSTOMER_GRID}>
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
            onViewDetails={handleViewCustomerDetails}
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
            onViewDetails={handleViewCustomerDetails}
          />
        </div>
      </section>

      {/* Customer records */}

      <CustomerRecords
        key={`${businessId}:${queue.id}`}
        businessId={businessId}
        queueId={queue.id}
        queue={queue}
        executionRevision={queue.executionRevision}
        canExecute={canPerformExecution}
        isOnline={isOnline}
        isActionPending={executionActions.isActionPending}
        onAction={handleExecutionAction}
        onViewDetails={handleViewCustomerDetails}
      />

      {/* Execution confirmation */}

      <ExecutionConfirmationModal
        request={confirmationRequest}
        currentRevision={queue.executionRevision}
        canExecute={canExecute && !executionActions.isExecutionBlocked}
        isOnline={isOnline}
        isBusy={isConfirming || executionActions.isActionPending}
        onClose={handleCloseConfirmation}
        onConfirm={() => void handleConfirmExecution()}
      />

      {/* Customer details */}

      {selectedCustomer && (
        <CustomerDetailsModal
          key={selectedCustomer.ticketId}
          selection={selectedCustomer}
          isOnline={isOnline}
          currentRevision={queue.executionRevision}
          onClose={handleCloseCustomerDetails}
        />
      )}
    </div>
  );
}

// --------------------------------------------------
// Queue execution route
// --------------------------------------------------

export default function QueueExecutionPage() {
  const { queueId = "" } = useParams<{
    queueId: string;
  }>();

  const businessQuery = useBusiness();

  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);

    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);

    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);

      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isValidResourceId(queueId)) {
    return <QueueExecutionError invalidQueueId />;
  }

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

  const businessId = businessQuery.data?.id ?? "";

  if (!isValidResourceId(businessId)) {
    return <QueueExecutionError />;
  }

  return (
    <QueueExecutionWorkspace
      key={`${businessId}:${queueId}`}
      businessId={businessId}
      queueId={queueId}
    />
  );
}
