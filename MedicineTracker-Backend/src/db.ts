import { MongoClient, type Collection } from 'mongodb';

import { config } from './config.js';

export type Medicine = {
  name: string;
  synonyms: string;
  withdrawn: boolean;
};

const client = new MongoClient(config.mongoUri);

export async function connect() {
  await client.connect();
}

export function medicines(): Collection<Medicine> {
  return client.db(config.mongoDb).collection<Medicine>(config.mongoCollection);
}
