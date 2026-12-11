import { Outlet } from "react-router-dom";

import {
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Clock3,
  Users,
} from "lucide-react";

import { motion, useReducedMotion } from "motion/react";

import Logo from "../common/Logo";

export default function AuthLayout() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="min-h-dvh bg-white lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      {/* Desktop brand panel */}

      <aside className="relative hidden p-3 lg:block">
        <div className="sticky top-3 flex min-h-[calc(100dvh-24px)] flex-col overflow-hidden rounded-3xl bg-primary-900 p-10 text-white xl:p-14">
          {/* Decorative background */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute -right-40 -top-40 h-120 w-120 rounded-full border border-white/10" />

            <div className="absolute -right-28 -top-28 h-100 w-100 rounded-full border border-white/10" />

            <div className="absolute -bottom-32 -left-32 h-100 w-100 rounded-full bg-primary-600/20 blur-3xl" />

            <div className="absolute right-0 top-1/2 h-72 w-72 rounded-full bg-primary-500/10 blur-3xl" />
          </div>

          <div className="relative z-10">
            <Logo variant="light" size="lg" />
          </div>

          <div className="relative z-10 flex flex-1 flex-col justify-center py-12">
            {/* Brand message */}

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-primary-200">
                <span className="h-2 w-2 rounded-full bg-primary-400" />A better
                way to wait
              </div>

              <h1 className="text-5xl font-semibold leading-[1.1] tracking-tight xl:text-6xl">
                Your time
                <span className="block text-primary-300">matters.</span>
              </h1>

              <p className="mt-5 max-w-md text-base leading-relaxed text-primary-100/80 xl:text-lg">
                Give your customers the freedom to wait anywhere. Manage your
                queues, reduce waiting times, and make every minute count.
              </p>
            </motion.div>

            {/* Product preview */}

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: reduceMotion ? 0 : 0.2,
              }}
              className="relative mt-12 max-w-md"
            >
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
                <div className="rounded-xl bg-white p-6 text-foreground shadow-card">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted">
                      <Users size={15} />
                      Your queue position
                    </div>

                    <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-800">
                      Live
                    </span>
                  </div>

                  <div className="mt-6 flex items-center gap-5">
                    <span className="text-5xl font-bold tracking-tighter text-primary-700">
                      03
                    </span>

                    <div>
                      <p className="font-semibold">Almost your turn!</p>

                      <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                        <Clock3 size={13} />
                        Estimated wait: 8 mins
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 h-2 overflow-hidden rounded-full bg-primary-100">
                    <motion.div
                      initial={{
                        width: reduceMotion ? "75%" : 0,
                      }}
                      animate={{ width: "75%" }}
                      transition={{
                        duration: reduceMotion ? 0 : 1.2,
                        delay: reduceMotion ? 0 : 0.4,
                      }}
                      className="h-full rounded-full bg-primary-600"
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-primary-800">
                    <CheckCircle2 size={15} />
                    You're getting closer
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-400/15 text-primary-300">
                    <BellRing size={19} />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-medium">Never miss your turn</p>

                    <p className="mt-1 text-xs text-primary-200/70">
                      Get notified when it's time.
                    </p>
                  </div>

                  <ArrowUpRight size={18} className="text-primary-300" />
                </div>
              </div>

              <p className="mt-3 text-xs text-primary-200/70">
                Illustrative queue preview
              </p>
            </motion.div>
          </div>

          {/* Brand footer */}

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-primary-200/70">
            <span>Less waiting. More living.</span>

            <span>© {new Date().getFullYear()} QueueLess</span>
          </div>
        </div>
      </aside>

      {/* Authentication content */}

      <main className="flex min-h-dvh flex-col px-6 py-8 sm:px-12 lg:px-16">
        <header className="mb-12 lg:hidden">
          <Logo size="lg" />
        </header>

        <div className="flex flex-1 items-center justify-center py-6 lg:py-12">
          <div className="w-full max-w-105">
            <Outlet />
          </div>
        </div>

        <footer className="pt-8 text-center text-xs text-muted">
          © {new Date().getFullYear()} QueueLess. All rights reserved.
        </footer>
      </main>
    </div>
  );
}
