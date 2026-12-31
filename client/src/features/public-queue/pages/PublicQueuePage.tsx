import { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import {
  Users,
  Ticket,
  MapPin,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  ListOrdered,
  Infinity as InfinityIcon,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import Spinner from "../../../components/ui/Spinner";

import Logo from "../../../components/common/Logo";

import { getApiError } from "../../../lib/api-error";

import BusinessLogo from "../../settings/components/BusinessLogo";

import { usePublicQueue } from "../hooks/usePublicQueue";

import PublicQueueStatus from "../components/PublicQueueStatus";

import PublicServiceCard from "../components/PublicServiceCard";
import JoinQueueAction from "../../customer-tickets/components/JoinQueueAction";
import ThemeQuickControl from "../../theme/ThemeQuickControl";

export default function PublicQueuePage() {
  const { businessSlug, queueSlug } = useParams<{
    businessSlug: string;
    queueSlug: string;
  }>();

  const [selectedServiceId, setSelectedServiceId] = useState("");

  const queueQuery = usePublicQueue(businessSlug, queueSlug);

  const data = queueQuery.data;

  const selectedService = data?.services.find(
    (service) => service.id === selectedServiceId,
  );

  const pageTitle = data
    ? `${data.queue.name} | ${data.business.name} | QueueLess`
    : "Join a queue | QueueLess";

  useEffect(() => {
    const previousTitle = document.title;

    document.title = pageTitle;

    return () => {
      document.title = previousTitle;
    };
  }, [pageTitle]);

  const error = queueQuery.isError ? getApiError(queueQuery.error) : null;

  const isUnavailable = error?.code === "PUBLIC_QUEUE_NOT_FOUND";

  return (
    <div className="min-h-dvh bg-gray-50">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-5 sm:px-8">
          <Logo size="md" />

          <div className="flex items-center gap-3">
            <ThemeQuickControl />
            <span className="hidden items-center gap-2 text-xs text-gray-500 sm:flex">
              <ShieldCheck className="size-4 text-emerald-600" />
              No account required
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-6 sm:px-6 sm:py-10">
        {queueQuery.isPending && (
          <div className="flex min-h-96 flex-col items-center justify-center rounded-3xl border border-gray-200 bg-white p-8">
            <Spinner />

            <p className="mt-4 text-sm text-gray-500">
              Retrieving queue information...
            </p>
          </div>
        )}

        {queueQuery.isError && !data && (
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
              {isUnavailable ? (
                <ListOrdered className="size-8" />
              ) : (
                <AlertCircle className="size-8" />
              )}
            </div>

            <h1 className="mt-5 text-xl font-bold text-gray-900">
              {isUnavailable ? "Queue unavailable" : "Unable to load queue"}
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              {isUnavailable
                ? "This queue may have been archived or the link may no longer be valid."
                : error?.message ||
                  "Please check your connection and try again."}
            </p>

            <Button
              fullWidth
              className="mt-6"
              variant="outline"
              onClick={() => void queueQuery.refetch()}
            >
              <RefreshCw className="size-4" />
              Try again
            </Button>

            <Link
              to="/"
              className="mt-4 inline-block text-sm font-medium text-emerald-600 hover:underline"
            >
              Visit QueueLess
            </Link>
          </div>
        )}

        {data && (
          <div className="space-y-5">
            <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-col items-center text-center">
                <BusinessLogo
                  name={data.business.name}
                  logoUrl={data.business.logoUrl}
                  size="lg"
                />

                <h1 className="mt-4 break-words text-2xl font-bold tracking-tight text-gray-900">
                  {data.business.name}
                </h1>

                <h2 className="mt-2 break-words text-base font-medium text-gray-600">
                  {data.queue.name}
                </h2>

                {data.business.address && (
                  <p className="mt-3 flex items-start justify-center gap-1.5 text-xs leading-5 text-gray-500">
                    <MapPin className="mt-0.5 size-4 shrink-0" />

                    {data.business.address}
                  </p>
                )}

                {data.queue.description && (
                  <p className="mt-4 break-words text-sm leading-6 text-gray-500">
                    {data.queue.description}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <PublicQueueStatus availability={data.queue.availability} />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-gray-50 p-4 text-center">
                  <Users className="mx-auto size-5 text-emerald-600" />

                  <p className="mt-3 text-3xl font-bold tabular-nums text-gray-900">
                    {data.queue.activeTicketCount}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">Active tickets</p>
                </div>

                <div className="rounded-2xl bg-gray-50 p-4 text-center">
                  <Ticket className="mx-auto size-5 text-emerald-600" />

                  <div className="mt-3 flex h-9 items-center justify-center text-3xl font-bold tabular-nums text-gray-900">
                    {data.queue.availableCapacity === null ? (
                      <InfinityIcon className="size-8" />
                    ) : (
                      data.queue.availableCapacity
                    )}
                  </div>

                  <p className="mt-1 text-xs text-gray-500">Available spaces</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-xs text-gray-400">Updates automatically</p>

                <button
                  type="button"
                  disabled={queueQuery.isFetching}
                  onClick={() => void queueQuery.refetch()}
                  className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 disabled:opacity-50"
                >
                  <RefreshCw
                    className={
                      queueQuery.isFetching
                        ? "size-3.5 animate-spin"
                        : "size-3.5"
                    }
                  />
                  Refresh
                </button>
              </div>

              {queueQuery.isError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-700"
                >
                  Queue information could not be refreshed. The displayed
                  information may be outdated.
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <fieldset disabled={!data.queue.canJoin || queueQuery.isError}>
                <legend className="text-lg font-semibold text-gray-900">
                  Choose your service
                </legend>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Select the service you would like to receive.
                </p>

                <div className="mt-5 space-y-3">
                  {data.services.map((service) => (
                    <PublicServiceCard
                      key={service.id}
                      service={service}
                      selected={selectedServiceId === service.id}
                      disabled={!data.queue.canJoin || queueQuery.isError}
                      onSelect={setSelectedServiceId}
                    />
                  ))}

                  {data.services.length === 0 && (
                    <div className="rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">
                      No services are currently available.
                    </div>
                  )}
                </div>
              </fieldset>

              {selectedService && data.queue.canJoin && !queueQuery.isError && (
                <div className="mt-5 rounded-xl bg-emerald-50 p-4">
                  <p className="text-xs text-emerald-700">Selected service</p>

                  <p className="mt-1 break-words text-sm font-semibold text-emerald-900">
                    {selectedService.name}
                  </p>
                </div>
              )}

              <JoinQueueAction
                key={`${data.business.slug}:${data.queue.slug}`}
                businessSlug={data.business.slug}
                queueSlug={data.queue.slug}
                selectedService={selectedService ?? null}
                services={data.services}
                canJoin={data.queue.canJoin && !queueQuery.isError}
              />

              <div className="mt-5 flex items-center justify-center gap-2 border-t border-gray-100 pt-5 text-xs text-gray-500">
                <ShieldCheck className="size-4 text-emerald-600" />
                No account required.
              </div>
            </section>
          </div>
        )}

        <footer className="py-8 text-center">
          <p className="text-xs text-gray-400">
            Powered by{" "}
            <Link to="/" className="font-semibold text-emerald-600">
              QueueLess
            </Link>
          </p>

          <p className="mt-2 text-xs leading-5 text-gray-400">
            Your time matters.
            <br />
            Skip the waiting, not your turn.
          </p>
        </footer>
      </main>
    </div>
  );
}
