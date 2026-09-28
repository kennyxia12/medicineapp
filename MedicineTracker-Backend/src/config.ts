import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT ?? 3000),
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/',
  mongoDb: process.env.MONGODB_DB ?? 'medicine',
  mongoCollection: process.env.MONGODB_COLLECTION ?? 'medicine',
};
