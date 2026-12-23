import { z } from "zod";

const leaveDaysSchema = z
  .number()
  .min(0, "Leave days cannot be negative.")
  .max(999.99, "Leave days cannot exceed 999.99.")
  .refine(
    (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-8,
    "Leave days can have at most two decimal places.",
  );

export const allocateLeaveBalanceSchema = z.object({
  userId: z.string().trim().min(1, "Employee ID is required."),

  leaveTypeId: z.string().trim().min(1, "Leave type ID is required."),

  year: z
    .number()
    .int("Year must be a whole number.")
    .min(2000, "Year must be 2000 or later.")
    .max(2100, "Year cannot exceed 2100."),

  entitledDays: leaveDaysSchema,

  carriedOverDays: leaveDaysSchema.optional(),
});
