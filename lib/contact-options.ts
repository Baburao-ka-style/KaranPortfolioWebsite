// What the contact form needs in the browser. Kept apart from the zod schema so the
// validation library stays on the server.

export type ContactField = "name" | "email" | "business" | "service" | "budget" | "timeline" | "message" | "source" | "fax";

export const serviceOptions = [
  ["new-website", "New website"],
  ["redesign", "Redesign"],
  ["speed", "Speed fix"],
  ["api-integration", "API integration"],
  ["support", "Ongoing support"],
  ["not-sure", "Not sure yet"],
] as const;

export const budgetOptions = [
  ["under-1k", "Under $1,000"],
  ["1k-3k", "$1,000 to $3,000"],
  ["3k-6k", "$3,000 to $6,000"],
  ["6k-plus", "$6,000+"],
  ["not-sure", "Not sure yet"],
] as const;

export const timelineOptions = [
  ["asap", "As soon as possible"],
  ["1-month", "Within 1 month"],
  ["1-3-months", "1 to 3 months"],
  ["flexible", "Flexible"],
] as const;

export type ContactState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<ContactField, string>>; values: Record<string, string> }
  | { status: "sent"; name: string }
  | { status: "error"; values: Record<string, string> };
