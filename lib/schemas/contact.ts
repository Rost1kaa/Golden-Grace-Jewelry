import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "contactNameTooShort").max(100, "contactNameTooLong"),
  email: z.string().trim().email("contactInvalidEmail"),
  subject: z.string().trim().min(3, "contactSubjectTooShort").max(120, "contactSubjectTooLong"),
  message: z.string().trim().min(10, "contactMessageTooShort").max(2000, "contactMessageTooLong"),
});

export type ContactInput = z.infer<typeof contactSchema>;
