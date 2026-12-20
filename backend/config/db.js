import dns from 'dns';
import mongoose from 'mongoose';

let isConnected = false;

/**
 * Connect to MongoDB if available; otherwise fall back gracefully to local JSON/in-memory store
 * so development works out-of-the-box without requiring a running mongod instance.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/asvmobiles';
  try {
    if (uri.startsWith('mongodb+srv://')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    isConnected = true;
    console.log('MongoDB connected successfully');
  } catch (err) {
    isConnected = false;
    console.warn(`MongoDB unavailable (${err.message}). Running with JSON + in-memory store.`);
  }
  return isConnected;
}

export function isMongoConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}
