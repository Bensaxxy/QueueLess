import { useLocation, useNavigate } from "react-router-dom";
import { APP_ROUTES } from "../../../routes/route.constants";

import { Mail, ArrowLeft, CircleAlert, Info } from "lucide-react";

import { motion } from "motion/react";

import Button from "../../../components/ui/Button";

import ResendVerificationForm from "../components/ResendVerificationForm";

import type { CheckEmailNavigationState } from "../types/auth.types";
import AuthHeader from "../../../components/AuthHeader";

const verificationSteps = [
  "Open your email inbox.",
  "Click the verification link.",
  "Verify your email address.",
  "Return to QueueLess and sign in.",
];

export default function CheckYourEmailPage() {
  const location = useLocation();

  const navigate = useNavigate();

  const state = location.state as CheckEmailNavigationState | null;

  const email = typeof state?.email === "string" ? state.email : "";

  const emailSent = state?.verificationEmailSent;

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
      }}
      className="w-full"
    >
      <AuthHeader
        icon={Mail}
        title="Check your email."
        description="
          Verify your email address to
          activate your QueueLess account
          before signing in.
        "
      />

      {/* Email delivery information */}

      {emailSent === true && email && (
        <div
          className="
            mb-6 rounded-xl border
            border-primary-100
            bg-primary-50 p-4 text-center
          "
        >
          <p
            className="
              text-xs font-medium
              text-primary-700
            "
          >
            Verification email sent to
          </p>

          <p
            className="
              mt-1 break-all text-sm
              font-semibold
              text-primary-900
            "
          >
            {email}
          </p>
        </div>
      )}

      {emailSent === false && (
        <div
          role="alert"
          className="
            mb-6 flex items-start gap-3
            rounded-xl border
            border-amber-200
            bg-amber-50 p-4
          "
        >
          <CircleAlert
            size={20}
            className="
              shrink-0 text-amber-700
            "
          />

          <div>
            <p
              className="
                text-sm font-semibold
                text-amber-900
              "
            >
              Email could not be sent
            </p>

            <p
              className="
                mt-1 text-sm leading-6
                text-amber-800
              "
            >
              Your account was created successfully, but we could not send the
              verification email. Please request a new link below.
            </p>
          </div>
        </div>
      )}

      {/* Verification instructions */}

      <div
        className="
          rounded-2xl border border-border
          bg-background p-5
        "
      >
        <h2
          className="
            mb-4 text-sm font-semibold
            text-foreground
          "
        >
          What happens next?
        </h2>

        <ol className="space-y-3">
          {verificationSteps.map((step, index) => (
            <li
              key={step}
              className="
                  flex items-center gap-3
                "
            >
              <span
                className="
                    flex h-7 w-7 shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-primary-100
                    text-xs font-semibold
                    text-primary-800
                  "
              >
                {index + 1}
              </span>

              <span
                className="
                    text-sm leading-6
                    text-muted
                  "
              >
                {step}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* Supporting information */}

      <div
        className="
          mt-4 flex items-start gap-2
          text-xs leading-5 text-muted
        "
      >
        <Info size={16} className="mt-0.5 shrink-0" />

        <p>
          Remember to check your spam or junk folder if you cannot find the
          verification email.
        </p>
      </div>

      {/* Resend verification */}

      <div
        className="
          mt-7 border-t border-border
          pt-6
        "
      >
        <h2
          className="
            text-sm font-semibold
            text-foreground
          "
        >
          Didn't receive the email?
        </h2>

        <p
          className="
            mb-4 mt-1 text-sm
            leading-6 text-muted
          "
        >
          Request a new verification link using your registered email address.
        </p>

        <ResendVerificationForm
          initialEmail={email}
          initialCooldown={emailSent === true}
        />
      </div>

      <Button
        variant="ghost"
        size="md"
        fullWidth
        className="mt-4"
        onClick={() =>
          navigate(APP_ROUTES.LOGIN, {
            replace: true,

            state: {
              email,
              returnTo: state?.returnTo,
            },
          })
        }
      >
        <ArrowLeft size={16} />
        Back to sign in
      </Button>
    </motion.div>
  );
}
