
import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";

import { X } from "lucide-react";

import { cn } from "../../lib/utils";

interface ModalProps {
  open: boolean;
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
  isBusy?: boolean;
  className?: string;
}

const Modal = ({
  open,
  title,
  description,
  children,
  onClose,
  isBusy = false,
  className,
}: ModalProps) => {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    if (!isBusy) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={
        description
          ? descriptionId
          : undefined
      }
      aria-busy={isBusy}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          handleClose();
        }
      }}
      className={cn(
        "fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white p-0 text-gray-900 shadow-2xl backdrop:bg-black/40",
        className
      )}
    >
      <div>
        <header className="flex items-start justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-xl font-bold tracking-tight"
            >
              {title}
            </h2>

            {description && (
              <p
                id={descriptionId}
                className="mt-2 text-sm leading-relaxed text-gray-500"
              >
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            aria-label="Close dialog"
            disabled={isBusy}
            onClick={handleClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </header>

        {children}
      </div>
    </dialog>
  );
};

export default Modal;
