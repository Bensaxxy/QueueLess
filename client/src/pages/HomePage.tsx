import { useNavigate } from "react-router-dom";

import { ArrowRight, Clock3, Users, BellRing } from "lucide-react";

import { motion } from "motion/react";

import Logo from "../components/common/Logo";

import Button from "../components/ui/Button";

import { useAuthStore } from "../features/auth/stores/auth.store";

const features = [
  {
    icon: Clock3,

    title: "Save time",

    description: "Spend less time waiting in physical queues.",
  },
  {
    icon: Users,

    title: "Manage queues",

    description: "Organize customers with a simple digital queue.",
  },
  {
    icon: BellRing,

    title: "Stay informed",

    description: "Know when your turn is getting closer.",
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  const isAuthenticated = useAuthStore(
    (state) => state.status === "authenticated",
  );

  return (
    <div className="min-h-dvh bg-background">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-6">
        <Logo />

        <Button
          variant="outline"
          onClick={() => navigate(isAuthenticated ? "/welcome" : "/login")}
        >
          {isAuthenticated ? "Dashboard" : "Sign in"}
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20 pt-20 sm:pt-28">
        <motion.section
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
          }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-4 py-2 text-xs font-semibold text-primary-800">
            <span className="h-2 w-2 rounded-full bg-primary-600" />
            The smarter way to wait
          </div>

          <h1 className="mt-8 text-5xl font-bold leading-tight tracking-tighter sm:text-7xl">
            Your time
            <span className="block text-primary-700">matters.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            QueueLess helps businesses manage queues effortlessly while giving
            customers the freedom to wait anywhere.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              onClick={() =>
                navigate(isAuthenticated ? "/welcome" : "/register")
              }
            >
              {isAuthenticated ? "Go to dashboard" : "Get started"}

              <ArrowRight size={18} />
            </Button>

            {!isAuthenticated && (
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/login")}
              >
                Sign in
              </Button>
            )}
          </div>
        </motion.section>

        <section className="mt-20 grid gap-5 sm:grid-cols-3">
          {features.map((feature, index) => (
            <motion.article
              key={feature.title}
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.4,
                delay: index * 0.1,
              }}
              className="rounded-2xl border border-border bg-white p-6 shadow-soft"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                <feature.icon size={24} />
              </div>

              <h2 className="mt-5 font-semibold">{feature.title}</h2>

              <p className="mt-2 text-sm leading-relaxed text-muted">
                {feature.description}
              </p>
            </motion.article>
          ))}
        </section>
      </main>
    </div>
  );
}
