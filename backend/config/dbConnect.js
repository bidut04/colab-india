import mongoose from 'mongoose';

const connectDatabase = async () => {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL is not defined in environment variables");
    }

    await mongoose.connect(process.env.MONGO_URL);

    const dbName = mongoose.connection.db.databaseName;
    console.log('📦 Connected to database:', dbName);
  } catch (error) {
    console.error("❌ Failed to connect to the database:", error.message);
    process.exit(1);
  }
};

export default connectDatabase;
