import { z } from "zod";

import { ACCOUNT_SESSION_MESSAGES } from "./account-session.constants";

export const accountSessionParamsSchema = z
  .object({
    sessionId: z
      .string()
      .regex(/^[a-fA-F0-9]{24}$/, ACCOUNT_SESSION_MESSAGES.INVALID_SESSION_ID),
  })
  .strict();
