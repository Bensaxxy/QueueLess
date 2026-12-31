import mongoose from "mongoose";
import { env } from "./env";
import { User } from "../modules/users/user.model";
import { Business } from "../modules/businesses/business.model";
import { Service } from "../modules/services/service.model";
import { Queue } from "../modules/queues/queue.model";
import { Ticket } from "../modules/tickets/ticket.model";
import { Session } from "../modules/sessions/session.model";
import { PasswordReset } from "../modules/password-reset/password-reset.model";
import { EmailVerification } from "../modules/email-verification/email-verification.model";
import { BusinessMembership } from "../modules/team/business-membership.model";
import { TeamInvitation } from "../modules/team/team-invitation.model";
import { TeamAudit } from "../modules/team/team-audit.model";

export const initializeModels = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error("Database must be connected before initializing models");
  }

  if (env.NODE_ENV === "production") {
    console.log("Automatic model initialization skipped in production");

    return;
  }

  const models = [
    User,
    Business,
    Service,
    Queue,
    Ticket,
    Session,
    PasswordReset,
    EmailVerification,
    BusinessMembership,
    TeamInvitation,
    TeamAudit,
  ];

  for (const Model of models) {
    try {
      await Model.createCollection();

      await Model.createIndexes();

      console.log(`${Model.modelName} model initialized`);
    } catch (error) {
      console.error(`Failed to initialize ${Model.modelName} model:`, error);

      throw error;
    }
  }

  console.log("All database models initialized successfully");
};
