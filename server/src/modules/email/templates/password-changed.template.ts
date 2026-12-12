export interface PasswordChangedEmailData {
  firstName: string;
  changedAt: Date;
  loginUrl: string;
  resetPasswordUrl: string;
}

const escapeHtml = (value: string): string => {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

export const passwordChangedTemplate = (data: PasswordChangedEmailData) => {
  const firstName = escapeHtml(data.firstName);

  const loginUrl = escapeHtml(data.loginUrl);

  const resetPasswordUrl = escapeHtml(data.resetPasswordUrl);

  const changedAt = data.changedAt.toUTCString();

  const subject = "Your QueueLess password has been changed";

  const text = `
Hello ${data.firstName},

Your QueueLess account password was changed successfully.

Date and time: ${changedAt}

For your security, all existing sessions have been signed out.

If you made this change, you can sign in again using your new password:

${data.loginUrl}

If you did not make this change, reset your password immediately:

${data.resetPasswordUrl}

QueueLess Security Team
  `.trim();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />
  <title>${subject}</title>
</head>
<body style="
  margin:0;
  padding:32px 16px;
  background:#f3f4f6;
  font-family:Arial,sans-serif;
  color:#111827;
">
  <div style="
    max-width:560px;
    margin:auto;
    background:#ffffff;
    border-radius:16px;
    overflow:hidden;
    border:1px solid #e5e7eb;
  ">
    <div style="
      background:#059669;
      padding:28px;
      color:#ffffff;
      font-size:24px;
      font-weight:bold;
    ">
      QueueLess
    </div>

    <div style="padding:32px;">
      <p style="
        color:#059669;
        font-size:12px;
        font-weight:bold;
        letter-spacing:1px;
      ">
        ACCOUNT SECURITY
      </p>

      <h1 style="
        font-size:24px;
        line-height:1.4;
      ">
        Your password has been changed
      </h1>

      <p>Hello ${firstName},</p>

      <p style="line-height:1.7;">
        Your QueueLess account password
        was changed successfully.
      </p>

      <div style="
        background:#f9fafb;
        border:1px solid #e5e7eb;
        border-radius:12px;
        padding:20px;
        margin:24px 0;
      ">
        <p style="
          margin:0 0 8px;
          color:#6b7280;
          font-size:13px;
        ">
          Date and time
        </p>

        <strong>${changedAt}</strong>

        <p style="
          margin:16px 0 0;
          color:#047857;
          font-size:14px;
        ">
          All previous sessions have been
          signed out.
        </p>
      </div>

      <p style="line-height:1.7;">
        If you made this change, sign in
        again using your new password.
      </p>

      <a href="${loginUrl}" style="
        display:inline-block;
        background:#059669;
        color:#ffffff;
        text-decoration:none;
        padding:14px 24px;
        border-radius:8px;
        font-weight:bold;
        margin:12px 0 24px;
      ">
        Sign in to QueueLess
      </a>

      <div style="
        background:#fffbeb;
        border:1px solid #fde68a;
        border-radius:10px;
        padding:18px;
      ">
        <strong>
          Didn't change your password?
        </strong>

        <p style="
          font-size:14px;
          line-height:1.6;
        ">
          If you did not make this change,
          reset your password immediately
          and secure your account.
        </p>

        <a
          href="${resetPasswordUrl}"
          style="color:#047857;"
        >
          Reset your password
        </a>
      </div>

      <p style="
        margin-top:28px;
        font-size:14px;
        color:#6b7280;
      ">
        QueueLess Security Team
      </p>
    </div>

    <div style="
      padding:20px;
      text-align:center;
      background:#f9fafb;
      color:#6b7280;
      font-size:12px;
    ">
      Your time matters.
      Skip the waiting, not your turn.
    </div>
  </div>
</body>
</html>
  `.trim();

  return {
    subject,
    text,
    html,
  };
};
