import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email address is required")
  .max(254, "Email address is too long")
  .email("Please enter a valid email address");

const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .refine((value) => new TextEncoder().encode(value).length <= 72, {
    message: "Password must not exceed 72 UTF-8 bytes",
  });

export const loginSchema = z.object({
  email: emailSchema,

  password: z
    .string()
    .min(1, "Password is required")
    .refine((value) => new TextEncoder().encode(value).length <= 72, {
      message: "Password is too long",
    }),
});

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "First name must contain at least 2 characters")
      .max(50, "First name is too long"),

    lastName: z
      .string()
      .trim()
      .min(2, "Last name must contain at least 2 characters")
      .max(50, "Last name is too long"),

    email: emailSchema,

    password: passwordSchema,

    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",

    path: ["confirmPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;

export type RegisterFormValues = z.infer<typeof registerSchema>;
