import neo4j from 'neo4j-driver';

import { config } from './config.js';

export type Interaction = {
  drug: string;
  interactsWith: string;
  severity: string | null;
  mechanism: string | null;
  clinicalEffect: string | null;
  saferAlternative: string | null;
  clinicalManagement: string | null;
  reference: string | null;
};

// Plain JS numbers instead of neo4j Integer objects, so results serialize cleanly.
const driver = neo4j.driver(
  config.neo4jUri,
  neo4j.auth.basic(config.neo4jUser, config.neo4jPassword),
  { disableLosslessIntegers: true },
);

export async function connectNeo4j() {
  await driver.verifyConnectivity();
}

// Edges are stored in one direction, so match INTERACTS_WITH both ways.
// Drug nodes are keyed by lowercase name (see datasets/load_ddi_neo4j.py).
const INTERACTIONS_QUERY = `
MATCH (a:Drug {key: toLower(trim($drug))})-[r:INTERACTS_WITH]-(b:Drug)
WHERE b.key IN [d IN $drugs | toLower(trim(d))]
RETURN a.name AS drug,
       b.name AS interactsWith,
       r.severity AS severity,
       r.mechanism AS mechanism,
       r.clinical_effect AS clinicalEffect,
       r.safer_alternative AS saferAlternative,
       r.clinical_management AS clinicalManagement,
       r.reference AS reference
`;

export async function findInteractions(drug: string, drugs: string[]): Promise<Interaction[]> {
  const { records } = await driver.executeQuery(
    INTERACTIONS_QUERY,
    { drug, drugs },
    { routing: neo4j.routing.READ },
  );
  return records.map((record) => record.toObject() as Interaction);
}
