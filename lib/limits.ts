/** Per-user limits that keep the app inside the free tiers it runs on. */
export const SESSIONS_PER_DAY = 3;
export const TURNS_PER_SESSION = 12;
export const MAX_NOTES_LENGTH = 1000;
export const MAX_MESSAGE_LENGTH = 800;

export function sessionsInLastDay(createdOn: (string | null)[], now = Date.now()) {
  return createdOn.filter((value) => {
    const at = value ? Date.parse(value) : NaN;
    return !Number.isNaN(at) && now - at < 24 * 60 * 60 * 1000;
  }).length;
}
