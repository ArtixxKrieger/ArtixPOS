import { z } from "zod";

export const settingsSchema = z.object({
  storeName: z.string().min(1, "Store name is required"),
  taxRate: z
    .string()
    .refine((v) => !isNaN(Number(v)) && Number(v) >= 0, { message: "Must be 0 or greater" }),
  address: z.string().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  emailContact: z.union([z.string().email("Enter a valid email"), z.literal(""), z.undefined()]),
  currency: z.string().optional().or(z.literal("")),
});

export type SettingsFormData = z.infer<typeof settingsSchema>;
