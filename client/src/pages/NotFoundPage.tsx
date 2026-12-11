import { useNavigate } from "react-router-dom";

import { ArrowLeft, Compass, Home } from "lucide-react";

import { motion } from "motion/react";

import Logo from "../components/common/Logo";

import Button from "../components/ui/Button";

export default function NotFoundPage() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/", {
        replace: true,
      });
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Header */}

      <header className="border-b border-border bg-white">
        <div
          className="
            mx-auto flex h-20 max-w-7xl
            items-center px-6 sm:px-8
          "
        >
          <Logo size="lg" />
        </div>
      </header>

      {/* Main content */}

      <main
        className="
          flex flex-1 items-center
          justify-center px-6 py-16
        "
      >
        <motion.div
          initial={{
            opacity: 0,
            y: 16,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.4,
          }}
          className="w-full max-w-md text-center"
        >
          {/* Illustration */}

          <div
            className="
              relative mx-auto mb-8
              flex h-28 w-28
              items-center justify-center
              rounded-full bg-primary-50
            "
          >
            <div
              className="
                absolute inset-2
                rounded-full border
                border-primary-100
              "
            />

            <Compass size={52} strokeWidth={1.5} className="text-primary-700" />
          </div>

          {/* Error code */}

          <p
            className="
              text-6xl font-bold
              tracking-tight text-primary-700
              sm:text-7xl
            "
          >
            404
          </p>

          {/* Heading */}

          <h1
            className="
              mt-5 text-3xl font-bold
              tracking-tight text-foreground
            "
          >
            You've lost your way.
          </h1>

          {/* Description */}

          <p
            className="
              mt-4 text-sm leading-7
              text-muted sm:text-base
            "
          >
            The page you're looking for doesn't exist or may have been moved.
            Let's get you back on track.
          </p>

          {/* Actions */}

          <div
            className="
              mx-auto mt-8 flex
              max-w-xs flex-col gap-3
            "
          >
            <Button
              size="lg"
              fullWidth
              onClick={() => {
                navigate("/", {
                  replace: true,
                });
              }}
            >
              <Home size={18} />
              Back to homepage
            </Button>

            <Button variant="ghost" size="lg" fullWidth onClick={handleGoBack}>
              <ArrowLeft size={18} />
              Go back
            </Button>
          </div>
        </motion.div>
      </main>

      {/* Footer */}

      <footer
        className="
          border-t border-border
          bg-white px-6 py-6
          text-center
        "
      >
        <p className="text-xs text-muted">
          Your time matters. Skip the waiting, not your turn.
        </p>

        <p className="mt-2 text-xs text-muted">
          &copy; {new Date().getFullYear()} QueueLess. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
