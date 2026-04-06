import Election from '../models/Election.js';
import User from '../models/User.js';

export const getAllElections = async (req, res) => {
  try {
    const elections = await Election.find().sort({ createdAt: -1 });
    res.status(200).json(elections);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching all elections" });
  }
};

export const createElection = async (req, res) => {
  try {
    const { title, targetState, candidates } = req.body;

    const formattedOptions = candidates.map(name => ({
      candidateName: name,
      votesByState: {},
      totalVotes: 0
    }));

    const newElection = await Election.create({
      title,
      targetState,
      options: formattedOptions
    });

    res.status(201).json({ message: "Election published successfully", election: newElection });
  } catch (error) {
    res.status(500).json({ message: "Server error creating election", error: error.message });
  }
};

export const getElectionsForUser = async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const normalizedWallet = walletAddress.toLowerCase();

    const user = await User.findOne({ walletAddress: normalizedWallet });
    if (!user) return res.status(404).json({ message: "User not found." });

    const activeElections = await Election.find({
      isActive: true,
      targetState: { $in: ['National', user.state] },
      votedWallets: { $ne: normalizedWallet }
    }).sort({ createdAt: -1 });

    res.status(200).json(activeElections);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching elections", error: error.message });
  }
};

export const castVote = async (req, res) => {
  try {
    const { id } = req.params;
    const { candidateId, walletAddress } = req.body;
    const normalizedWallet = walletAddress.toLowerCase();

    const user = await User.findOne({ walletAddress: normalizedWallet });
    if (!user) return res.status(404).json({ message: "User not found." });

    const election = await Election.findById(id);
    if (!election) return res.status(404).json({ message: "Election not found." });

    if (election.votedWallets.includes(normalizedWallet)) {
      return res.status(400).json({ message: "Fraud Alert: You have already casted your vote." });
    }

    const candidate = election.options.id(candidateId);
    if (!candidate) return res.status(404).json({ message: "Candidate not found." });

    candidate.totalVotes += 1;

    const currentStateVotes = candidate.votesByState.get(user.state) || 0;
    candidate.votesByState.set(user.state, currentStateVotes + 1);

    election.votedWallets.push(normalizedWallet);

    election.markModified('options');

    await election.save();

    res.status(200).json({ message: "Vote cast successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error casting vote", error: error.message });
  }
};