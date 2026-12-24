import { useState } from "react";

import {
  Plus,
  Layers3,
  CirclePlay,
  CirclePause,
  CircleStop,
  ListOrdered,
  RefreshCw,
  Archive,
  SearchX,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import PageHeader from "../../dashboard/components/PageHeader";

import StatCard from "../../dashboard/components/StatCard";

import { useDebounce } from "../../../hooks/useDebounce";

import DataState from "../../../components/common/DataState";

import { useQueues } from "../hooks/useQueues";

import QueueCard from "../components/QueueCard";

import QueueFilters from "../components/QueueFilters";

import QueueFormModal from "../components/QueueFormModal";

import QueueActionModal from "../components/QueueActionModal";

import QueuePagination from "../components/QueuePagination";

import {
  DEFAULT_QUEUE_PARAMS,
  QUEUE_CONFIG,
} from "../constants/queue.constants";

import type {
  Queue,
  QueueAction,
  QueueStatusFilter,
  QueueArchiveFilter,
  QueueSortField,
  QueueSortOrder,
} from "../types/queue.types";
import { useBusiness } from "../../business/hooks/useBusiness";
import QueueShareModal from "../components/QueueShareModal";

interface SelectedQueueAction {
  queue: Queue;
  action: QueueAction;
}

export default function QueuesPage() {
  const [search, setSearch] = useState("");

  const [status, setStatus] = useState<QueueStatusFilter>("all");

  const [archive, setArchive] = useState<QueueArchiveFilter>("active");

  const [sortBy, setSortBy] = useState<QueueSortField>("createdAt");

  const [sortOrder, setSortOrder] = useState<QueueSortOrder>("desc");

  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);

  const [editingQueue, setEditingQueue] = useState<Queue | null>(null);

  const [selectedAction, setSelectedAction] =
    useState<SelectedQueueAction | null>(null);

  const businessQuery = useBusiness();

  const [sharingQueue, setSharingQueue] = useState<Queue | null>(null);

  const debouncedSearch = useDebounce(
    search.trim(),
    QUEUE_CONFIG.SEARCH_DEBOUNCE,
  );

  const queuesQuery = useQueues({
    ...DEFAULT_QUEUE_PARAMS,

    page,

    search: debouncedSearch,

    status: archive === "archived" ? "all" : status,

    archive,

    sortBy,

    sortOrder,
  });

  const summary = queuesQuery.data?.summary;

  const pagination = queuesQuery.data?.pagination;

  const hasFilters = Boolean(debouncedSearch) || status !== "all";

  const openCreateModal = () => {
    setEditingQueue(null);

    setIsFormOpen(true);
  };

  const openEditModal = (queue: Queue) => {
    setEditingQueue(queue);

    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);

    setEditingQueue(null);
  };

  const handleQueueAction = (queue: Queue, action: QueueAction) => {
    setSelectedAction({
      queue,
      action,
    });
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live queues"
        description="Create, configure and manage your business queues."
        actions={
          <Button onClick={openCreateModal}>
            <Plus className="size-5" />
            Create queue
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total queues"
          value={summary?.total ?? "—"}
          description="Active workspace queues"
          icon={Layers3}
          color="blue"
        />

        <StatCard
          title="Open queues"
          value={summary?.open ?? "—"}
          description="Accepting customers"
          icon={CirclePlay}
          color="green"
        />

        <StatCard
          title="Paused queues"
          value={summary?.paused ?? "—"}
          description="Temporarily unavailable"
          icon={CirclePause}
          color="amber"
        />

        <StatCard
          title="Closed queues"
          value={summary?.closed ?? "—"}
          description="Not accepting customers"
          icon={CircleStop}
          color="purple"
        />
      </div>

      <QueueFilters
        search={search}
        status={status}
        archive={archive}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        onArchiveChange={(value) => {
          setArchive(value);
          setStatus("all");
          setPage(1);
        }}
        onSortChange={(field, order) => {
          setSortBy(field);
          setSortOrder(order);
          setPage(1);
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-gray-900">
            {archive === "archived" ? "Archived queues" : "Your queues"}
          </h2>

          {pagination && (
            <p className="mt-1 text-sm text-gray-500">
              {pagination.totalItems}{" "}
              {pagination.totalItems === 1 ? "queue" : "queues"} found
            </p>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={queuesQuery.isFetching}
          onClick={() => void queuesQuery.refetch()}
        >
          <RefreshCw
            className={
              queuesQuery.isFetching ? "size-4 animate-spin" : "size-4"
            }
          />
          Refresh
        </Button>
      </div>

      <DataState
        data={queuesQuery.data}
        error={queuesQuery.error}
        isPending={queuesQuery.isPending}
        isFetching={queuesQuery.isFetching}
        isError={queuesQuery.isError}
        isPaused={queuesQuery.fetchStatus === "paused"}
        isEmpty={queuesQuery.data?.queues.length === 0}
        loadingTitle="Loading queues..."
        emptyTitle={
          hasFilters
            ? "No matching queues"
            : archive === "archived"
              ? "No archived queues"
              : "Create your first queue"
        }
        emptyDescription={
          hasFilters
            ? "Try a different search term or reset your filters."
            : archive === "archived"
              ? "Queues you archive will appear here and can be restored at any time."
              : "Set up a digital queue, assign your services and get ready to accept customer visits."
        }
        emptyIcon={
          hasFilters ? SearchX : archive === "archived" ? Archive : ListOrdered
        }
        emptyAction={
          hasFilters ? (
            <Button variant="outline" onClick={resetFilters}>
              Clear filters
            </Button>
          ) : archive === "archived" ? (
            <Button
              variant="outline"
              onClick={() => {
                setArchive("active");
                setPage(1);
              }}
            >
              View active queues
            </Button>
          ) : (
            <Button onClick={openCreateModal}>
              <Plus className="size-4" />
              Create queue
            </Button>
          )
        }
        onRetry={() => {
          void queuesQuery.refetch();
        }}
      >
        {(data) => (
          <>
            <div
              aria-busy={queuesQuery.isFetching}
              className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3"
            >
              {data.queues.map((queue) => (
                <QueueCard
                  key={queue.id}
                  queue={queue}
                  onEdit={openEditModal}
                  onAction={handleQueueAction}
                  onShare={setSharingQueue}
                />
              ))}
            </div>

            {data.queues.length > 0 && (
              <QueuePagination
                pagination={data.pagination}
                onPageChange={setPage}
                isLoading={queuesQuery.isFetching}
              />
            )}
          </>
        )}
      </DataState>

      {isFormOpen && (
        <QueueFormModal
          open={isFormOpen}
          queue={editingQueue}
          onClose={closeFormModal}
        />
      )}

      {selectedAction && (
        <QueueActionModal
          key={`${selectedAction.queue.id}:${selectedAction.action}`}
          queue={selectedAction.queue}
          action={selectedAction.action}
          onClose={() => setSelectedAction(null)}
        />
      )}

      {sharingQueue && businessQuery.data && (
        <QueueShareModal
          key={sharingQueue.id}
          queue={sharingQueue}
          businessName={businessQuery.data.name}
          businessSlug={businessQuery.data.slug}
          onClose={() => setSharingQueue(null)}
        />
      )}
    </div>
  );
}
