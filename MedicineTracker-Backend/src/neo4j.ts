import neo4j from 'neo4j-driver';

import { config } from './config.js';

export type Interaction = {
  drug: string;
  interactsWith: string;
  drugVia: string | null;
  interactsWithVia: string | null;
  foodOrSupplement: string[];
  listed: boolean;
  severity: string | null;
  mechanism: string | null;
  clinicalEffect: string | null;
  saferAlternative: string | null;
  clinicalManagement: string | null;
  reference: string | null;
};


const driver = neo4j.driver(
  config.neo4jUri,
  neo4j.auth.basic(config.neo4jUser, config.neo4jPassword),
  { disableLosslessIntegers: true },
);

export async function connectNeo4j() {
  await driver.verifyConnectivity();
}


const INTERACTIONS_QUERY = `
WITH [d IN $drugs | toLower(trim(d))] AS listKeys
MATCH (start:Drug {key: toLower(trim($drug))})-[:IS_A*0..]->(a:Drug)
MATCH (a)-[r:INTERACTS_WITH]-(b:Drug)
MATCH (other:Drug)-[:IS_A*0..]->(b)
WHERE other <> start AND (other = b OR NOT b.key IN ['food', 'supplement'])
OPTIONAL MATCH (other)-[:IS_A*0..]->(fs:Category)
  WHERE fs.key IN ['food', 'supplement']
WITH start, a, r, b, other, listKeys, collect(DISTINCT fs.name) AS foodOrSupplement
WITH start, a, r, b, other, foodOrSupplement, other.key IN listKeys AS listed
WHERE listed OR size(foodOrSupplement) > 0
RETURN DISTINCT
       start.name AS drug,
       other.name AS interactsWith,
       CASE WHEN a <> start THEN a.name END AS drugVia,
       CASE WHEN b <> other THEN b.name END AS interactsWithVia,
       foodOrSupplement,
       listed,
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

const LIST_INTERACTIONS_QUERY = `
WITH [d IN $drugs | toLower(trim(d))] AS listKeys
UNWIND listKeys AS startKey
WITH DISTINCT startKey, listKeys
MATCH (start:Drug {key: startKey})-[:IS_A*0..]->(a:Drug)
MATCH (a)-[r:INTERACTS_WITH]-(b:Drug)
MATCH (other:Drug)-[:IS_A*0..]->(b)
WHERE other <> start AND (other = b OR NOT b.key IN ['food', 'supplement'])
OPTIONAL MATCH (other)-[:IS_A*0..]->(fs:Category)
  WHERE fs.key IN ['food', 'supplement']
WITH start, a, r, b, other, listKeys, collect(DISTINCT fs.name) AS foodOrSupplement
WITH start, a, r, b, other, foodOrSupplement, other.key IN listKeys AS listed
WHERE (listed AND start.key < other.key) OR (NOT listed AND size(foodOrSupplement) > 0)
RETURN DISTINCT
       start.name AS drug,
       other.name AS interactsWith,
       CASE WHEN a <> start THEN a.name END AS drugVia,
       CASE WHEN b <> other THEN b.name END AS interactsWithVia,
       foodOrSupplement,
       listed,
       r.severity AS severity,
       r.mechanism AS mechanism,
       r.clinical_effect AS clinicalEffect,
       r.safer_alternative AS saferAlternative,
       r.clinical_management AS clinicalManagement,
       r.reference AS reference
`;

export async function listInteractions(drugs: string[]): Promise<Interaction[]> {
  const { records } = await driver.executeQuery(
    LIST_INTERACTIONS_QUERY,
    { drugs },
    { routing: neo4j.routing.READ },
  );
  return records.map((record) => record.toObject() as Interaction);
}
