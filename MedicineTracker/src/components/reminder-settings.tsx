import { Host, Picker } from "@expo/ui";
import { StyleSheet, Text, View } from "react-native";

import type { Frequency, Medicine } from "@/lib/saved-medicines";

export type ReminderDraft = Pick<Medicine, "frequency" | "times" | "weekday">;

export function noReminders(): ReminderDraft {
  return { frequency: null, times: [], weekday: undefined };
}

// Every other day isn't supported yet.
type FrequencyOption = Exclude<Frequency, "every_other_day"> | "none";

const FREQUENCIES: { value: FrequencyOption; label: string }[] = [
  { value: "none", label: "No reminders" },
  { value: "once_daily", label: "Once a day" },
  { value: "twice_daily", label: "Twice a day" },
  { value: "once_weekly", label: "Once a week" },
];

const DEFAULT_TIMES: Record<Exclude<FrequencyOption, "none">, string[]> = {
  once_daily: ["09:00"],
  twice_daily: ["09:00", "21:00"],
  once_weekly: ["09:00"],
};

// 1 = Sunday ... 7 = Saturday
const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

// Stored as 24-hour "HH:MM", shown as 12-hour.
function to12Hour(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return {
    hour: hour % 12 || 12,
    minute,
    period: hour < 12 ? "AM" : "PM",
  };
}

function formatTime(time: string) {
  const { hour, minute, period } = to12Hour(time);
  return `${hour}:${String(minute).padStart(2, "0")} ${period}`;
}

// e.g. "Twice a day · 9:00 AM, 9:00 PM" or "Once a week · Monday 9:00 AM".
export function describeReminders(medicine: ReminderDraft) {
  const { frequency, times, weekday } = medicine;
  if (frequency === null) return "No reminders";
  const label =
    FREQUENCIES.find((f) => f.value === frequency)?.label ?? "Every other day";
  const day = frequency === "once_weekly" && weekday ? `${WEEKDAYS[weekday - 1]} ` : "";
  return `${label} · ${day}${times.map(formatTime).join(", ")}`;
}

function from12Hour(hour: number, minute: number, period: string) {
  const hour24 = (hour % 12) + (period === "PM" ? 12 : 0);
  return `${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

type Props = {
  value: ReminderDraft;
  onChange: (value: ReminderDraft) => void;
};

export default function ReminderSettings({ value, onChange }: Props) {
  const { frequency, times, weekday } = value;

  const handleFrequency = (option: FrequencyOption) => {
    if (option === "none") {
      onChange(noReminders());
      return;
    }
    onChange({
      frequency: option,
      times: DEFAULT_TIMES[option],
      weekday: option === "once_weekly" ? new Date().getDay() + 1 : undefined,
    });
  };

  const handleTime = (index: number, time: string) => {
    onChange({ ...value, times: times.map((t, i) => (i === index ? time : t)) });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>How often</Text>
      <Host matchContents={{ vertical: true }} style={styles.host}>
        <Picker
          selectedValue={(frequency ?? "none") as FrequencyOption}
          onValueChange={handleFrequency}
          accessibilityLabel="How often"
        >
          {FREQUENCIES.map((f) => (
            <Picker.Item key={f.value} label={f.label} value={f.value} />
          ))}
        </Picker>
      </Host>

      {frequency === "once_weekly" && weekday !== undefined && (
        <>
          <Text style={styles.label}>Day</Text>
          <Host matchContents={{ vertical: true }} style={styles.host}>
            <Picker
              selectedValue={weekday}
              onValueChange={(day) => onChange({ ...value, weekday: day })}
              accessibilityLabel="Day"
            >
              {WEEKDAYS.map((day, i) => (
                <Picker.Item key={day} label={day} value={i + 1} />
              ))}
            </Picker>
          </Host>
        </>
      )}

      {times.map((time, i) => {
        const { hour, minute, period } = to12Hour(time);
        const label = times.length > 1 ? `Time ${i + 1}` : "Time";
        return (
          <View key={i} style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            {/* Separate Hosts so Android's wide dropdowns fit side by side. */}
            <View style={styles.timeRow}>
              <Host matchContents={{ vertical: true }} style={styles.timeHost}>
                <Picker
                  selectedValue={hour}
                  onValueChange={(h) => handleTime(i, from12Hour(h, minute, period))}
                  accessibilityLabel={`${label} hour`}
                >
                  {HOURS.map((h) => (
                    <Picker.Item key={h} label={String(h)} value={h} />
                  ))}
                </Picker>
              </Host>
              <Host matchContents={{ vertical: true }} style={styles.timeHost}>
                <Picker
                  selectedValue={minute}
                  onValueChange={(m) => handleTime(i, from12Hour(hour, m, period))}
                  accessibilityLabel={`${label} minute`}
                >
                  {MINUTES.map((m) => (
                    <Picker.Item
                      key={m}
                      label={String(m).padStart(2, "0")}
                      value={m}
                    />
                  ))}
                </Picker>
              </Host>
              <Host matchContents={{ vertical: true }} style={styles.timeHost}>
                <Picker
                  selectedValue={period}
                  onValueChange={(p) => handleTime(i, from12Hour(hour, minute, p))}
                  accessibilityLabel={`${label} AM or PM`}
                >
                  <Picker.Item label="AM" value="AM" />
                  <Picker.Item label="PM" value="PM" />
                </Picker>
              </Host>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 6,
  },
  label: {
    fontWeight: "600",
  },
  host: {
    width: "100%",
  },
  timeRow: {
    flexDirection: "row",
    gap: 8,
  },
  timeHost: {
    flex: 1,
  },
});
