# MedicineTracker-Backend

Express + TypeScript API for the MedicineTracker app. Medicine search reads from MongoDB, and interaction checks query a Neo4j graph.

## Requirements

- Node.js 22.13 or later
- MongoDB and Neo4j running locally, loaded with the scripts in `../datasets` (see the root README)

## Setup

```sh
npm install
cp .env.example .env   # then edit if needed
```

| Variable             | Default                      |
| -------------------- | ---------------------------- |
| `PORT`               | `3000`                       |
| `MONGODB_URI`        | `mongodb://localhost:27017/` |
| `MONGODB_DB`         | `medicine`                   |
| `MONGODB_COLLECTION` | `medicine`                   |
| `NEO4J_URI`          | `bolt://localhost:7687`      |
| `NEO4J_USER`         | `neo4j`                      |
| `NEO4J_PASSWORD`     | `12345678`                   |

## Run

```sh
npm run dev         # restarts on file changes
npm start
npm run typecheck
```

The server listens on every network interface, so phones on the same Wi-Fi can reach it at your computer's IP. The app finds that address on its own. If a phone can't connect, allow port 3000 through your firewall.

## Endpoints

| Method | Path                     | Body                                   | Returns                                                                                   |
| ------ | ------------------------ | -------------------------------------- | ----------------------------------------------------------------------------------------- |
| GET    | `/medicines/search?q=..` |                                        | Up to 20 medicines whose name or synonyms contain `q` (case-insensitive)                  |
| POST   | `/interactions/check`    | `{ "drug": "...", "drugs": ["..."] }`  | Interactions between `drug` and `drugs`, plus foods and supplements that interact with `drug` |
| POST   | `/interactions/list`     | `{ "drugs": ["..."] }`                 | Each interacting pair within `drugs` once, plus foods and supplements                    |

Both interaction routes return a list of interactions with `drug`, `interactsWith`, `severity`, `mechanism`, `clinicalEffect`, `saferAlternative`, `clinicalManagement`, and `reference`. `listed` is true when the other drug is in `drugs`. Otherwise `foodOrSupplement` says which it is. Matches also go through drug classes (`IS_A`), so an interaction stored for "ACE Inhibitors" applies to Lisinopril. When that happens, `drugVia` or `interactsWithVia` names the class.

In `/interactions/list`, the two drugs in a pair are in alphabetical order, so neither side is the newer one.

## Layout

```
src/
  index.ts                Express app, middleware, route registration
  config.ts               Settings from env / .env
  db.ts                   MongoDB client + Medicine type
  neo4j.ts                Neo4j driver and interaction queries
  routes/medicines.ts     /medicines routes
  routes/interactions.ts  /interactions routes
```
