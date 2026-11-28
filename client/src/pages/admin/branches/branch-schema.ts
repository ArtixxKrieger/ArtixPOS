import { z } from "zod";
import { BUSINESS_SUBTYPES } from "./constants";

export const branchSchema = z
  .object({
    name: z.string().min(1, "Branch name is required"),
    address: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    website: z.string().optional(),
    description: z.string().optional(),
    color: z.string().optional(),
    timezone: z.string().optional(),
    taxRate: z.string().optional(),
    openingHours: z
      .record(z.string(), z.object({ open: z.string(), close: z.string(), closed: z.boolean() }))
      .optional(),
    isActive: z.boolean().default(true),
    businessType: z.string().min(1, "Business type is required"),
    businessSubType: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    const subtypes = BUSINESS_SUBTYPES[val.businessType] ?? [];
    if (subtypes.length > 0 && !val.businessSubType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["businessSubType"],
        message: "Please pick what kind of business this is",
      });
    }
  });

export const branchEditSchema = z.object({
  name: z.string().min(1),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  website: z.string().optional(),
  description: z.string().optional(),
  color: z.string().optional(),
  timezone: z.string().optional(),
  taxRate: z.string().optional(),
  openingHours: z
    .record(z.string(), z.object({ open: z.string(), close: z.string(), closed: z.boolean() }))
    .optional(),
  isActive: z.boolean().default(true),
  businessType: z.string().optional(),
  businessSubType: z.string().optional(),
});

export type BranchForm = z.infer<typeof branchSchema>;
