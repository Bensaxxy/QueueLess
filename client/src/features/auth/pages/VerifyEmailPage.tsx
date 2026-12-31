import { useEffect, useState } from "react";
import { APP_ROUTES } from "../../../routes/route.constants";

import { useNavigate } from "react-router-dom";

import {
  ArrowRight,
  ArrowLeft,
  MailCheck,
  CircleCheck,
  CircleAlert,
  Link2Off,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import { motion, AnimatePresence } from "motion/react";

import Button from "../../../components/ui/Button";
import Spinner from "../../../components/ui/Spinner";

import { useVerifyEmail } from "../hooks/useVerifyEmail";

import { useAuthStore } from "../stores/auth.store";

import { getApiError } from "../../../lib/api-error";
import AuthHeader from "../../../components/AuthHeader";

type VerificationStatus =
  | "ready"
  | "verifying"
  | "success"
  | "invalid"
  | "error";

const REDIRECT_SECONDS = 5;

const TOKEN_PATTERN = /^[a-f0-9]{64}$/;

// ========================================
// READ VERIFICATION TOKEN
// ========================================

const readVerificationToken = (): string | null => {
  const fragment = window.location.hash.slice(1);

  const params = new URLSearchParams(fragment);

  const token = params.get("token");

  const invitationToken = params.get("invitationToken");
  if (invitationToken && TOKEN_PATTERN.test(invitationToken)) {
    try {
      sessionStorage.setItem("queueless.team.invitationToken", invitationToken);
      sessionStorage.setItem("queueless.auth.returnTo", "/team/invitation");
    } catch { /* The original invitation email remains available. */ }
  }

  if (!token || !TOKEN_PATTERN.test(token)) {
    return null;
  }

  return token;
};

export default function VerifyEmailPage() {
  const navigate = useNavigate();

  const verifyMutation = useVerifyEmail();

  const authStatus = useAuthStore((state) => state.status);

  const [token, setToken] = useState<string | null>(readVerificationToken);

  const [status, setStatus] = useState<VerificationStatus>(
    token ? "ready" : "invalid",
  );

  const [errorMessage, setErrorMessage] = useState("");

  const [countdown, setCountdown] = useState(REDIRECT_SECONDS);
  const invitationReturnTo = (() => {
    try {
      const hashReturnTo = new URLSearchParams(window.location.hash.slice(1)).get("returnTo");
      if (hashReturnTo === "/team/invitation") return hashReturnTo;
      const value = sessionStorage.getItem("queueless.auth.returnTo");
      return value?.startsWith("/") && !value.startsWith("//") ? value : undefined;
    } catch { return undefined; }
  })();

  // ========================================
  // REMOVE TOKEN FROM VISIBLE URL
  // ========================================

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));

    if (params.has("token")) {
      window.history.replaceState(
        window.history.state,

        "",

        window.location.pathname + window.location.search,
      );
    }
  }, []);

  // ========================================
  // SUCCESS REDIRECTION
  // ========================================

  useEffect(() => {
    if (status !== "success" || authStatus !== "unauthenticated") {
      return;
    }

    const redirectAt = Date.now() + REDIRECT_SECONDS * 1000;

    const updateCountdown = () => {
      setCountdown(Math.max(0, Math.ceil((redirectAt - Date.now()) / 1000)));
    };

    const interval = window.setInterval(updateCountdown, 250);

    const timeout = window.setTimeout(
      () => {
        navigate(APP_ROUTES.LOGIN, {
          replace: true,

          state: {
            emailVerified: true,
            returnTo: invitationReturnTo,
          },
        });
      },

      REDIRECT_SECONDS * 1000,
    );

    return () => {
      window.clearInterval(interval);

      window.clearTimeout(timeout);
    };
  }, [status, authStatus, navigate]);

  // ========================================
  // VERIFY EMAIL
  // ========================================

  const handleVerifyEmail = async () => {
    if (!token || verifyMutation.isPending || status === "verifying") {
      return;
    }

    setStatus("verifying");

    setErrorMessage("");

    try {
      await verifyMutation.mutateAsync(token);

      setToken(null);

      setCountdown(REDIRECT_SECONDS);

      setStatus("success");

      // Do not create an authentication
      // session or update the auth store.
    } catch (error) {
      const apiError = getApiError(error);

      setErrorMessage(apiError.message);

      if (
        apiError.statusCode === 400 ||
        apiError.statusCode === 404 ||
        apiError.statusCode === 410
      ) {
        setToken(null);

        setStatus("invalid");

        return;
      }

      setStatus("error");
    } finally {
      verifyMutation.reset();
    }
  };

  // ========================================
  // CONTINUE TO SIGN IN
  // ========================================

  const handleContinue = () => {
    navigate(APP_ROUTES.LOGIN, {
      replace: true,

      state: {
        emailVerified: status === "success",
        returnTo: invitationReturnTo,
      },
    });
  };

  const handleRequestNewLink = () => {
    navigate("/check-email", {
      replace: true,
    });
  };

  // A verification link may be opened
  // while another account is signed in.
  // Do not silently sign out that account.

  const isAlreadyAuthenticated = authStatus === "authenticated";

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={status}
        initial={{
          opacity: 0,
          y: 10,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          y: -8,
        }}
        transition={{
          duration: 0.25,
        }}
        className="w-full"
      >
        {/* CONFIRMATION STATE */}

        {status === "ready" && (
          <>
            <AuthHeader
              icon={MailCheck}
              title="Verify your email."
              description="
                Confirm ownership of your
                email address to activate
                your QueueLess account.
              "
            />

            <div
              className="
                rounded-2xl border
                border-primary-100
                bg-primary-50 p-5
              "
            >
              <div className="flex gap-3">
                <ShieldCheck
                  size={22}
                  className="
                    shrink-0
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
                    Secure email verification
                  </p>

                  <p
                    className="
                      mt-2 text-sm leading-6
                      text-primary-800
                    "
                  >
                    This verification link can only be used once and expires
                    after 24 hours.
                  </p>
                </div>
              </div>
            </div>

            <Button
              size="lg"
              fullWidth
              onClick={handleVerifyEmail}
              className="mt-6"
            >
              Verify email address
              <ArrowRight size={18} />
            </Button>
          </>
        )}

        {/* LOADING STATE */}

        {status === "verifying" && (
          <div role="status" className="py-10 text-center">
            <div
              className="
                mx-auto mb-7 flex
                h-24 w-24 items-center
                justify-center
                rounded-full bg-primary-50
              "
            >
              <Spinner size={42} className="text-primary-700" />
            </div>

            <h1
              className="
                text-3xl font-bold
                tracking-tight
                text-foreground
              "
            >
              Verifying your email...
            </h1>

            <p
              className="
                mt-4 text-sm
                leading-7 text-muted
              "
            >
              Please wait while we confirm your email address.
            </p>

            <Button
              size="lg"
              fullWidth
              isLoading
              loadingText="Verifying..."
              className="mt-8"
            >
              Verify email
            </Button>
          </div>
        )}

        {/* SUCCESS STATE */}

        {status === "success" && (
          <div className="text-center">
            <motion.div
              initial={{
                scale: 0.7,
                opacity: 0,
              }}
              animate={{
                scale: 1,
                opacity: 1,
              }}
              transition={{
                type: "spring",
                stiffness: 220,
                damping: 18,
              }}
              className="
                mx-auto mb-7 flex
                h-24 w-24 items-center
                justify-center rounded-full
                bg-primary-50
              "
            >
              <CircleCheck
                size={52}
                strokeWidth={1.6}
                className="text-primary-700"
              />
            </motion.div>

            <h1
              className="
                text-3xl font-bold
                tracking-tight
                text-foreground
              "
            >
              Email verified!
            </h1>

            <p
              className="
                mt-4 text-sm leading-7
                text-muted
              "
            >
              Your email address has been successfully verified. Your QueueLess
              account is now ready to use.
            </p>

            <div
              className="
                mt-6 flex items-center
                justify-center gap-2
                rounded-xl border
                border-primary-100
                bg-primary-50 p-4
                text-sm font-medium
                text-primary-800
              "
            >
              <ShieldCheck size={19} />
              Account successfully activated
            </div>

            {!isAlreadyAuthenticated && (
              <>
                <p
                  className="
                    mt-7 text-sm
                    text-muted
                  "
                >
                  Redirecting to sign in in{" "}
                  <span
                    className="
                      font-semibold
                      tabular-nums
                      text-primary-700
                    "
                  >
                    {countdown}
                  </span>{" "}
                  seconds...
                </p>

                <div
                  role="progressbar"
                  aria-label="Redirect progress"
                  aria-valuemin={0}
                  aria-valuemax={REDIRECT_SECONDS}
                  aria-valuenow={REDIRECT_SECONDS - countdown}
                  className="
                    mt-3 h-1.5
                    overflow-hidden
                    rounded-full
                    bg-primary-100
                  "
                >
                  <motion.div
                    initial={{
                      width: "0%",
                    }}
                    animate={{
                      width: `${
                        ((REDIRECT_SECONDS - countdown) / REDIRECT_SECONDS) *
                        100
                      }%`,
                    }}
                    transition={{
                      duration: 0.3,
                    }}
                    className="
                      h-full rounded-full
                      bg-primary-600
                    "
                  />
                </div>

                <Button
                  size="lg"
                  fullWidth
                  onClick={handleContinue}
                  className="mt-7"
                >
                  Continue to sign in
                  <ArrowRight size={18} />
                </Button>
              </>
            )}

            {isAlreadyAuthenticated && (
              <>
                <div
                  className="
                    mt-6 rounded-xl
                    border border-amber-200
                    bg-amber-50 p-4
                    text-sm leading-6
                    text-amber-900
                  "
                >
                  You already have an active session. Sign out of your current
                  account before signing in to the newly verified account.
                </div>

                <Button
                  size="lg"
                  fullWidth
                  className="mt-6"
                  onClick={() =>
                    navigate("/welcome", {
                      replace: true,
                    })
                  }
                >
                  Return to current account
                </Button>
              </>
            )}
          </div>
        )}

        {/* INVALID OR EXPIRED LINK */}

        {status === "invalid" && (
          <>
            <AuthHeader
              icon={Link2Off}
              title="Verification link invalid."
              description="
                This verification link may
                have expired, already been
                used, or is no longer valid.
              "
            />

            <div
              className="
                rounded-xl border
                border-amber-200
                bg-amber-50 p-4
              "
            >
              <div className="flex gap-3">
                <CircleAlert
                  size={20}
                  className="
                    shrink-0
                    text-amber-700
                  "
                />

                <p
                  className="
                    text-sm leading-6
                    text-amber-900
                  "
                >
                  Request a new verification link if you have not verified your
                  email. If you have already verified it, you can proceed to
                  sign in.
                </p>
              </div>
            </div>

            <Button
              size="lg"
              fullWidth
              onClick={handleRequestNewLink}
              className="mt-6"
            >
              Request a new link
              <ArrowRight size={18} />
            </Button>
          </>
        )}

        {/* NETWORK OR SERVER ERROR */}

        {status === "error" && (
          <>
            <AuthHeader
              icon={CircleAlert}
              title="Unable to verify email."
              description="
                Something went wrong while
                verifying your email address.
              "
            />

            <div
              role="alert"
              className="
                rounded-xl border
                border-red-200 bg-red-50
                p-4 text-sm leading-6
                text-red-800
              "
            >
              {errorMessage || "Please try again later."}
            </div>

            <Button
              size="lg"
              fullWidth
              onClick={handleVerifyEmail}
              disabled={!token}
              className="mt-6"
            >
              <RefreshCw size={18} />
              Try again
            </Button>
          </>
        )}

        {/* SHARED NAVIGATION */}

        {status !== "verifying" && status !== "success" && (
          <Button
            variant="ghost"
            fullWidth
            size="md"
            onClick={handleContinue}
            className="mt-3"
          >
            <ArrowLeft size={16} />

            {isAlreadyAuthenticated
              ? "Back to current account"
              : "Back to sign in"}
          </Button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
