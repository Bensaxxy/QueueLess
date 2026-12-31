import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useTeamContext } from "../features/team/hooks/useTeamManagement";
import { APP_ROUTES } from "./route.constants";

export default function BusinessPermissionRoute({ permission, children }: { permission: string; children: ReactNode }) {
  const context = useTeamContext();
  if (context.isPending) return <div role="status" className="flex min-h-64 items-center justify-center text-sm text-gray-500">Checking business access…</div>;
  if (!context.data?.permissions.includes(permission)) return <Navigate to={APP_ROUTES.DASHBOARD} replace state={{ accessDenied: true }} />;
  return children;
}
