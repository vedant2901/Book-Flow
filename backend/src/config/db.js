import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const connUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/queueflow';
    const conn = await mongoose.connect(connUri);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database] Database connection failed: ${error.message}`);
    console.warn(`[Database] Please ensure MongoDB is running locally or configure a MONGODB_URI. The server will stay online, but database operations will fail until connected.`);
  }
};

export default connectDB;
