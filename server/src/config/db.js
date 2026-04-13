import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // We use the EXACT key name from your Render Environment Variables
    const dbUri = process.env.MONGODB_URI;

    if (!dbUri) {
      console.error("❌ AION Error: MONGODB_URI is not defined in environment variables.");
      process.exit(1);
    }

    const conn = await mongoose.connect(dbUri);

    console.log(`✅ AION Database Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Exit process with failure so Render knows the deploy failed
    process.exit(1);
  }
};

export default connectDB;
