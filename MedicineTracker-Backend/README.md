# MedicineTracker-Backend

Express + TypeScript backend for the MedicineTracker React Native (Expo) app.
Reads from MongoDB (`medicine` database, `medicine` collection).

## Setup

```sh
npm install
cp .env.example .env   # then edit if needed
```

## Run

```sh
npm run dev     # restarts on file changes
npm start
```

From the app, use your computer's LAN IP (e.g. `http://192.168.x.x:3000`) on a
physical device, or `http://10.0.2.2:3000` from the Android emulator.

## Endpoints

| Method | Path                     | Description                                                    |
| ------ | ------------------------ | -------------------------------------------------------------- |
| GET    | `/medicines/search?q=..` | Medicines whose name contains `q` (case-insensitive), max 20. |
| POST   | `/interactions/check`    | Neo4j `INTERACTS_WITH` edges between `drug` and each of `drugs`. |
| POST   | `/interactions/list`     | Every interacting pair within `drugs` (once each), plus food/supplement warnings. |

## Layout

```
src/
  index.ts             Express app, middleware, route registration
  config.ts            Settings from env / .env
  db.ts                MongoDB client + Medicine type
  routes/medicines.ts  /medicines routes
```
