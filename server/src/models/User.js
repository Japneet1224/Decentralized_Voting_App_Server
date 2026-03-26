import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  walletAddress: {
    type: String,
    required: true,
    unique: true, 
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
    required: true, 
  },
  // --- NEW: Government ID Tracking ---
  aadharNumber: {
    type: String,
    required: true,
    unique: true, // MongoDB will block any duplicate Aadhaar numbers automatically
  },
  voterIdNumber: {
    type: String, // Optional field
  },
  isApproved: {
    type: Boolean,
    default: false, 
  },
  role: {
    type: String,
    enum: ['citizen', 'admin'],
    default: 'citizen',
  }
}, { timestamps: true });

export default mongoose.model('User', userSchema);