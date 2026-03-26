import User from '../models/User.js';

// 1. Fetch all citizens waiting for KYC approval
export const getPendingCitizens = async (req, res) => {
  try {
    // Finds everyone who is a citizen and has not been approved yet
    const pendingUsers = await User.find({ role: 'citizen', isApproved: false }).sort({ createdAt: 1 });
    res.status(200).json(pendingUsers);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching pending citizens.", error: error.message });
  }
};

// 2. Approve a citizen's registration
export const approveCitizen = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find the user by ID and flip their status to true
    const user = await User.findByIdAndUpdate(
      userId, 
      { isApproved: true }, 
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: "Citizen not found." });
    }

    res.status(200).json({ message: "Citizen KYC approved successfully.", user });
  } catch (error) {
    res.status(500).json({ message: "Server error approving citizen.", error: error.message });
  }
};