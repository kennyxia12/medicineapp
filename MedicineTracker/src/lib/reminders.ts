import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import type { Medicine } from "@/lib/saved-medicines";

// Web has its own version in reminders.web.ts that does nothing.
export const remindersSupported: boolean = true;

const CHANNEL_ID = "reminders";
// Set once our channel exists. If creating it fails, notifications fall back to
// the default channel instead of targeting a missing one (Android drops those).
let channelId: string | undefined;

// Call once at app start.
export async function setupNotifications() {
  // Without a handler, notifications are hidden while the app is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  // Android 13+ won't show the permission prompt until a channel exists.
  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Medicine reminders",
        importance: Notifications.AndroidImportance.HIGH,
      });
      channelId = CHANNEL_ID;
    } catch (err) {
      console.warn("Couldn't create reminders channel; using the default", err);
    }
  }
}

// Returns whether notifications are allowed, asking the user if they haven't decided yet.
export async function requestPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (isAllowed(current)) return true;
  if (!current.canAskAgain) return false;
  return isAllowed(await Notifications.requestPermissionsAsync());
}

function isAllowed(status: Notifications.NotificationPermissionsStatus) {
  // iOS reports provisional (quiet) permission separately from `granted`.
  return (
    status.granted ||
    status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

// Schedules one repeating notification per dose time and returns their ids.
export async function scheduleReminders(
  name: string,
  medicine: Medicine
): Promise<string[]> {
  const { frequency, times, weekday } = medicine;
  if (frequency === null) return [];
  if (frequency === "every_other_day") {
    // OS repeating triggers can't do every 2 days; not supported yet.
    console.warn("Every-other-day reminders aren't supported yet");
    return [];
  }
  if (frequency === "once_weekly" && weekday === undefined) {
    throw new Error("Weekly reminders need a weekday");
  }

  const content = {
    title: "Medicine reminder",
    body: `Time to take ${name}`,
  };

  return Promise.all(
    times.map((time) => {
      const [hour, minute] = time.split(":").map(Number);
      const trigger: Notifications.NotificationTriggerInput =
        frequency === "once_weekly"
          ? {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              channelId,
              weekday: weekday!,
              hour,
              minute,
            }
          : {
              type: Notifications.SchedulableTriggerInputTypes.DAILY,
              channelId,
              hour,
              minute,
            };
      return Notifications.scheduleNotificationAsync({ content, trigger });
    })
  );
}

export async function cancelReminders(ids: string[]) {
  await Promise.all(
    ids.map((id) => Notifications.cancelScheduledNotificationAsync(id))
  );
}

// TEMPORARY (reminders step 3): fires a notification after `seconds` to check
// notifications work on this device. Remove once real reminders are in.
export async function sendTestNotification(seconds = 10) {
  await Notifications.scheduleNotificationAsync({
    content: { title: "Test reminder", body: "Notifications are working" },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      channelId,
      seconds,
    },
  });
}
