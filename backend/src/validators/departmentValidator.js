import { z } from "zod";

export const createDepartmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Department name must contain at least 2 characters.")
    .max(100, "Department name cannot exceed 100 characters."),

  code: z
    .string()
    .trim()
    .min(2, "Department code must contain at least 2 characters.")
    .max(20, "Department code cannot exceed 20 characters.")
    .regex(
      /^[A-Za-z0-9_-]+$/,
      "Department code can only contain letters, numbers, hyphens, and underscores.",
    )
    .transform((value) => value.toUpperCase()),
});

export const updateDepartmentSchema = z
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

    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided.",
  );

export const assignDepartmentManagerSchema = z.object({
  managerId: z.string().cuid("Invalid employee ID."),
});
