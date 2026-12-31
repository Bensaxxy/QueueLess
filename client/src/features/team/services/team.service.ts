import api from "../../../services/api";
import type { ApiResponse } from "../../../types/api.types";
import type { BusinessWorkspaceOption, TeamAuditResponse, TeamContext, TeamInvitation, TeamMember, TeamMembersResponse, TeamRole } from "../types/team.types";

export const getTeamContext = async (): Promise<TeamContext> => (await api.get<ApiResponse<TeamContext>>("/team/context")).data.data;
export const getBusinessWorkspaces = async (): Promise<BusinessWorkspaceOption[]> => (await api.get<ApiResponse<BusinessWorkspaceOption[]>>("/team/workspaces")).data.data;
export const getTeamMembers = async (search = ""): Promise<TeamMembersResponse> => (await api.get<ApiResponse<TeamMembersResponse>>("/team/members", { params: search ? { search } : undefined })).data.data;
export const getTeamInvitations = async (): Promise<TeamInvitation[]> => (await api.get<ApiResponse<TeamInvitation[]>>("/team/invitations")).data.data;
export const createTeamInvitation = async (payload: { email: string; role: Exclude<TeamRole, "OWNER">; queueIds: string[]; serviceIds: string[]; message?: string }) => (await api.post<ApiResponse<{ id: string; email: string; role: string; expiresAt: string; emailSent: boolean }>>("/team/invitations", payload)).data.data;
export const updateTeamMemberRole = async (id: string, role: Exclude<TeamRole, "OWNER">): Promise<TeamMember> => (await api.patch<ApiResponse<TeamMember>>(`/team/members/${encodeURIComponent(id)}/role`, { role })).data.data;
export const updateTeamMemberStatus = async (id: string, status: "ACTIVE" | "SUSPENDED"): Promise<TeamMember> => (await api.patch<ApiResponse<TeamMember>>(`/team/members/${encodeURIComponent(id)}/status`, { status })).data.data;
export const updateTeamMemberAssignments = async (id: string, queueIds: string[], serviceIds: string[]): Promise<TeamMember> => (await api.patch<ApiResponse<TeamMember>>(`/team/members/${encodeURIComponent(id)}/assignments`, { queueIds, serviceIds })).data.data;
export const removeTeamMember = async (id: string) => api.delete(`/team/members/${encodeURIComponent(id)}`);
export const cancelTeamInvitation = async (id: string) => api.delete(`/team/invitations/${encodeURIComponent(id)}`);
export const resendTeamInvitation = async (id: string): Promise<{ resent: boolean; emailSent: boolean; linkRotated: boolean; expiresAt: string }> => (await api.post<ApiResponse<{ resent: boolean; emailSent: boolean; linkRotated: boolean; expiresAt: string }>>(`/team/invitations/${encodeURIComponent(id)}/resend`)).data.data;
export const getTeamAudit = async (): Promise<TeamAuditResponse> => (await api.get<ApiResponse<TeamAuditResponse>>("/team/activity")).data.data;
export const previewTeamInvitation = async (token: string) => (await api.get<ApiResponse<{ email: string; role: Exclude<TeamRole, "OWNER">; businessName: string; expiresAt: string }>>("/team/invitations/preview", { params: { token } })).data.data;
export const acceptTeamInvitation = async (token: string) => api.post("/team/invitations/accept", { token });
export const declineTeamInvitation = async (token: string) => api.post("/team/invitations/decline", { token });
