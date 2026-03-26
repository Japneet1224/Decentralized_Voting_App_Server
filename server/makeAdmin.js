import mongoose from 'mongoose';
import User from './src/models/User.js';

// Replace this with your actual MongoDB connection string from your db.js file
const MONGO_URI = 'mongodb://127.0.0.1:27017/aion_polling_db'; // Update the database name if yours is different

const promoteToAdmin = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB.');

    // This finds the very first user in your database and upgrades them
    const user = await User.findOne();

    if (!user) {
      console.log('No users found! Please register an account in the React app first.');
      process.exit();
    }

    user.isApproved = true;
    user.role = 'admin';
    await user.save();

    console.log(`✅ SUCCESS! ${user.name} is now the Supreme Admin.`);
    console.log(`Wallet Address: ${user.walletAddress}`);
    process.exit();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

promoteToAdmin();