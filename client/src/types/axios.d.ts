import "axios";

import type { SessionIdentity } from "../lib/session/session.types";

declare module "axios" {
  interface AxiosRequestConfig {
    skipSessionGuard?: boolean;

    sessionIdentity?: SessionIdentity;

    sessionSignal?: AbortSignal;
  }
}

export {};
