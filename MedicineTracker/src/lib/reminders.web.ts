// Web version of reminders.ts. expo-notifications doesn't support web, so this
// uses the browser Notification API plus a timer. Reminders only fire while the
// tab is open (background tabs are fine, though timers there may run late).
import type * as Native from "./reminders";
import type { Medicine } from "@/lib/saved-medicines";

// One repeating reminder, the web equivalent of a scheduled OS notification.
type WebReminder = {
  name: string;
  weekday?: number; // weekly only: 1 = Sunday ... 7 = Saturday
  hour: number;
  minute: number;
  lastFired?: number; // timestamp of the occurrence last shown
};

const STORAGE_KEY = "webReminders";
const CHECK_INTERVAL_MS = 30_000;
// Background tabs can delay timers by about a minute; anything older is skipped
// so opening the page at noon doesn't fire the 9am reminder.
const LATE_WINDOW_MS = 5 * 60_000;

let reminders: Record<string, WebReminder> = {};
let started = false;

// Static rendering runs this module in Node, so only touch browser APIs inside functions.
function hasNotifications() {
  return typeof window !== "undefined" && "Notification" in window;
}

// Kept in localStorage so reminders survive a reload, like OS-scheduled ones.
function load() {
  try {
    reminders = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    reminders = {};
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
  } catch (err) {
    console.error(err);
  }
}

function newId() {
  return `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function show(title: string, body: string) {
  if (hasNotifications() && Notification.permission === "granted") {
    try {
      new Notification(title, { body });
      return;
    } catch (err) {
      // Some browsers (e.g. Chrome on Android) only allow notifications from a service worker.
      console.error(err);
    }
  }
  // No permission or no support: fall back to an in-page alert.
  window.alert(`${title}\n\n${body}`);
}

function checkDue() {
  const now = new Date();
  let changed = false;
  for (const r of Object.values(reminders)) {
    if (r.weekday !== undefined && now.getDay() + 1 !== r.weekday) continue;
    const due = new Date(now);
    due.setHours(r.hour, r.minute, 0, 0);
    const lateBy = now.getTime() - due.getTime();
    if (lateBy >= 0 && lateBy < LATE_WINDOW_MS && r.lastFired !== due.getTime()) {
      r.lastFired = due.getTime();
      changed = true;
      show("Medicine reminder", `Time to take ${r.name}`);
    }
  }
  if (changed) persist();
}

export const remindersSupported: typeof Native.remindersSupported = true;

// Call once at app start.
export const setupNotifications: typeof Native.setupNotifications =
  async () => {
    if (started || typeof window === "undefined") return;
    started = true;
    load();
    checkDue();
    setInterval(checkDue, CHECK_INTERVAL_MS);
    // Catch up straight away when a throttled background tab comes back.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkDue();
    });
  };

// Returns whether notifications are allowed, asking the user if they haven't
// decided yet. Browsers only show the prompt in response to a click.
export const requestPermission: typeof Native.requestPermission = async () => {
  if (!hasNotifications()) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  return (await Notification.requestPermission()) === "granted";
};

// Registers one repeating reminder per dose time and returns their ids.
export const scheduleReminders: typeof Native.scheduleReminders = async (
  name: string,
  medicine: Medicine
) => {
  const { frequency, times, weekday } = medicine;
  if (frequency === null) return [];
  if (frequency === "every_other_day") {
    console.warn("Every-other-day reminders aren't supported yet");
    return [];
  }
  if (frequency === "once_weekly" && weekday === undefined) {
    throw new Error("Weekly reminders need a weekday");
  }

  const ids = times.map((time) => {
    const [hour, minute] = time.split(":").map(Number);
    const id = newId();
    reminders[id] = {
      name,
      hour,
      minute,
      weekday: frequency === "once_weekly" ? weekday : undefined,
    };
    return id;
  });
  persist();
  return ids;
};

export const cancelReminders: typeof Native.cancelReminders = async (ids) => {
  for (const id of ids) delete reminders[id];
  persist();
};

// TEMPORARY (reminders step 3): fires a notification after `seconds`.
export const sendTestNotification: typeof Native.sendTestNotification = async (
  seconds = 10
) => {
  setTimeout(
    () => show("Test reminder", "Notifications are working"),
    seconds * 1000
  );
};
