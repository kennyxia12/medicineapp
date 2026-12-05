# MedicineTracker

The Expo app for MedicineTracker. It runs on iOS, Android, and web, and talks to the API in `../MedicineTracker-Backend`.

## Requirements

- Node.js 22.13 or later
- The backend running (see its README)
- To run on a phone: the latest Expo Go, on the same Wi-Fi as your computer

## Run

```sh
npm install
npx expo start         # press a (Android), i (iOS), or w (web), or scan the QR code in Expo Go
npx expo start --clear # after upgrading packages
npx tsc --noEmit       # typecheck
```

If the QR code won't connect, try `npx expo start --tunnel`. Tunnel mode can't reach the backend, though, so set `EXPO_PUBLIC_API_URL` when using it.

## Connecting to the backend

`src/lib/api.ts` picks the backend address in this order:

1. `EXPO_PUBLIC_API_URL`, if set in `.env.local` (e.g. a deployed backend)
2. The computer running the Expo dev server, on port 3000
3. `10.0.2.2:3000` on the Android emulator, otherwise `localhost:3000`

The chosen address is logged as `API_URL:` when the app starts.

## Screens

- **Home**: saved medicines with their reminders. Tap one to change its reminders or delete it.
- **Add Medicine**: search, pick a medicine, choose its reminders, and add it. Shows a warning first if it interacts with a saved medicine, food, or supplement.
- **My Conflicts**: every interaction in your saved list.

## Reminders

Reminders can be once a day, twice a day, or once a week. Saving them asks for notification permission, and nothing is saved if permission is refused or scheduling fails.

- **iOS and Android** use `expo-notifications`, so reminders arrive even when the app is closed.
- **Web** uses browser notifications in `src/lib/reminders.web.ts`. They only fire while the tab is open, and fall back to an alert if notifications are blocked.

The **Test Notification** button on the home page is only for testing and should be removed in the final version, along with `sendTestNotification`.

## Storage

Saved medicines are kept on the device with AsyncStorage, as a dictionary keyed by medicine name. Each entry holds its reminder frequency, times, weekday, and scheduled notification ids. Nothing is synced between devices.

## Layout

```
src/
  app/          Screens (Expo Router)
  components/   Cards, the saved list, and reminder settings
  lib/          Storage, reminders, API address, and shared helpers
```
