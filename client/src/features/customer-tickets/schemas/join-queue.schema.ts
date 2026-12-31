import { z } from "zod";

export const joinQueueFormSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(100, "Your name is too long."),

  customerEmail: z
    .string()
    .trim()
    .max(254)
    .refine(
      (value) => value === "" || z.string().email().safeParse(value).success,

      "Please enter a valid email address.",
    ),

  customerPhone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (value) => {
        if (!value) {
          return true;
        }

        const digits = value.replace(/\D/g, "");

        return (
          /^\+?[0-9][0-9 ()-]{5,29}$/.test(value) &&
          digits.length >= 7 &&
          digits.length <= 15
        );
      },

      "Please enter a valid phone number.",
    ),

  emailNotifications: z.boolean(),
});

export type JoinQueueFormValues = z.infer<typeof joinQueueFormSchema>;
