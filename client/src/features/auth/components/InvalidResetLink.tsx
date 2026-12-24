import { ArrowLeft, ArrowRight, Link2Off } from "lucide-react";
import { APP_ROUTES } from "../../../routes/route.constants";

import { Link, useNavigate } from "react-router-dom";

import { motion } from "motion/react";

import Button from "../../../components/ui/Button";

export default function InvalidResetLink() {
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
      {/* Invalid link icon */}

      <div
        className="
          mx-auto mb-7 flex h-20 w-20
          items-center justify-center
          rounded-full bg-amber-50
          text-amber-600
        "
      >
        <Link2Off size={36} strokeWidth={1.7} />
      </div>

      <h1
        className="
          text-3xl font-bold
          tracking-tight text-foreground
        "
      >
        This link is no longer valid
      </h1>

      <p
        className="
          mt-4 text-sm leading-7
          text-muted
        "
      >
        Your password reset link may have expired, already been used or become
        invalid.
      </p>

      <div
        className="
          mt-6 rounded-xl border
          border-border bg-background
          p-4
        "
      >
        <p
          className="
            text-sm leading-6
            text-muted
          "
        >
          For your security, password reset links expire after 15 minutes and
          can only be used once.
        </p>
      </div>

      <Button
        size="lg"
        fullWidth
        className="mt-7"
        onClick={() => {
          navigate("/forgot-password", {
            replace: true,
          });
        }}
      >
        Request a new link
        <ArrowRight size={18} />
      </Button>

      <Link
        to={APP_ROUTES.LOGIN}
        className="
          mt-7 inline-flex items-center
          justify-center gap-2
          text-sm font-semibold
          text-primary-700
          hover:text-primary-800
        "
      >
        <ArrowLeft size={17} />
        Back to sign in
      </Link>
    </motion.div>
  );
}
