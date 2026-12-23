import { z } from "zod";

export const updateEmployeeRoleSchema = z.object({
  role: z.enum(["ADMIN", "MANAGER", "EMPLOYEE"], {
    errorMap: () => ({
      message: "Invalid employee role.",
    }),
  }),
});

export const updateEmployeeStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"], {
    errorMap: () => ({
      message: "Invalid employee status.",
    }),
  }),
});
