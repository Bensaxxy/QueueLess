import { ArrowRight, CircleCheck, ShieldCheck } from "lucide-react";
import { APP_ROUTES } from "../../../routes/route.constants";

import { useNavigate } from "react-router-dom";

import { motion } from "motion/react";

import Button from "../../../components/ui/Button";

export default function ResetPasswordSuccess() {
  const navigate = useNavigate();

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
      {/* Success icon */}

      <motion.div
        initial={{
          scale: 0.85,
          opacity: 0,
        }}
        animate={{
          scale: 1,
          opacity: 1,
        }}
        transition={{
          duration: 0.4,
        }}
        className="
          mx-auto mb-7 flex h-24 w-24
          items-center justify-center
          rounded-full bg-primary-50
          text-primary-700
        "
      >
        <CircleCheck size={46} strokeWidth={1.7} />
      </motion.div>

      {/* Success message */}

      <h1
        className="
          text-3xl font-bold
          tracking-tight text-foreground
        "
      >
        Password updated!
      </h1>

      <p
        className="
          mt-4 text-sm leading-7
          text-muted
        "
      >
        Your password has been successfully reset. You can now sign in to your
        QueueLess account using your new password.
      </p>

      {/* Security information */}

      <div
        className="
          mt-7 flex items-start gap-3
          rounded-xl border
          border-primary-100
          bg-primary-50 p-4 text-left
        "
      >
        <ShieldCheck
          size={21}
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
            Your account is secure
          </p>

          <p
            className="
              mt-1 text-sm leading-6
              text-primary-800
            "
          >
            Previous login sessions have been signed out for your security.
          </p>
        </div>
      </div>

      {/* Login button */}

      <Button
        size="lg"
        fullWidth
        className="mt-8"
        onClick={() => {
          navigate(APP_ROUTES.LOGIN, {
            replace: true,
          });
        }}
      >
        Sign in
        <ArrowRight size={18} />
      </Button>
    </motion.div>
  );
}
