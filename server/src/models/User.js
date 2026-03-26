import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  walletAddress: {
    type: String,
    required: true,
    unique: true, // Absolutely prevents a 2nd account with the same MetaMask wallet
    lowercase: true,
  },
  name: {
    type: String,
    required: true,
  },
  dateOfBirth: {
    type: Date,
    required: true,
  },
  state: {
    type: String,
    required: true, // e.g., 'Punjab', 'Haryana', 'Maharashtra'
  },
  governmentIdProof: {
    type: String, // This will store a link/string to their uploaded proof
  },
  isApproved: {
    type: Boolean,
    default: false, // Every new user starts as unapproved until Admin verifies them
  },
  role: {
    type: String,
    enum: ['citizen', 'admin'],
    default: 'citizen',
  }
}, { timestamps: true });

export default mongoose.model('User', userSchema);