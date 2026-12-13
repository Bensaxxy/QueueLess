import QRCode from "qrcode";

const QR_COLORS = {
  dark: "#111827",
  light: "#FFFFFF",
};

export const generateQueueQRCode = async (url: string): Promise<string> => {
  return QRCode.toDataURL(url, {
    type: "image/png",

    width: 1024,

    margin: 4,

    errorCorrectionLevel: "M",

    color: QR_COLORS,
  });
};

export const generateQueueQRCodeSVG = async (url: string): Promise<string> => {
  return QRCode.toString(url, {
    type: "svg",

    margin: 4,

    errorCorrectionLevel: "M",

    color: QR_COLORS,
  });
};

const sanitizeFilename = (name: string): string => {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "queue"
  );
};

export const downloadQueueQRCode = (
  dataUrl: string,
  queueName: string,
): void => {
  const link = document.createElement("a");

  link.href = dataUrl;

  link.download = `queueless-${sanitizeFilename(queueName)}-qr.png`;

  document.body.appendChild(link);

  link.click();

  link.remove();
};

export const downloadQueueQRCodeSVG = async (
  url: string,
  queueName: string,
): Promise<void> => {
  const svg = await generateQueueQRCodeSVG(url);

  const blob = new Blob([svg], {
    type: "image/svg+xml;charset=utf-8",
  });

  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = objectUrl;

  link.download = `queueless-${sanitizeFilename(queueName)}-qr.svg`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
};

const escapeHtml = (value: string): string => {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

interface PrintQueuePosterOptions {
  businessName: string;
  queueName: string;
  publicUrl: string;
  qrDataUrl: string;
}

export const printQueuePoster = ({
  businessName,
  queueName,
  publicUrl,
  qrDataUrl,
}: PrintQueuePosterOptions): void => {
  if (!qrDataUrl.startsWith("data:image/png;base64,")) {
    throw new Error("Invalid QR code image.");
  }

  const printWindow = window.open("", "_blank", "width=800,height=900");

  if (!printWindow) {
    throw new Error("Allow pop-ups to print your QR poster.");
  }

  printWindow.opener = null;

  const safeBusinessName = escapeHtml(businessName);

  const safeQueueName = escapeHtml(queueName);

  const safeUrl = escapeHtml(publicUrl);

  const safeQr = escapeHtml(qrDataUrl);

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />

        <title>
          QueueLess - ${safeQueueName}
        </title>

        <style>
          @page {
            size: A4 portrait;
            margin: 15mm;
          }

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            font-family: Arial, sans-serif;
            color: #111827;
            background: #ffffff;
          }

          .poster {
            max-width: 700px;
            margin: 0 auto;
            padding: 32px;
            text-align: center;
            border: 2px solid #059669;
            border-radius: 24px;
          }

          .brand {
            color: #059669;
            font-size: 38px;
            font-weight: 800;
          }

          .business {
            margin-top: 30px;
            font-size: 28px;
            font-weight: 700;
            overflow-wrap: anywhere;
          }

          .queue {
            margin-top: 10px;
            color: #6b7280;
            font-size: 20px;
            overflow-wrap: anywhere;
          }

          .qr {
            display: block;
            width: 300px;
            max-width: 100%;
            height: auto;
            margin: 20px auto;
          }

          h1 {
            font-size: 30px;
            margin: 12px 0;
          }

          .description {
            color: #6b7280;
            line-height: 1.6;
            font-size: 16px;
          }

          .steps {
            display: flex;
            justify-content: space-around;
            gap: 12px;
            margin: 32px 0;
          }

          .step {
            flex: 1;
            padding: 12px;
          }

          .number {
            width: 34px;
            height: 34px;
            margin: 0 auto 12px;
            border: 2px solid #059669;
            border-radius: 50%;
            line-height: 30px;
            color: #059669;
            font-weight: bold;
          }

          .link {
            font-size: 12px;
            color: #6b7280;
            overflow-wrap: anywhere;
          }

          .footer {
            margin-top: 28px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 14px;
            color: #059669;
          }

          @media print {
            .poster {
              break-inside: avoid;
            }
          }
        </style>
      </head>

      <body>
        <main class="poster">
          <div class="brand">
            QueueLess
          </div>

          <div class="business">
            ${safeBusinessName}
          </div>

          <div class="queue">
            ${safeQueueName}
          </div>

          <img
            class="qr"
            src="${safeQr}"
            alt="Scan to access the queue"
          />

          <h1>Scan to join the queue</h1>

          <p class="description">
            No app download.
            No account required.
          </p>

          <div class="steps">
            <div class="step">
              <div class="number">1</div>
              Scan the QR code
            </div>

            <div class="step">
              <div class="number">2</div>
              Choose your service
            </div>

            <div class="step">
              <div class="number">3</div>
              Join the queue
            </div>
          </div>

          <p class="link">
            ${safeUrl}
          </p>

          <div class="footer">
            Your time matters.
            Skip the waiting, not your turn.
          </div>
        </main>
      </body>
    </html>
  `);

  printWindow.document.close();

  const image = printWindow.document.querySelector("img");

  const startPrinting = () => {
    printWindow.focus();

    printWindow.print();
  };

  if (image?.complete && image.naturalWidth > 0) {
    startPrinting();
  } else if (image) {
    image.addEventListener("load", startPrinting, {
      once: true,
    });

    image.addEventListener(
      "error",
      () => {
        printWindow.close();
      },
      {
        once: true,
      },
    );
  }
};
