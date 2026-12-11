interface BaseEmailOptions {
  title: string;

  firstName: string;

  message: string;

  buttonText: string;

  buttonUrl: string;

  notice?: string;

  footerMessage?: string;
}

// ========================================
// ESCAPE HTML
// ========================================

export const escapeHtml = (value: string): string => {
  const characters: Record<string, string> = {
    "&": "&amp;",

    "<": "&lt;",

    ">": "&gt;",

    '"': "&quot;",

    "'": "&#39;",
  };

  return value.replace(
    /[&<>"']/g,

    (character) => characters[character] ?? character,
  );
};

// ========================================
// VALIDATE EMAIL ACTION URL
// ========================================

const validateActionUrl = (value: string): string => {
  const url = new URL(value);

  const isHttps = url.protocol === "https:";

  const isLocalDevelopment =
    url.protocol === "http:" && url.hostname === "localhost";

  if (!isHttps && !isLocalDevelopment) {
    throw new Error("Email action URL must use HTTPS");
  }

  if (url.username || url.password) {
    throw new Error("Email action URL cannot contain credentials");
  }

  return url.toString();
};

// ========================================
// BASE EMAIL TEMPLATE
// ========================================

export const baseEmailTemplate = (options: BaseEmailOptions): string => {
  const title = escapeHtml(options.title);

  const firstName = escapeHtml(options.firstName);

  const message = escapeHtml(options.message);

  const buttonText = escapeHtml(options.buttonText);

  const buttonUrl = escapeHtml(validateActionUrl(options.buttonUrl));

  const notice = options.notice ? escapeHtml(options.notice) : "";

  const footerMessage = options.footerMessage
    ? escapeHtml(options.footerMessage)
    : "";

  const year = new Date().getFullYear();

  return `
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />

  <title>${title}</title>
</head>

<body
  style="
    margin: 0;
    padding: 0;
    background-color: #f3f4f6;
    font-family: Arial, Helvetica, sans-serif;
    color: #111827;
    -webkit-text-size-adjust: 100%;
  "
>

  <table
    role="presentation"
    width="100%"
    cellspacing="0"
    cellpadding="0"
    border="0"
    style="background-color: #f3f4f6;"
  >

    <tr>

      <td
        align="center"
        style="padding: 32px 16px;"
      >

        <table
          role="presentation"
          width="100%"
          cellspacing="0"
          cellpadding="0"
          border="0"
          style="
            max-width: 600px;
            background-color: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 16px;
            overflow: hidden;
          "
        >

          <!-- BRAND HEADER -->

          <tr>

            <td
              style="
                background-color: #064e3b;
                padding: 32px;
              "
            >

              <p
                style="
                  margin: 0;
                  color: #ffffff;
                  font-size: 28px;
                  font-weight: 700;
                  letter-spacing: -1px;
                "
              >
                QueueLess<span
                  style="color: #34d399;"
                >.</span>
              </p>

              <p
                style="
                  margin: 10px 0 0;
                  color: #a7f3d0;
                  font-size: 13px;
                "
              >
                Your time matters.
              </p>

            </td>

          </tr>

          <!-- EMAIL CONTENT -->

          <tr>

            <td style="padding: 36px 32px;">

              <h1
                style="
                  margin: 0 0 24px;
                  font-size: 26px;
                  line-height: 1.3;
                  font-weight: 700;
                  color: #111827;
                "
              >
                ${title}
              </h1>

              <p
                style="
                  margin: 0 0 16px;
                  font-size: 15px;
                  line-height: 1.7;
                  color: #374151;
                "
              >
                Hi ${firstName},
              </p>

              <p
                style="
                  margin: 0 0 28px;
                  font-size: 15px;
                  line-height: 1.7;
                  color: #4b5563;
                "
              >
                ${message}
              </p>

              <!-- ACTION BUTTON -->

              <table
                role="presentation"
                cellspacing="0"
                cellpadding="0"
                border="0"
                width="100%"
              >

                <tr>

                  <td
                    align="center"
                    bgcolor="#047857"
                    style="
                      border-radius: 10px;
                    "
                  >

                    <a
                      href="${buttonUrl}"
                      style="
                        display: block;
                        padding: 16px 24px;
                        color: #ffffff;
                        font-size: 15px;
                        font-weight: 600;
                        text-decoration: none;
                        border-radius: 10px;
                      "
                    >
                      ${buttonText}
                    </a>

                  </td>

                </tr>

              </table>

              ${
                notice
                  ? `
                <table
                  role="presentation"
                  width="100%"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="margin-top: 24px;"
                >

                  <tr>

                    <td
                      style="
                        padding: 16px;
                        background-color: #f9fafb;
                        border: 1px solid #e5e7eb;
                        border-radius: 8px;
                        font-size: 13px;
                        line-height: 1.6;
                        color: #4b5563;
                      "
                    >
                      ${notice}
                    </td>

                  </tr>

                </table>
              `
                  : ""
              }

              ${
                footerMessage
                  ? `
                <p
                  style="
                    margin: 24px 0 0;
                    font-size: 13px;
                    line-height: 1.7;
                    color: #6b7280;
                  "
                >
                  ${footerMessage}
                </p>
              `
                  : ""
              }

              <!-- FALLBACK LINK -->

              <p
                style="
                  margin: 24px 0 8px;
                  font-size: 12px;
                  line-height: 1.6;
                  color: #6b7280;
                "
              >
                If the button does not work,
                copy and paste this link into
                your browser:
              </p>

              <p
                style="
                  margin: 0;
                  font-size: 12px;
                  line-height: 1.6;
                  word-break: break-all;
                "
              >

                <a
                  href="${buttonUrl}"
                  style="color: #047857;"
                >
                  ${buttonUrl}
                </a>

              </p>

              <div
                style="
                  margin: 28px 0 20px;
                  border-top: 1px solid #e5e7eb;
                "
              ></div>

              <p
                style="
                  margin: 0;
                  font-size: 14px;
                  line-height: 1.7;
                  color: #374151;
                "
              >
                Best regards,<br />
                <strong>The QueueLess Team</strong>
              </p>

            </td>

          </tr>

          <!-- EMAIL FOOTER -->

          <tr>

            <td
              align="center"
              style="
                padding: 24px;
                background-color: #f9fafb;
                border-top: 1px solid #e5e7eb;
              "
            >

              <p
                style="
                  margin: 0 0 10px;
                  font-size: 13px;
                  font-weight: 600;
                  color: #6b7280;
                "
              >
                Less waiting. More living.
              </p>

              <p
                style="
                  margin: 0;
                  font-size: 11px;
                  line-height: 1.6;
                  color: #6b7280;
                "
              >
                &copy; ${year} QueueLess.
                All rights reserved.
              </p>

              <p
                style="
                  margin: 12px 0 0;
                  font-size: 11px;
                  line-height: 1.6;
                  color: #6b7280;
                "
              >
                This is an automated email.
              </p>

            </td>

          </tr>

        </table>

      </td>

    </tr>

  </table>

</body>

</html>
  `.trim();
};
