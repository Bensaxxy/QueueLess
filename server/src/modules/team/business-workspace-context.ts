import { AsyncLocalStorage } from "node:async_hooks";

const workspaceContext = new AsyncLocalStorage<string>();

export const runInBusinessWorkspace = <T>(businessId: string, callback: () => T): T =>
  workspaceContext.run(businessId, callback);

export const getSelectedBusinessWorkspace = (): string | undefined =>
  workspaceContext.getStore();
