import { ArrowLeft, MailCheck, RefreshCw, Info } from "lucide-react";
import { APP_ROUTES } from "../../../routes/route.constants";

import { Link } from "react-router-dom";

import { motion } from "motion/react";

import Button from "../../../components/ui/Button";

interface CheckEmailStateProps {
  email: string;

  countdown: number;

  isResending: boolean;

  onResend: () => void;

  onChangeEmail: () => void;
}

export default function CheckEmailState({
  email,

  countdown,

  isResending,

  onResend,

  onChangeEmail,
}: CheckEmailStateProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 12,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.35,
      }}
      className="w-full text-center"
    >
      {/* Email icon */}

      <div
        className="
          mx-auto mb-7 flex h-20 w-20
          items-center justify-center
          rounded-full bg-primary-50
          text-primary-700
        "
      >
        <MailCheck size={36} strokeWidth={1.7} />
      </div>

      {/* Heading */}

      <h1
        className="
          text-3xl font-bold
          tracking-tight text-foreground
        "
      >
        Check your email
      </h1>

      <p
        className="
          mt-3 text-sm leading-7
          text-muted
        "
      >
        If an account exists with the email address below, password reset
        instructions will be sent.
      </p>

      {/* Submitted email */}

      <div
        className="
          mt-5 rounded-xl border
          border-border bg-background
          px-4 py-3
        "
      >
        <p
          className="
            break-all text-sm
            font-semibold text-foreground
          "
        >
          {email}
        </p>
      </div>

      {/* Helpful information */}

      <div
        className="
          mt-6 flex items-start gap-3
          rounded-xl bg-primary-50
          p-4 text-left
        "
      >
        <Info
          size={19}
          className="
            mt-0.5 shrink-0
            text-primary-700
          "
        />

        <div>
          <p
            className="
              text-sm font-semibold
              text-primary-900
            "
          >
            Didn't receive an email?
          </p>

          <p
            className="
              mt-1 text-sm leading-6
              text-primary-800
            "
          >
            Check your spam or junk folder. You can also request another
            password reset link.
          </p>
        </div>
      </div>

      {/* Resend button */}

      <Button
        variant="outline"
        size="lg"
        fullWidth
        disabled={countdown > 0 || isResending}
        isLoading={isResending}
        loadingText="Resending email..."
        onClick={onResend}
        className="mt-7"
      >
        <RefreshCw size={17} />

        {countdown > 0 ? `Resend email in ${countdown}s` : "Resend email"}
      </Button>

      {/* Change email */}

      <p className="mt-5 text-sm text-muted">
        Entered the wrong email?{" "}
        <button
          type="button"
          disabled={isResending}
          onClick={onChangeEmail}
          className="
            font-semibold text-primary-700
            hover:text-primary-800
            hover:underline
            disabled:opacity-50
          "
        >
          Change email
        </button>
      </p>

      {/* Back to login */}

      <Link
        to={APP_ROUTES.LOGIN}
        className="
          mt-8 inline-flex items-center
          justify-center gap-2 text-sm
          font-semibold text-primary-700
          hover:text-primary-800
        "
      >
        <ArrowLeft size={17} />
        Back to sign in
      </Link>
    </motion.div>
  );
}
