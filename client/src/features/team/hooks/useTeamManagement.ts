import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiError } from "../../../lib/api-error";
import * as service from "../services/team.service";
import type { TeamRole } from "../types/team.types";

export const TEAM_QUERY_KEYS = {
  all: ["team"] as const,
  context: ["team", "context"] as const,
  members: ["team", "members"] as const,
  invitations: ["team", "invitations"] as const,
  activity: ["team", "activity"] as const,
};

export const useBusinessWorkspaces = () => useQuery({
  queryKey: [...TEAM_QUERY_KEYS.all, "workspaces"],
  queryFn: service.getBusinessWorkspaces,
  staleTime: 30_000,
  retry: false,
});

export const useTeamContext = () => useQuery({
  queryKey: TEAM_QUERY_KEYS.context,
  queryFn: service.getTeamContext,
  staleTime: 30_000,
  retry: false,
});

interface UseTeamManagementOptions {
  enabled?: boolean;
  invitationsEnabled?: boolean;
}

export const useTeamManagement = (search: string, options: UseTeamManagementOptions = {}) => {
  const queryClient = useQueryClient();
  const enabled = options.enabled !== false;
  const membersQuery = useQuery({
    queryKey: [...TEAM_QUERY_KEYS.members, search],
    queryFn: () => service.getTeamMembers(search),
    enabled,
    staleTime: 20_000,
    retry: false,
  });
  const invitationsQuery = useQuery({
    queryKey: TEAM_QUERY_KEYS.invitations,
    queryFn: service.getTeamInvitations,
    enabled: enabled && options.invitationsEnabled === true,
    staleTime: 20_000,
    retry: false,
  });
  const auditQuery = useQuery({
    queryKey: TEAM_QUERY_KEYS.activity,
    queryFn: service.getTeamAudit,
    enabled: false,
    retry: false,
  });

  const refresh = async (): Promise<void> => {
    const updates = [
      queryClient.invalidateQueries({ queryKey: TEAM_QUERY_KEYS.members }),
      queryClient.invalidateQueries({ queryKey: TEAM_QUERY_KEYS.invitations }),
      queryClient.invalidateQueries({ queryKey: TEAM_QUERY_KEYS.activity }),
    ];
    await Promise.allSettled(updates);
  };
  const showError = (error: unknown) => toast.error(getApiError(error).message);

  const createInvitation = useMutation({
    mutationFn: service.createTeamInvitation,
    onSuccess: async (result) => {
      await refresh();
      toast[result.emailSent ? "success" : "warning"](result.emailSent ? "Invitation sent." : "Invitation saved, but email delivery failed. Resend it from Invitations.");
    },
    onError: showError,
  });
  const updateRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Exclude<TeamRole, "OWNER"> }) => service.updateTeamMemberRole(id, role),
    onSuccess: async () => { await refresh(); toast.success("Role updated."); },
    onError: showError,
  });
  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "ACTIVE" | "SUSPENDED" }) => service.updateTeamMemberStatus(id, status),
    onSuccess: async () => { await refresh(); toast.success("Membership status updated."); },
    onError: showError,
  });
  const updateAssignments = useMutation({
    mutationFn: ({ id, queueIds, serviceIds }: { id: string; queueIds: string[]; serviceIds: string[] }) => service.updateTeamMemberAssignments(id, queueIds, serviceIds),
    onSuccess: async () => { await refresh(); toast.success("Assignments saved."); },
    onError: showError,
  });
  const removeMember = useMutation({
    mutationFn: service.removeTeamMember,
    onSuccess: async () => { await refresh(); toast.success("Member removed."); },
    onError: showError,
  });
  const cancelInvitation = useMutation({
    mutationFn: service.cancelTeamInvitation,
    onSuccess: async () => { await refresh(); toast.success("Invitation cancelled."); },
    onError: showError,
  });
  const resendInvitation = useMutation({
    mutationFn: service.resendTeamInvitation,
    onSuccess: async (result) => {
      await refresh();
      toast[result.emailSent ? "success" : "warning"](result.emailSent ? "Invitation resent." : "Invitation link rotated, but the email could not be sent. Try again.");
    },
    onError: showError,
  });

  return { membersQuery, invitationsQuery, auditQuery, createInvitation, updateRole, updateStatus, updateAssignments, removeMember, cancelInvitation, resendInvitation };
};
