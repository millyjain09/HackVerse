import mongoose from "mongoose";
import env from "./env.js";
import { seedDatabase } from "../scripts/seedAll.js";

let mongodInstance = null;

const connectDB = async () => {
  let isConnected = false;

  // 1. Try remote or configured MONGO_URI if present
  if (env.MONGO_URI && !env.MONGO_URI.includes("millyjain88_db_user:mongodb@cluster0")) {
    try {
      console.log("🔄 Attempting to connect to configured MONGO_URI...");
      const conn = await mongoose.connect(env.MONGO_URI, {
        serverSelectionTimeoutMS: 2500,
      });
      console.log(`✅ MongoDB Connected to remote/local host: ${conn.connection.host}`);
      isConnected = true;
    } catch (error) {
      console.warn(`⚠️  Failed to connect to configured MONGO_URI: ${error.message}`);
    }
  }

  // 2. If not connected, initialize MongoMemoryServer fallback (cached 4.4.29 binary)
  if (!isConnected) {
    try {
      const { MongoMemoryServer } = await import("mongodb-memory-server");
      console.log("🚀 Initializing embedded MongoDB server with cached binary (v4.4.29)...");
      mongodInstance = await MongoMemoryServer.create({
        binary: {
          version: "4.4.29",
        },
        instance: {
          dbName: "codways_hackathon_portal",
        },
      });

      const uri = mongodInstance.getUri();
      console.log(`📡 Embedded MongoDB URI: ${uri}`);

      const conn = await mongoose.connect(uri);
      console.log(`✅ MongoDB Connected to embedded server: ${conn.connection.host}`);
      isConnected = true;
    } catch (memError) {
      console.error("❌ Failed to start embedded MongoDB server:", memError);
      process.exit(1);
    }
  }

  // 3. Automatically seed real data if database collections are empty
  try {
    await seedDatabase();
  } catch (seedErr) {
    console.error("⚠️  Auto-seed warning:", seedErr.message);
  }
};

// Handle graceful shutdown
process.on("SIGINT", async () => {
  if (mongodInstance) {
    await mongodInstance.stop();
  }
  await mongoose.disconnect();
  process.exit(0);
});

export default connectDB;
