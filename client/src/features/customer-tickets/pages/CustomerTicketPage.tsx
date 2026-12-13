import { useState } from "react";

import { Link, useParams } from "react-router-dom";

import axios from "axios";

import {
  AlertCircle,
  ArrowLeft,
  Clock3,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Ticket,
  WifiOff,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import Logo from "../../../components/common/Logo";

import DigitalTicket from "../components/DigitalTicket";

import CancelTicketModal from "../components/CancelTicketModal";

import { useCustomerTicket } from "../hooks/useCustomerTicket";

import { getStoredCustomerTicket } from "../utils/ticket-storage";

import { TERMINAL_TICKET_STATUSES } from "../constants/customer-ticket.constants";

const TicketSkeleton = () => {
  return (
    <div className="animate-pulse space-y-5 rounded-3xl border border-gray-200 bg-white p-6">
      <div className="mx-auto size-16 rounded-2xl bg-gray-100" />

      <div className="mx-auto h-5 w-40 rounded bg-gray-100" />

      <div className="mx-auto h-4 w-32 rounded bg-gray-100" />

      <div className="h-48 rounded-2xl bg-gray-100" />

      <div className="space-y-5">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="flex items-center gap-3">
            <div className="size-9 rounded-lg bg-gray-100" />

            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 rounded bg-gray-100" />

              <div className="h-4 w-40 rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CustomerTicketContent = ({ ticketId }: { ticketId: string }) => {
  const [credential] = useState(() => getStoredCustomerTicket(ticketId));

  const [showCancel, setShowCancel] = useState(false);

  const ticketQuery = useCustomerTicket(ticketId, credential);

  const data = ticketQuery.data;

  const errorStatus = axios.isAxiosError(ticketQuery.error)
    ? ticketQuery.error.response?.status
    : undefined;

  const invalidCredential =
    errorStatus === 404 || errorStatus === 401 || errorStatus === 403;

  const queueUrl = credential
    ? `/join/${encodeURIComponent(credential.businessSlug)}/${encodeURIComponent(credential.queueSlug)}`
    : "/";

  const isTerminal = data
    ? TERMINAL_TICKET_STATUSES.includes(data.ticket.status)
    : false;

  return (
    <main className="min-h-dvh bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Logo size="md" />

          <span className="text-xs font-medium text-gray-500">
            Digital ticket
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-md px-4 py-8 sm:px-0 sm:py-12">
        <Link
          to={queueUrl}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-emerald-700"
        >
          <ArrowLeft className="size-4" />

          {credential ? "Back to queue" : "Back to homepage"}
        </Link>

        {!credential ? (
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center">
            <ShieldAlert className="mx-auto size-12 text-amber-500" />

            <h1 className="mt-5 text-xl font-bold text-gray-900">
              Ticket access unavailable
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              This browser does not contain the access credential for this
              ticket. Open the ticket using the browser where you originally
              joined the queue.
            </p>

            <Link
              to="/"
              className="mt-6 inline-flex rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white"
            >
              Return home
            </Link>
          </div>
        ) : invalidCredential ? (
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center">
            <Ticket className="mx-auto size-12 text-gray-400" />

            <h1 className="mt-5 text-xl font-bold text-gray-900">
              Ticket unavailable
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              This ticket could not be accessed using your saved credential.
              Contact the business if you need assistance.
            </p>

            <Link
              to={queueUrl}
              className="mt-6 inline-flex rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white"
            >
              Return to queue
            </Link>
          </div>
        ) : ticketQuery.isPending ? (
          <TicketSkeleton />
        ) : !data ? (
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center">
            <WifiOff className="mx-auto size-12 text-gray-400" />

            <h1 className="mt-5 text-xl font-bold text-gray-900">
              Unable to load ticket
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              Check your internet connection and try again.
            </p>

            <Button
              fullWidth
              className="mt-6"
              isLoading={ticketQuery.isFetching}
              onClick={() => {
                void ticketQuery.refetch();
              }}
            >
              <RefreshCw className="size-4" />
              Try again
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            {ticketQuery.isError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800"
              >
                <AlertCircle className="mt-0.5 size-5 shrink-0" />

                <p>
                  Ticket updates are currently unavailable. The information
                  below may be outdated.
                </p>
              </div>
            )}

            <DigitalTicket data={data} />

            {!isTerminal && (
              <div className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-4">
                <Smartphone className="mt-0.5 size-5 shrink-0 text-emerald-600" />

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Keep your ticket accessible
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    Your ticket is saved in this browser. Status updates are
                    checked automatically while this page is active.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock3 className="size-3.5" />

                {ticketQuery.isError
                  ? "Update unavailable"
                  : ticketQuery.isFetching
                    ? "Checking status..."
                    : `Checked at ${new Date(
                        ticketQuery.dataUpdatedAt,
                      ).toLocaleTimeString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`}
              </div>

              <button
                type="button"
                disabled={ticketQuery.isFetching}
                onClick={() => {
                  void ticketQuery.refetch();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 disabled:opacity-50"
              >
                <RefreshCw
                  className={`size-3.5 ${
                    ticketQuery.isFetching ? "animate-spin" : ""
                  }`}
                />
                Refresh
              </button>
            </div>

            {data.ticket.canCancel && !ticketQuery.isError && (
              <Button
                fullWidth
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => setShowCancel(true)}
              >
                Leave queue
              </Button>
            )}

            {isTerminal && (
              <Link
                to={queueUrl}
                className="flex w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Return to queue
              </Link>
            )}

            {showCancel && (
              <CancelTicketModal
                open={showCancel}
                credential={credential}
                ticketCode={data.ticket.ticketCode}
                onClose={() => setShowCancel(false)}
              />
            )}
          </div>
        )}

        <footer className="mt-8 text-center">
          <p className="text-xs font-medium text-gray-500">
            Powered by QueueLess
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Your time matters. Skip the waiting, not your turn.
          </p>
        </footer>
      </div>
    </main>
  );
};

const CustomerTicketPage = () => {
  const { ticketId = "" } = useParams<{
    ticketId: string;
  }>();

  return <CustomerTicketContent key={ticketId} ticketId={ticketId} />;
};

export default CustomerTicketPage;
