import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI as string;
const options = { serverSelectionTimeoutMS: 5000 };

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (!uri) {
    console.warn('Please add your Mongo URI to .env.local');
    // @ts-expect-error - Fake promise for build time
    clientPromise = Promise.resolve(null);
} else {
    if (process.env.NODE_ENV === 'development') {
        const globalWithMongo = global as typeof globalThis & { _mongoClientPromise?: Promise<MongoClient> };
        if (!globalWithMongo._mongoClientPromise) {
            client = new MongoClient(uri, options);
            globalWithMongo._mongoClientPromise = client.connect();
        }
        clientPromise = globalWithMongo._mongoClientPromise;
    } else {
        client = new MongoClient(uri, options);
        clientPromise = client.connect();
    }
}

export default clientPromise;
