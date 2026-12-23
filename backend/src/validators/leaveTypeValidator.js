import { z } from "zod";

export const createLeaveTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Leave type name must contain at least 2 characters.")
    .max(100, "Leave type name cannot exceed 100 characters."),

  code: z
    .string()
    .trim()
    .min(2, "Leave type code must contain at least 2 characters.")
    .max(20, "Leave type code cannot exceed 20 characters.")
    .regex(
      /^[A-Za-z0-9_-]+$/,
      "Leave type code can only contain letters, numbers, hyphens, and underscores.",
    )
    .transform((value) => value.toUpperCase()),

  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters.")
    .nullable()
    .optional(),

  defaultDays: z
    .number()
    .min(0, "Default days cannot be negative.")
    .max(999.99, "Default days cannot exceed 999.99."),

  requiresAttachment: z.boolean().optional(),
});

export const updateLeaveTypeSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),

    code: z
      .string()
      .trim()
      .min(2)
      .max(20)
      .regex(/^[A-Za-z0-9_-]+$/)
      .transform((value) => value.toUpperCase())
      .optional(),

    description: z.string().trim().max(500).nullable().optional(),

    defaultDays: z.number().min(0).max(999.99).optional(),

    requiresAttachment: z.boolean().optional(),

    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided.",
  );
