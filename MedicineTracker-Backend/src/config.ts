import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT ?? 3000),
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/',
  mongoDb: process.env.MONGODB_DB ?? 'medicine',
  mongoCollection: process.env.MONGODB_COLLECTION ?? 'medicine',
  neo4jUri: process.env.NEO4J_URI ?? 'bolt://localhost:7687',
  neo4jUser: process.env.NEO4J_USER ?? 'neo4j',
  neo4jPassword: process.env.NEO4J_PASSWORD ?? '12345678',
};
