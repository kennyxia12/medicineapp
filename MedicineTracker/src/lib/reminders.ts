import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import type { Medicine } from "@/lib/saved-medicines";

export const remindersSupported: boolean = true;

const CHANNEL_ID = "reminders";
// Unset if the channel couldn't be created, so the default channel is used.
let channelId: string | undefined;

export async function setupNotifications() {
  // Otherwise notifications are hidden while the app is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  // Android 13+ won't prompt for permission until a channel exists.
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

export async function requestPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (isAllowed(current)) return true;
  if (!current.canAskAgain) return false;
  return isAllowed(await Notifications.requestPermissionsAsync());
}

function isAllowed(status: Notifications.NotificationPermissionsStatus) {
  // iOS reports provisional permission separately.
  return (
    status.granted ||
    status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function scheduleReminders(
  name: string,
  medicine: Medicine
): Promise<string[]> {
  const { frequency, times, weekday } = medicine;
  if (frequency === null) return [];
  if (frequency === "every_other_day") {
    // OS repeating triggers can't do every 2 days.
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

  // One at a time so a failure can cancel the ones already scheduled.
  const ids: string[] = [];
  try {
    for (const time of times) {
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
      ids.push(await Notifications.scheduleNotificationAsync({ content, trigger }));
    }
  } catch (err) {
    await cancelReminders(ids).catch(console.error);
    throw err;
  }
  return ids;
}

export async function cancelReminders(ids: string[]) {
  await Promise.all(
    ids.map((id) => Notifications.cancelScheduledNotificationAsync(id))
  );
}

// TEMPORARY: remove after testing.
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
