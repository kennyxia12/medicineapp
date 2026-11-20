import { Stack } from "expo-router";
import { useEffect } from "react";

import { setupNotifications } from "@/lib/reminders";

export default function RootLayout() {
  useEffect(() => {
    setupNotifications().catch(console.error);
  }, []);

  return <Stack />;
}
