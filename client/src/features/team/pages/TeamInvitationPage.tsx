import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Building2, CircleAlert, UserCheck } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import Button from "../../../components/ui/Button";
import Spinner from "../../../components/ui/Spinner";
import { APP_ROUTES } from "../../../routes/route.constants";
import { getApiError } from "../../../lib/api-error";
import { useAuthStore } from "../../auth/stores/auth.store";
import { useAuthSessionLifecycle } from "../../../providers/SessionLifecycleProvider";
import { acceptTeamInvitation, declineTeamInvitation, previewTeamInvitation } from "../services/team.service";
import type { TeamRole } from "../types/team.types";

const roleTitle: Record<Exclude<TeamRole, "OWNER">, string> = { MANAGER: "Manager", STAFF: "Staff", VIEWER: "Viewer" };

export default function TeamInvitationPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [token] = useState(() => {
    const fromUrl = searchParams.get("token");
    if (fromUrl) {
      try { sessionStorage.setItem("queueless.team.invitationToken", fromUrl); } catch { /* Keep token in component state. */ }
      return fromUrl;
    }
    try { return sessionStorage.getItem("queueless.team.invitationToken") ?? ""; } catch { return ""; }
  });
  const user = useAuthStore((state) => state.user);
  const { endSession } = useAuthSessionLifecycle();
  const preview = useQuery({ queryKey: ["team", "invitation-preview", token], queryFn: () => previewTeamInvitation(token), enabled: Boolean(token), retry: false, staleTime: 0 });
  const clearInvitationToken = () => { try { sessionStorage.removeItem("queueless.team.invitationToken"); sessionStorage.removeItem("queueless.auth.returnTo"); } catch { /* The URL is cleared below. */ } };
  const accept = useMutation({ mutationFn: () => acceptTeamInvitation(token), onSuccess: (response) => { const businessId = (response.data as { data?: { businessId?: string } } | undefined)?.data?.businessId; if (businessId) { try { localStorage.setItem("queueless.activeBusinessId", businessId); } catch { /* Backend will use the only active membership if storage is unavailable. */ } } clearInvitationToken(); toast.success("You joined the business team."); setSearchParams({}, { replace: true }); navigate(APP_ROUTES.DASHBOARD, { replace: true }); } });
  const decline = useMutation({ mutationFn: () => declineTeamInvitation(token), onSuccess: () => { clearInvitationToken(); toast.success("Invitation declined."); setSearchParams({}, { replace: true }); } });
  useEffect(() => { if (preview.data && searchParams.has("token")) setSearchParams({}, { replace: true }); }, [preview.data, searchParams, setSearchParams]);
  if (!token && !preview.data) return <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center p-6 text-center"><CircleAlert size={36} className="text-amber-600" /><h1 className="mt-4 text-xl font-semibold text-gray-900">Invitation link unavailable</h1><p className="mt-2 text-sm text-gray-500">This invitation link is invalid, expired, or has already been used.</p><Link className="mt-5 text-primary-700 underline" to={APP_ROUTES.HOME}>Return to QueueLess</Link></main>;
  if (preview.isPending) return <main className="flex min-h-screen items-center justify-center gap-3 bg-gray-50 text-sm text-gray-600"><Spinner /> Checking your invitation…</main>;
  if (preview.isError || !preview.data) return <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center p-6 text-center"><CircleAlert size={36} className="text-amber-600" /><h1 className="mt-4 text-xl font-semibold text-gray-900">Invitation no longer available</h1><p className="mt-2 text-sm text-gray-500">Ask the business owner to send a new invitation.</p></main>;
  const returnTo = window.location.pathname;
  if (!user) return <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center p-6 text-center"><div className="flex size-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-700"><Building2 size={28} /></div><h1 className="mt-5 text-2xl font-semibold text-gray-900">Join {preview.data.businessName}</h1><p className="mt-2 text-sm text-gray-600">You’re invited as {roleTitle[preview.data.role]}. Sign in with <strong>{preview.data.email}</strong> to accept.</p><div className="mt-6 flex w-full flex-col gap-3 sm:flex-row"><Link className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-primary-700 px-4 text-sm font-semibold text-white" to={APP_ROUTES.LOGIN} state={{ returnTo, email: preview.data.email }}>Sign in</Link><Link className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-gray-300 px-4 text-sm font-semibold text-gray-700" to={APP_ROUTES.REGISTER} state={{ returnTo, email: preview.data.email }}>Create an account</Link></div></main>;
  const emailMatches = user.email.trim().toLowerCase() === preview.data.email.trim().toLowerCase();
  return <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center p-6 text-center"><div className="flex size-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-700"><UserCheck size={28} /></div><h1 className="mt-5 text-2xl font-semibold text-gray-900">Team invitation</h1><p className="mt-2 text-sm text-gray-600">Join <strong>{preview.data.businessName}</strong> as {roleTitle[preview.data.role]} using {preview.data.email}?</p>{!emailMatches ? <section role="alert" className="mt-5 w-full rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900"><p className="font-semibold">You are signed in with a different email</p><p className="mt-1">This invitation was sent to <strong>{preview.data.email}</strong>, but the current account is <strong>{user.email}</strong>. Sign out, then sign in with the invited account.</p><Button className="mt-3" variant="outline" onClick={() => void endSession("logout")}>Switch account</Button></section> : <div className="mt-6 flex w-full gap-3"><Button fullWidth isLoading={accept.isPending} onClick={() => accept.mutate()}>Accept invitation</Button><Button fullWidth variant="outline" isLoading={decline.isPending} onClick={() => decline.mutate()}>Decline</Button></div>}{accept.isError && <p role="alert" className="mt-4 text-sm text-red-700">{getApiError(accept.error).message}</p>}{decline.isError && <p role="alert" className="mt-4 text-sm text-red-700">{getApiError(decline.error).message}</p>}</main>;
}
