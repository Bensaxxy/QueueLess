import { Link } from "react-router-dom";

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ListOrdered,
  QrCode,
} from "lucide-react";

import { motion } from "motion/react";
import Logo from "../../../components/common/Logo";
import Button from "../../../components/ui/Button";

const onboardingSteps = [
  {
    icon: Building2,

    title: "Set up your business",

    description: "Add your business name and information.",
  },
  {
    icon: ListOrdered,

    title: "Create your first queue",

    description: "Configure how customers join and wait.",
  },
  {
    icon: QrCode,

    title: "Share your queue",

    description: "Let customers join using a link or QR code.",
  },
];

export default function WelcomePage() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5">
          <Logo />

          <Link
            to="/"
            className="text-sm font-medium text-muted transition-colors hover:text-primary-700"
          >
            Back to home
          </Link>
        </div>
      </header>

      <main className="flex min-h-[calc(100dvh-81px)] items-center justify-center px-6 py-12">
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
          className="w-full max-w-xl rounded-3xl border border-border bg-white p-7 shadow-soft sm:p-10"
        >
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
              <CheckCircle2 size={34} strokeWidth={1.7} aria-hidden="true" />
            </div>

            <span className="mb-3 inline-block rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-800">
              Onboarding preview
            </span>

            <h1 className="text-3xl font-bold tracking-tight">
              Welcome to QueueLess.
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              A better waiting experience starts here. Here's what you'll be
              able to do next.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            {onboardingSteps.map((step) => (
              <div
                key={step.title}
                className="flex items-center gap-4 rounded-xl border border-border bg-background p-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                  <step.icon size={21} aria-hidden="true" />
                </div>

                <div className="flex-1">
                  <h2 className="text-sm font-semibold">{step.title}</h2>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Button fullWidth size="lg" disabled className="mt-8">
            Set up your business
            <ArrowRight size={18} aria-hidden="true" />
          </Button>

          <p className="mt-4 text-center text-xs text-muted">
            Business onboarding is coming in Phase 3.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
