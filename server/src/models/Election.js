import mongoose from 'mongoose';

const electionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  targetState: {
    type: String,
    required: true, // Can be 'National' or a specific state like 'Punjab'
  },
  isActive: {
    type: Boolean,
    default: true, // The Admin can turn this to false when the election ends
  },
  options: [
    {
      candidateName: { type: String, required: true },
      // This Map tracks votes per state dynamically (e.g., {"Punjab": 45, "Haryana": 12})
      votesByState: {
        type: Map,
        of: Number,
        default: {} 
      },
      // The grand total for quick counting
      totalVotes: { type: Number, default: 0 }
    }
  ],
  // Array of MetaMask wallets that have already cast a ballot here
  votedWallets: [
    { type: String, lowercase: true }
  ]
}, { timestamps: true });

export default mongoose.model('Election', electionSchema);