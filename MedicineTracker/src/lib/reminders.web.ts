// Web version of reminders.ts. Reminders only fire while the tab is open.
import type * as Native from "./reminders";
import type { Medicine } from "@/lib/saved-medicines";

type WebReminder = {
  name: string;
  weekday?: number; // 1 = Sunday ... 7 = Saturday
  hour: number;
  minute: number;
  lastFired?: number;
};

const STORAGE_KEY = "webReminders";
const CHECK_INTERVAL_MS = 30_000;
// Background tabs run timers late. Anything older is skipped.
const LATE_WINDOW_MS = 5 * 60_000;

let reminders: Record<string, WebReminder> = {};
let started = false;

// Static rendering runs this in Node, so no browser APIs at the top level.
function hasNotifications() {
  return typeof window !== "undefined" && "Notification" in window;
}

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
      // Chrome on Android needs a service worker for this.
      console.error(err);
    }
  }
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

export const setupNotifications: typeof Native.setupNotifications =
  async () => {
    if (started || typeof window === "undefined") return;
    started = true;
    load();
    checkDue();
    setInterval(checkDue, CHECK_INTERVAL_MS);
    // Catch up when a throttled tab comes back.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkDue();
    });
  };

// Browsers only prompt in response to a click.
export const requestPermission: typeof Native.requestPermission = async () => {
  if (!hasNotifications()) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  return (await Notification.requestPermission()) === "granted";
};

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

// TEMPORARY: remove after testing.
export const sendTestNotification: typeof Native.sendTestNotification = async (
  seconds = 10
) => {
  setTimeout(
    () => show("Test reminder", "Notifications are working"),
    seconds * 1000
  );
};
