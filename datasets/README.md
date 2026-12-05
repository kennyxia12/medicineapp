# datasets

Source data and the Python scripts that build MedicineTracker's two databases. MongoDB holds the medicine catalog used for search, and Neo4j holds the interaction graph.

## Data files

| File | Used for |
| ---- | -------- |
| `small_molecule-00000-of-00001.parquet` | The original drug dataset: 2,840 small-molecule drugs with 21 columns, including names, synonyms, ATC codes, targets, approval year, and whether the drug was withdrawn. |
| `small_molecule-00000-of-00001.csv` | A CSV copy of the parquet, made with `parquet_to_csv.py` to make the data easier to look through. Nothing reads it. |
| `medicine.csv` | The medicine catalog imported into MongoDB. It keeps only `name`, `synonyms` (joined with `; `), and `withdrawn` from the parquet. |
| `DDI 2.0.json` | 80 drug-drug interactions under a `ddi_database` key. Each has `drug_a`, `drug_b`, `severity`, `mechanism`, `clinical_effect`, `safer_alternative`, `clinical_management`, and `reference`. Loaded into Neo4j. |

## Scripts

| Script | What it does |
| ------ | ------------ |
| `parquet_to_csv.py` | Converts parquet files to CSV. With no arguments it converts every `.parquet` in this folder. Pass a file and optionally `-o output.csv` to convert just one. |
| `extract_medicine.py` | Reads the parquet and writes `medicine.csv` with the three columns the app needs. |
| `add_insulin.py` | Adds an `INSULIN` entry to MongoDB with its brand and generic names as synonyms (Lantus, Humalog, Novolog, and others), since the source dataset doesn't include it. Safe to re-run, as it replaces the entry instead of duplicating it. |
| `load_ddi_neo4j.py` | Loads `DDI 2.0.json` into Neo4j. Each drug becomes a `Drug` node, keyed by its lowercase name so different capitalizations match, and each interaction becomes an `INTERACTS_WITH` relationship with its details. |
| `expand_graph.py` | Adds drug classes, foods, and supplements to the graph as `Category` nodes, and links their members with `IS_A`, e.g. Lisinopril `IS_A` ACE Inhibitors and Grapefruit Juice `IS_A` Food. This lets an interaction stored for a class apply to every drug in it. |

## Building the databases

The graph is loaded into Neo4j by `load_ddi_neo4j.py`, but the MongoDB catalog was inserted through MongoDB Compass, not a script.

```sh
pip install pandas pyarrow neo4j pymongo

python extract_medicine.py    # writes medicine.csv
# In MongoDB Compass, import medicine.csv into the "medicine" database, "medicine" collection
# (Add Data > Import JSON or CSV file)
python add_insulin.py         # adds insulin to MongoDB

python load_ddi_neo4j.py      # loads interactions into Neo4j
python expand_graph.py        # adds classes, foods, and supplements
```

Run `add_insulin.py` after the Compass import, and `expand_graph.py` after `load_ddi_neo4j.py`.

The scripts connect to `mongodb://localhost:27017/` and `bolt://localhost:7687` with the Neo4j login `neo4j` / `12345678`. These are set at the top of each script, so edit them if your setup is different.
