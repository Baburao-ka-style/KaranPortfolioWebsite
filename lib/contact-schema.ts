import { z } from "zod";
import { budgetOptions, serviceOptions, timelineOptions } from "./contact-options";

const values = <T extends readonly (readonly [string, string])[]>(options: T) =>
  options.map(([v]) => v) as unknown as [T[number][0], ...T[number][0][]];

// Section 7.2 of portfolio-karan-bhandari.md
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email"),
  business: z.string().trim().max(200).optional(),
  service: z.enum(values(serviceOptions), { error: "Please choose one" }),
  budget: z.enum(values(budgetOptions), { error: "Please choose one" }),
  timeline: z.enum(values(timelineOptions), { error: "Please choose one" }),
  message: z.string().trim().min(20, "A couple of sentences helps me reply properly").max(3000),
  source: z.string().trim().max(200).optional(),
  fax: z.string().max(0), // honeypot: real visitors never see this field
});

export type ContactInput = z.infer<typeof contactSchema>;
