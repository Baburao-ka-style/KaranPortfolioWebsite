import { profile } from "@/content/profile";

// Formats a clock time in a given zone, e.g. "14:20".
export function clock(date: Date, timeZone?: string) {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(date);
}

// The visitor's city from their time zone id, e.g. "Europe/London" -> "London".
export function cityFromZone(timeZone: string) {
  const city = timeZone.split("/").pop() ?? timeZone;
  return city.replace(/_/g, " ");
}

// Minutes the zone is ahead of UTC at the given instant.
function offsetMinutes(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((asUtc - date.getTime()) / 60000);
}

// Hours of Karan's working day (IST) that fall between 09:00 and 18:00 for the visitor.
// Returns null until working hours are confirmed in content/profile.ts.
export function overlapHours(date: Date, visitorZone: string) {
  const hours = profile.workingHoursIST;
  if (!hours) return null;
  const shift = (offsetMinutes(date, visitorZone) - offsetMinutes(date, profile.timeZone)) / 60;
  const start = hours.start + shift;
  const end = hours.end + shift;
  let total = 0;
  // check yesterday, today and tomorrow so windows that wrap midnight still count
  for (const day of [-24, 0, 24]) {
    total += Math.max(0, Math.min(end + day, 18) - Math.max(start + day, 9));
  }
  return Math.round(total * 2) / 2;
}
