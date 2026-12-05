# MedicineTracker
 
A cross-platform medication tracker that checks your medicines for dangerous interactions and reminds you when to take them.
 
Search for a medicine by its brand or generic name, save it to your list, and MedicineTracker warns you if it interacts with anything else you take, including common foods and supplements like grapefruit juice, alcohol, and ginkgo biloba. Each warning explains the severity, why it happens, and what to do about it.
 
> Screenshots coming soon.
 
## Features
 
- **Medicine search** across 2,800+ drugs, matching brand names and synonyms (searching "Lantus" finds insulin)
- **Interaction checks** when you add a medicine, flagging conflicts with your saved list before you save
- **Conflicts page** listing every interacting pair in your list, with severity, mechanism, clinical effect, safer alternatives, and management advice
- **Drug-class matching**: an interaction recorded for a class (e.g., ACE inhibitors, beta-blockers, proton pump inhibitors) applies to every drug in it
- **Saved list** showing each medicine and its reminder schedule at a glance
- **Dose reminders** once a day, twice a day, or once a week, set when you add a medicine or by tapping it in your saved list
- Runs on **iOS, Android, and web** from one codebase
## Tech Stack
 
| Layer    | Technologies                                                    |
| -------- | --------------------------------------------------------------- |
| Mobile   | React Native, Expo SDK 58 (Expo Router, expo-notifications, Expo UI), TypeScript |
| Backend  | Node.js, Express, TypeScript                                    |
| Data     | MongoDB (medicine catalog), Neo4j (interaction graph)           |
| Pipeline | Python, Pandas, Neo4j and MongoDB drivers                       |
 
## How It Works
 
```
Expo app  ──REST──▶  Express API ──▶  MongoDB   medicine search (names + synonyms)
                                 └─▶  Neo4j     interaction lookups (Cypher)
```
 
**Why two databases?** Searching a catalog by name is a document lookup, which suits MongoDB. Interactions are relationships, and they can apply through a drug's class, so they are modeled as a graph in Neo4j:
 
```
(:Drug)-[:INTERACTS_WITH {severity, mechanism, ...}]-(:Drug)
(:Drug)-[:IS_A]->(:Drug)        e.g. Lisinopril IS_A ACE Inhibitors
(:Drug)-[:IS_A]->(:Category)    e.g. Grapefruit Juice IS_A Food
```
 
A single Cypher query follows `IS_A` paths in both directions, so an interaction stored once for "ACE Inhibitors" is found for Lisinopril, Ramipril, and the rest of the class.
 
## API
 
| Method | Path                     | Description                                                           |
| ------ | ------------------------ | --------------------------------------------------------------------- |
| GET    | `/medicines/search?q=..` | Medicines whose name or synonyms contain `q` (case-insensitive), max 20 |
| POST   | `/interactions/check`    | Interactions between one `drug` and a list of `drugs`, plus food/supplement warnings |
| POST   | `/interactions/list`     | Every interacting pair within `drugs` (once each), plus food/supplement warnings |
 
## Reminders

On iOS and Android, reminders are scheduled with the phone's own notifications, so they arrive even when the app is closed. The web version uses browser notifications instead, which only fire while the tab is open.

## Project Structure
 
```
MedicineTracker/            Expo app (screens in src/app, UI in src/components, logic in src/lib)
MedicineTracker-Backend/    Express API (routes, MongoDB and Neo4j clients)
datasets/                   Source data and Python scripts that build both databases
```
 
## Running Locally
 
**Requirements:** Node.js 22.13 or later, Python 3, MongoDB, and Neo4j running locally.
 
**1. Build the databases**
 
```sh
cd datasets
pip install pandas pyarrow neo4j pymongo
 
python extract_medicine.py    # small_molecule parquet -> medicine.csv
# Import medicine.csv into the "medicine" database, "medicine" collection
# (MongoDB Compass: Add Data > Import JSON or CSV file)
python add_insulin.py         # adds insulin and its brand names
 
python load_ddi_neo4j.py      # loads interactions into Neo4j
python expand_graph.py        # adds drug classes, foods, and supplements
```
 
**2. Start the backend**
 
```sh
cd MedicineTracker-Backend
npm install
cp .env.example .env          # set your MongoDB and Neo4j credentials
npm run dev                   # http://localhost:3000
```
 
**3. Start the app**
 
```sh
cd MedicineTracker
npm install
npx expo start                # press i (iOS), a (Android), or w (web)
```
 
To run on your phone, install the latest Expo Go and scan the QR code. Your phone and computer need to be on the same Wi-Fi network, and port 3000 must be allowed through your computer's firewall.

The app finds the backend automatically on your local network. To point it at a deployed backend, set `EXPO_PUBLIC_API_URL` in `MedicineTracker/.env.local`.
 
## Disclaimer
 
MedicineTracker is a student project and is not medical advice. Its interaction data is incomplete. Always check with a doctor or pharmacist about your medications.
 
