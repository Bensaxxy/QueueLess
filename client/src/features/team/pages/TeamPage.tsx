import { useEffect, useState } from "react";
import { Search, UserPlus, UsersRound, RefreshCw, ShieldCheck, Clock3, ListChecks } from "lucide-react";
import PageHeader from "../../dashboard/components/PageHeader";
import Button from "../../../components/ui/Button";
import { useBusinessResources } from "../../business/hooks/useBusinessResources";
import BusinessResourceStatus from "../../business/components/BusinessResourceStatus";
import { useTeamContext, useTeamManagement } from "../hooks/useTeamManagement";
import type { TeamMember, TeamRole } from "../types/team.types";
import { getApiError } from "../../../lib/api-error";

const roleLabel: Record<TeamRole, string> = { OWNER: "Owner", MANAGER: "Manager", STAFF: "Staff", VIEWER: "Viewer" };

function TeamMemberCard({ member, canManageRoles, canManageAssignments, canSuspend, resources, onRole, onStatus, onAssignments, onRemove }: {
  member: TeamMember; canManageRoles: boolean; canManageAssignments: boolean; canSuspend: boolean;
  resources: ReturnType<typeof useBusinessResources>;
  onRole: (role: Exclude<TeamRole, "OWNER">) => void;
  onStatus: (status: "ACTIVE" | "SUSPENDED") => void;
  onAssignments: (queueIds: string[], serviceIds: string[]) => void;
  onRemove: () => void;
}) {
  const [queueIds, setQueueIds] = useState(member.queueIds);
  const [serviceIds, setServiceIds] = useState(member.serviceIds);
  useEffect(() => {
    setQueueIds(member.queueIds);
    setServiceIds(member.serviceIds);
  }, [member.id, member.queueIds, member.serviceIds]);
  const isOwner = member.role === "OWNER";
  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-800">{member.user?.firstName?.[0] ?? "?"}{member.user?.lastName?.[0] ?? ""}</div>
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-gray-900">{member.user ? `${member.user.firstName} ${member.user.lastName}` : "Account unavailable"}</h3>
            <p className="truncate text-sm text-gray-500">{member.user?.email ?? ""}</p>
            <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${member.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : member.status === "SUSPENDED" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"}`}>{member.status.toLowerCase()}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canManageRoles && !isOwner ? <select aria-label={`Role for ${member.user?.email ?? "member"}`} className="min-h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800" value={member.role} onChange={(event) => onRole(event.target.value as Exclude<TeamRole, "OWNER">)}><option value="MANAGER">Manager</option><option value="STAFF">Staff</option><option value="VIEWER">Viewer</option></select> : <span className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700">{roleLabel[member.role]}</span>}
          {canSuspend && !isOwner && member.status !== "REMOVED" && <Button size="sm" variant="outline" onClick={() => onStatus(member.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED")}>{member.status === "SUSPENDED" ? "Restore" : "Suspend"}</Button>}
          {canSuspend && !isOwner && member.status !== "REMOVED" && <Button size="sm" variant="ghost" onClick={onRemove}>Remove</Button>}
        </div>
      </div>
      {canManageAssignments && !isOwner && member.status !== "REMOVED" && <details className="mt-4 border-t border-gray-100 pt-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-primary-700"><ListChecks size={16} /> Resource assignments <span className="ml-auto text-xs text-gray-500">{member.queueIds.length} queues · {member.serviceIds.length} services</span></summary>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <fieldset className="space-y-2"><legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Queues</legend>{resources.isLoading ? <p className="text-sm text-gray-500">Loading queues…</p> : resources.queues.map((resource) => <label key={resource.id} className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={queueIds.includes(resource.id)} onChange={(event) => setQueueIds((old) => event.target.checked ? [...old, resource.id] : old.filter((id) => id !== resource.id))} />{resource.name}</label>)}{!resources.isLoading && resources.queues.length === 0 && <p className="text-sm text-gray-500">{resources.isError ? "Queue options unavailable. Retry above." : "No queues available."}</p>}</fieldset>
          <fieldset className="space-y-2"><legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Services</legend>{resources.isLoading ? <p className="text-sm text-gray-500">Loading services…</p> : resources.services.map((resource) => <label key={resource.id} className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={serviceIds.includes(resource.id)} onChange={(event) => setServiceIds((old) => event.target.checked ? [...old, resource.id] : old.filter((id) => id !== resource.id))} />{resource.name}</label>)}{!resources.isLoading && resources.services.length === 0 && <p className="text-sm text-gray-500">{resources.isError ? "Service options unavailable. Retry above." : "No services available."}</p>}</fieldset>
        </div>
        <Button className="mt-4" size="sm" onClick={() => onAssignments(queueIds, serviceIds)}>Save assignments</Button>
      </details>}
    </article>
  );
}

export default function TeamPage() {
  const contextQuery = useTeamContext();
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Exclude<TeamRole, "OWNER">>("STAFF");
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"members" | "invitations" | "activity">("members");
  const context = contextQuery.data;
  const canReadTeam = Boolean(context?.permissions.includes("team.read"));
  const management = useTeamManagement(search.trim(), {
    enabled: contextQuery.isSuccess && canReadTeam,
    invitationsEnabled: activeTab === "invitations" && canReadTeam,
  });
  const resources = useBusinessResources(context?.business.id, { enabled: Boolean(context?.permissions.includes("team.invite") || context?.permissions.includes("team.assign")) });
  const canInvite = Boolean(context?.permissions.includes("team.invite"));
  const canRoles = Boolean(context?.permissions.includes("team.roles.manage"));
  const canAssign = Boolean(context?.permissions.includes("team.assign"));
  const canSuspend = Boolean(context?.permissions.includes("team.update"));
  const canAudit = Boolean(context?.permissions.includes("audit.read"));
  if (contextQuery.isPending) return <section role="status" className="animate-pulse rounded-2xl border border-gray-200 bg-white p-8 text-sm text-gray-500">Loading team access…</section>;
  if (contextQuery.isError || !context) return <section role="alert" className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900"><p>{contextQuery.error ? getApiError(contextQuery.error).message : "Team access is unavailable for this account."}</p><Button variant="outline" onClick={() => void contextQuery.refetch()}>Try again</Button></section>;
  if (!canReadTeam) return <section role="status" className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-700">Your current team role does not include access to team management.</section>;
  const invite = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    try {
      await management.createInvitation.mutateAsync({ email: email.trim(), role, queueIds, serviceIds, message: message.trim() || undefined });
      setEmail(""); setMessage(""); setQueueIds([]); setServiceIds([]);
    } catch {
      // The mutation hook displays the server's actionable error message.
    }
  };
  const goTab = (tab: "members" | "invitations" | "activity") => { setActiveTab(tab); if (tab === "activity") void management.auditQuery.refetch(); };
  return <div className="space-y-6">
    <PageHeader title="Team" description={`Manage access and assignments for ${context.business.name}.`} />
    {(canInvite || canAssign) && <BusinessResourceStatus resources={resources} />}
    <div className="flex flex-wrap gap-2 border-b border-gray-200" role="tablist" aria-label="Team sections">
      {(["members", "invitations", ...(canAudit ? ["activity" as const] : [])] as const).map((tab) => <button key={tab} role="tab" aria-selected={activeTab === tab} onClick={() => goTab(tab)} className={`min-h-11 border-b-2 px-4 text-sm font-medium capitalize ${activeTab === tab ? "border-primary-600 text-primary-700" : "border-transparent text-gray-500"}`}>{tab}</button>)}
    </div>
    {activeTab === "members" && <div className="space-y-4">
      {canInvite && <form onSubmit={invite} className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2"><UserPlus size={19} className="text-primary-700" /><h2 className="font-semibold text-gray-900">Invite a team member</h2></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium text-gray-700">Email address<input className="mt-1 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-gray-900" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="teammate@example.com" /></label><label className="text-sm font-medium text-gray-700">Role<select className="mt-1 min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-gray-900" value={role} onChange={(event) => setRole(event.target.value as Exclude<TeamRole, "OWNER">)}><option value="STAFF">Staff</option><option value="VIEWER">Viewer</option>{context.role === "OWNER" && <option value="MANAGER">Manager</option>}</select></label></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><fieldset className="rounded-xl border border-gray-200 p-3"><legend className="px-1 text-xs font-semibold text-gray-500">Queue assignments</legend>{resources.queues.map((item) => <label className="flex min-h-9 items-center gap-2 text-sm text-gray-700" key={item.id}><input type="checkbox" checked={queueIds.includes(item.id)} onChange={(event) => setQueueIds((old) => event.target.checked ? [...old, item.id] : old.filter((id) => id !== item.id))} />{item.name}</label>)}{resources.queues.length === 0 && <p className="text-xs text-gray-500">No queues available.</p>}</fieldset><fieldset className="rounded-xl border border-gray-200 p-3"><legend className="px-1 text-xs font-semibold text-gray-500">Service assignments</legend>{resources.services.map((item) => <label className="flex min-h-9 items-center gap-2 text-sm text-gray-700" key={item.id}><input type="checkbox" checked={serviceIds.includes(item.id)} onChange={(event) => setServiceIds((old) => event.target.checked ? [...old, item.id] : old.filter((id) => id !== item.id))} />{item.name}</label>)}{resources.services.length === 0 && <p className="text-xs text-gray-500">No services available.</p>}</fieldset></div>
        <label className="mt-4 block text-sm font-medium text-gray-700">Optional message<textarea className="mt-1 min-h-20 w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900" maxLength={500} value={message} onChange={(event) => setMessage(event.target.value)} /></label>
        <Button className="mt-4" type="submit" isLoading={management.createInvitation.isPending}><UserPlus size={16} /> Send invitation</Button>
      </form>}
      <div className="relative"><Search size={17} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input aria-label="Search team members" className="min-h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-3 text-gray-900" placeholder="Search by name or email" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
      {management.membersQuery.isPending ? <p role="status" className="py-8 text-center text-sm text-gray-500">Loading members…</p> : management.membersQuery.isError ? <section role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Could not load team members. <button className="ml-2 underline" onClick={() => void management.membersQuery.refetch()}>Try again</button></section> : management.membersQuery.data?.members.length ? management.membersQuery.data.members.map((member) => <TeamMemberCard key={member.id} member={member} canManageRoles={canRoles} canManageAssignments={canAssign} canSuspend={canSuspend} resources={resources} onRole={(nextRole) => management.updateRole.mutate({ id: member.id, role: nextRole })} onStatus={(status) => management.updateStatus.mutate({ id: member.id, status })} onAssignments={(nextQueues, nextServices) => management.updateAssignments.mutate({ id: member.id, queueIds: nextQueues, serviceIds: nextServices })} onRemove={() => { if (window.confirm(`Remove ${member.user?.email ?? "this member"} from the business?`)) management.removeMember.mutate(member.id); }} />) : <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center"><UsersRound size={28} className="mx-auto text-gray-400" /><p className="mt-3 font-medium text-gray-800">No team members found</p><p className="mt-1 text-sm text-gray-500">Invited colleagues will appear here after accepting.</p></div>}
    </div>}
    {activeTab === "invitations" && <section className="space-y-3">{management.invitationsQuery.isPending ? <p role="status" className="py-6 text-sm text-gray-500">Loading invitations…</p> : management.invitationsQuery.isError ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Could not load invitations. <Button className="ml-2" variant="outline" size="sm" onClick={() => void management.invitationsQuery.refetch()}>Try again</Button></div> : management.invitationsQuery.data?.length ? management.invitationsQuery.data.map((invitation) => <article key={invitation.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4"><div><p className="font-medium text-gray-900">{invitation.email}</p><p className="mt-1 text-sm text-gray-500">{roleLabel[invitation.role]} · {invitation.status.toLowerCase()} · expires {new Date(invitation.expiresAt).toLocaleDateString()}</p></div>{invitation.status === "PENDING" && canInvite && <div className="flex gap-2"><Button variant="outline" size="sm" isLoading={management.resendInvitation.isPending} onClick={() => management.resendInvitation.mutate(invitation.id)}><RefreshCw size={15} /> Resend</Button><Button variant="ghost" size="sm" isLoading={management.cancelInvitation.isPending} onClick={() => management.cancelInvitation.mutate(invitation.id)}>Cancel</Button></div>}</article>) : <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center"><Clock3 size={26} className="mx-auto text-gray-400" /><p className="mt-3 font-medium text-gray-800">No invitations yet</p><p className="mt-1 text-sm text-gray-500">New team invitations will appear here.</p></div>}</section>}
    {activeTab === "activity" && <section className="space-y-3">{management.auditQuery.isPending ? <p role="status" className="py-6 text-sm text-gray-500">Loading business activity…</p> : management.auditQuery.isError ? <div role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Activity history is unavailable. <Button className="ml-2" variant="outline" size="sm" onClick={() => void management.auditQuery.refetch()}>Try again</Button></div> : management.auditQuery.data?.items.length ? management.auditQuery.data.items.map((item) => <article key={item.id} className="rounded-xl border border-gray-200 bg-white p-4"><div className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 text-primary-700" /><div><p className="text-sm font-medium text-gray-900">{item.action.replaceAll(".", " ")}</p><p className="mt-1 text-xs text-gray-500">{item.actor?.email ?? "Former team member"} · {new Date(item.occurredAt).toLocaleString()}</p></div></div></article>) : <p className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">No activity has been recorded yet.</p>}</section>}
  </div>;
}
