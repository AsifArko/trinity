import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient;
  mongoDb?: Db;
};

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  if (globalForMongo.mongoDb) {
    return globalForMongo.mongoDb;
  }

  const client =
    globalForMongo.mongoClient ?? new MongoClient(uri, { maxPoolSize: 10 });
  await client.connect();

  const dbName = process.env.MONGODB_DB_NAME?.trim() || "trinity";
  const db = client.db(dbName);

  globalForMongo.mongoClient = client;
  globalForMongo.mongoDb = db;

  return db;
}
