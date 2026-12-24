import { useEffect, useId, useRef, useState } from "react";

import {
  MoreVertical,
  Eye,
  Megaphone,
  Play,
  CircleCheck,
  SkipForward,
  XCircle,
  RotateCcw,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import type { BusinessTicket } from "../types/queue-execution.types";

import type {
  CustomerRecordAction,
  CustomerRecordActionHandler,
  CustomerRecordDetailsHandler,
} from "../types/customer-records.types";

interface CustomerRecordActionsProps {
  ticket: BusinessTicket;

  canExecute: boolean;

  isActionPending?: boolean;

  onAction?: CustomerRecordActionHandler;

  onViewDetails?: CustomerRecordDetailsHandler;
}

interface ActionItem {
  action: CustomerRecordAction;

  label: string;

  icon: LucideIcon;

  allowed: boolean;

  destructive?: boolean;
}

export default function CustomerRecordActions({
  ticket,
  canExecute,
  isActionPending = false,
  onAction,
  onViewDetails,
}: CustomerRecordActionsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const menuId = useId();

  const actions: ActionItem[] = [
    {
      action: "CALL_NEXT",

      label: "Call customer",

      icon: Megaphone,

      allowed: ticket.status === "WAITING" && ticket.actions.canCall,
    },
    {
      action: "START_SERVICE",

      label: "Start service",

      icon: Play,

      allowed: ticket.status === "CALLED" && ticket.actions.canStart,
    },
    {
      action: "COMPLETE_SERVICE",

      label: "Complete service",

      icon: CircleCheck,

      allowed: ticket.status === "IN_SERVICE" && ticket.actions.canComplete,
    },
    {
      action: "SKIP_CUSTOMER",

      label: "Skip customer",

      icon: SkipForward,

      allowed: ticket.status === "CALLED" && ticket.actions.canSkip,
    },
    {
      action: "CANCEL_TICKET",

      label: "Cancel ticket",

      icon: XCircle,

      allowed:
        (ticket.status === "WAITING" || ticket.status === "CALLED") &&
        ticket.actions.canCancel,

      destructive: true,
    },
    {
      action: "REQUEUE_CUSTOMER",

      label: "Return to queue",

      icon: RotateCcw,

      allowed: ticket.status === "SKIPPED" && ticket.actions.canRequeue,
    },
  ];

  const availableActions = actions.filter((action) => action.allowed);

  const actionsDisabled = !canExecute || isActionPending || !onAction;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);

        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);

      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleAction = (action: CustomerRecordAction) => {
    if (actionsDisabled) {
      return;
    }

    setIsOpen(false);

    triggerRef.current?.focus();

    onAction?.(action, ticket);
  };

  return (
    <div
      ref={containerRef}
      className="relative inline-flex"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Actions for ticket ${ticket.ticketCode}`}
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((previous) => !previous)}
        className="flex size-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-emerald-500"
      >
        <MoreVertical className="size-5" />
      </button>

      {isOpen && (
        <div
          id={menuId}
          className="absolute right-0 top-full z-30 mt-2 w-52 rounded-xl border border-gray-200 bg-white p-1.5 text-left shadow-lg"
        >
          <button
            type="button"
            disabled={!onViewDetails}
            onClick={() => {
              setIsOpen(false);

              triggerRef.current?.focus();

              onViewDetails?.(ticket);
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Eye className="size-4 shrink-0" />
            View details
          </button>

          {availableActions.length > 0 && (
            <div className="my-1 border-t border-gray-100" />
          )}

          {availableActions.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.action}
                type="button"
                disabled={actionsDisabled}
                onClick={() => handleAction(item.action)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  item.destructive
                    ? "text-red-600 hover:bg-red-50"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Icon className="size-4 shrink-0" />

                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
