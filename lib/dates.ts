import type { Chore } from "./types";

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isChoreDue(chore: Chore, date = new Date()): boolean {
  if (!chore.is_active) return false;
  if (chore.frequency === "daily") return true;
  if (chore.frequency === "weekly") return chore.weekday === date.getDay();

  const finalDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const scheduledDay = Math.min(chore.day_of_month ?? 1, finalDay);
  return date.getDate() === scheduledDay;
}

export function frequencyLabel(chore: Chore): string {
  if (chore.frequency === "daily") return "Every day";
  if (chore.frequency === "weekly") {
    return `Every ${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][chore.weekday ?? 0]}`;
  }
  return `Monthly on day ${chore.day_of_month ?? 1}`;
}
