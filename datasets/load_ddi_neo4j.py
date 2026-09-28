"""Load drug-drug interactions from DDI 2.0.json into a local Neo4j graph.

Graph shape:
    (:Drug {name})-[:INTERACTS_WITH {severity, ...}]->(:Drug {name})

Drug nodes are matched case-insensitively (on a lowercase `key`), so
"Alpha-Blockers" and "Alpha-blockers" become one node. Safe to re-run:
nodes and edges are MERGEd, not duplicated.
"""

import json
from pathlib import Path

from neo4j import GraphDatabase

HERE = Path(__file__).parent
SRC = HERE / "DDI 2.0.json"

URI = "bolt://localhost:7687"
AUTH = ("neo4j", "12345678")

LOAD_QUERY = """
UNWIND $rows AS row
MERGE (a:Drug {key: toLower(trim(row.drug_a))})
  ON CREATE SET a.name = trim(row.drug_a)
MERGE (b:Drug {key: toLower(trim(row.drug_b))})
  ON CREATE SET b.name = trim(row.drug_b)
MERGE (a)-[r:INTERACTS_WITH {interaction_id: row.interaction_id}]->(b)
SET r.severity = row.severity,
    r.mechanism = row.mechanism,
    r.clinical_effect = row.clinical_effect,
    r.safer_alternative = row.safer_alternative,
    r.clinical_management = row.clinical_management,
    r.reference = row.reference
"""


def main() -> None:
    with SRC.open(encoding="utf-8") as f:
        rows = json.load(f)["ddi_database"]

    with GraphDatabase.driver(URI, auth=AUTH) as driver:
        driver.verify_connectivity()
        driver.execute_query(
            "CREATE CONSTRAINT drug_key IF NOT EXISTS FOR (d:Drug) REQUIRE d.key IS UNIQUE"
        )
        driver.execute_query(LOAD_QUERY, rows=rows)

        records, _, _ = driver.execute_query(
            "MATCH (d:Drug) WITH count(d) AS drugs "
            "MATCH ()-[r:INTERACTS_WITH]->() RETURN drugs, count(r) AS interactions"
        )
        print(f"Loaded {records[0]['drugs']} drugs and {records[0]['interactions']} interactions")


if __name__ == "__main__":
    main()
