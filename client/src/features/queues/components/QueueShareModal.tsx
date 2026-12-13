import { useEffect, useState } from "react";

import {
  Copy,
  Download,
  Printer,
  Share2,
  ExternalLink,
  AlertCircle,
  QrCode,
  Check,
  FileImage,
} from "lucide-react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";

import Modal from "../../../components/ui/Modal";

import Spinner from "../../../components/ui/Spinner";

import Logo from "../../../components/common/Logo";

import { getPublicQueueUrl, getQueueShareMessage } from "../utils/queue-link";

import {
  generateQueueQRCode,
  downloadQueueQRCode,
  downloadQueueQRCodeSVG,
  printQueuePoster,
} from "../utils/queue-qr";

import type { Queue } from "../types/queue.types";

interface QueueShareModalProps {
  queue: Queue;

  businessName: string;

  businessSlug: string;

  onClose: () => void;
}

export default function QueueShareModal({
  queue,
  businessName,
  businessSlug,
  onClose,
}: QueueShareModalProps) {
  const publicUrl = getPublicQueueUrl(businessSlug, queue.slug);

  const [qrCode, setQrCode] = useState("");

  const [error, setError] = useState("");

  const [isCopied, setIsCopied] = useState(false);

  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    generateQueueQRCode(publicUrl)
      .then((result) => {
        if (!cancelled) {
          setQrCode(result);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to generate the QR code.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [publicUrl]);

  useEffect(() => {
    if (!isCopied) {
      return;
    }

    const timeout = window.setTimeout(() => setIsCopied(false), 2000);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [isCopied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);

      setIsCopied(true);

      toast.success("Queue link copied.");
    } catch {
      toast.error("Unable to copy. Select and copy the link manually.");
    }
  };

  const handleDownload = () => {
    if (!qrCode) {
      return;
    }

    downloadQueueQRCode(qrCode, queue.name);

    toast.success("QR code download started.");
  };

  const handleDownloadSVG = async () => {
    setIsDownloading(true);

    try {
      await downloadQueueQRCodeSVG(publicUrl, queue.name);

      toast.success("SVG download started.");
    } catch {
      toast.error("Unable to download QR code.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    if (!qrCode) {
      return;
    }

    try {
      printQueuePoster({
        businessName,

        queueName: queue.name,

        publicUrl,

        qrDataUrl: qrCode,
      });
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Unable to print poster.",
      );
    }
  };

  const handleShare = async () => {
    if (!navigator.share) {
      await handleCopy();

      return;
    }

    try {
      await navigator.share({
        title: `${businessName} - ${queue.name}`,

        text: getQueueShareMessage(businessName, queue.name),

        url: publicUrl,
      });
    } catch (shareError) {
      if (shareError instanceof Error && shareError.name === "AbortError") {
        return;
      }

      await handleCopy();
    }
  };

  return (
    <Modal
      open
      title="Share your queue"
      description="Help customers access your digital queue."
      onClose={onClose}
      className="max-w-lg"
    >
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-col items-center rounded-2xl border border-emerald-100 bg-emerald-50/60 p-6 text-center">
          <Logo size="md" />

          <div className="mt-5 flex size-56 max-w-full items-center justify-center rounded-2xl bg-white p-3 shadow-sm">
            {qrCode ? (
              <img
                src={qrCode}
                alt={`QR code for ${queue.name}`}
                className="size-full object-contain"
              />
            ) : error ? (
              <div className="space-y-3 text-center">
                <AlertCircle className="mx-auto size-8 text-red-500" />

                <p className="text-sm text-red-600">{error}</p>
              </div>
            ) : (
              <Spinner />
            )}
          </div>

          <h3 className="mt-5 break-words font-semibold text-gray-900">
            {queue.name}
          </h3>

          <p className="mt-1 break-words text-sm text-gray-500">
            {businessName}
          </p>

          <p className="mt-4 font-semibold text-emerald-700">
            Scan to join the queue
          </p>

          <p className="mt-1 text-xs text-gray-500">No account required.</p>
        </div>

        {queue.status !== "OPEN" && (
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />

            <p>
              This queue is currently {queue.status.toLowerCase()}. Customers
              can view the public page but cannot join until the queue is open.
            </p>
          </div>
        )}

        <div className="space-y-2">
          <label
            htmlFor="public-queue-url"
            className="text-sm font-medium text-gray-700"
          >
            Public queue link
          </label>

          <div className="flex gap-2">
            <input
              id="public-queue-url"
              readOnly
              value={publicUrl}
              onFocus={(event) => event.target.select()}
              className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-600 outline-none focus:border-emerald-500"
            />

            <Button
              variant="outline"
              onClick={handleCopy}
              aria-label="Copy queue link"
            >
              {isCopied ? (
                <Check className="size-4 text-emerald-600" />
              ) : (
                <Copy className="size-4" />
              )}
            </Button>
          </div>

          <p className="text-xs text-gray-500">
            This link remains the same when the queue is opened, paused or
            closed.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" disabled={!qrCode} onClick={handleDownload}>
            <Download className="size-4" />
            Download PNG
          </Button>

          <Button
            variant="outline"
            disabled={!qrCode}
            isLoading={isDownloading}
            onClick={handleDownloadSVG}
          >
            <FileImage className="size-4" />
            Download SVG
          </Button>

          <Button variant="outline" disabled={!qrCode} onClick={handlePrint}>
            <Printer className="size-4" />
            Print poster
          </Button>

          <Button variant="outline" onClick={handleShare}>
            <Share2 className="size-4" />
            Share link
          </Button>
        </div>

        <a
          href={publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          <QrCode className="size-4" />
          Open public queue page
          <ExternalLink className="size-4" />
        </a>

        <div className="flex justify-end border-t border-gray-100 pt-4">
          <Button variant="ghost" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
