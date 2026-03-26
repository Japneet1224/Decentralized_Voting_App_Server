import Election from '../models/Election.js';
import User from '../models/User.js';

// Admin: Get all elections and live results
export const getAllElections = async (req, res) => {
  try {
    const elections = await Election.find().sort({ createdAt: -1 });
    res.status(200).json(elections);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching all elections" });
  }
};
// 1. Admin: Publish a New Election
export const createElection = async (req, res) => {
  try {
    const { title, targetState, candidates } = req.body;

    // Format candidates for the database
    const formattedOptions = candidates.map(name => ({
      candidateName: name,
      votesByState: {}, // Starts empty, will fill up dynamically (e.g., Punjab: 1)
      totalVotes: 0
    }));

    const newElection = await Election.create({
      title,
      targetState, // e.g., 'National' or 'Punjab'
      options: formattedOptions
    });

    res.status(201).json({ message: "Election published successfully", election: newElection });
  } catch (error) {
    res.status(500).json({ message: "Server error creating election", error: error.message });
  }
};

// 2. Citizen: Get Active, Unvoted Elections
export const getElectionsForUser = async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const normalizedWallet = walletAddress.toLowerCase();

    // Find the user to know their registered state
    const user = await User.findOne({ walletAddress: normalizedWallet });
    if (!user) return res.status(404).json({ message: "User not found." });

    // THE MAGIC QUERY:
    // 1. Must be Active
    // 2. Must match their State OR be a National election
    // 3. MUST NOT contain their wallet address in the votedWallets list
    const activeElections = await Election.find({
      isActive: true,
      targetState: { $in: ['National', user.state] },
      votedWallets: { $ne: normalizedWallet } // $ne means "Not Equal" / "Not Included"
    }).sort({ createdAt: -1 });

    // Because of the $ne filter, if they already voted, MongoDB completely hides it from them!
    res.status(200).json(activeElections);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching elections", error: error.message });
  }
};

// 3. Citizen: Cast an Anonymous Vote
export const castVote = async (req, res) => {
  try {
    const { electionId } = req.params;
    const { candidateId, walletAddress } = req.body;
    const normalizedWallet = walletAddress.toLowerCase();

    // 1. Fetch the user to get their state for the tally
    const user = await User.findOne({ walletAddress: normalizedWallet });
    if (!user) return res.status(404).json({ message: "User not found." });

    // 2. Fetch the election
    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: "Election not found." });

    // 3. Security Check: Did they already vote?
    if (election.votedWallets.includes(normalizedWallet)) {
      return res.status(403).json({ message: "Fraud Alert: You have already casted your vote." });
    }

    // 4. Find the specific candidate
    const candidate = election.options.id(candidateId);
    if (!candidate) return res.status(404).json({ message: "Candidate not found." });

    // 5. Update the Grand Total
    candidate.totalVotes += 1;

    // 6. Update the State-Wise Tally dynamically
    const currentStateVotes = candidate.votesByState.get(user.state) || 0;
    candidate.votesByState.set(user.state, currentStateVotes + 1);

    // 7. Add their wallet to the "Has Voted" list (Anonymous tracking)
    election.votedWallets.push(normalizedWallet);

    await election.save();

    res.status(200).json({ message: "Vote cast successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error casting vote", error: error.message });
  }
};