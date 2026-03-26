import User from '../models/User.js';

// 1. Register a New Citizen
export const registerCitizen = async (req, res) => {
  try {
    const { walletAddress, name, dateOfBirth, state, governmentIdProof } = req.body;

    // Standardize the wallet address to lowercase to prevent duplicate mismatches
    const normalizedWallet = walletAddress.toLowerCase();

    // Check if this wallet is already registered
    const existingUser = await User.findOne({ walletAddress: normalizedWallet });
    if (existingUser) {
      return res.status(400).json({ message: "This MetaMask wallet is already registered in the system." });
    }

    // Create the new citizen (isApproved defaults to false per our schema)
    const newCitizen = await User.create({
      walletAddress: normalizedWallet,
      name,
      dateOfBirth,
      state,
      governmentIdProof
    });

    res.status(201).json({ 
      message: "Registration successful. Your application is pending review by the Election Commission.",
      user: newCitizen 
    });
  } catch (error) {
    res.status(500).json({ message: "Server error during registration.", error: error.message });
  }
};

// 2. Login with MetaMask
export const loginCitizen = async (req, res) => {
  try {
    const { walletAddress } = req.body;
    const normalizedWallet = walletAddress.toLowerCase();

    // Find the user by their wallet address
    const user = await User.findOne({ walletAddress: normalizedWallet });

    if (!user) {
      return res.status(404).json({ message: "Wallet not found. Please register first." });
    }

    // Check if the Election Commission has approved them yet
    if (!user.isApproved && user.role !== 'admin') {
      return res.status(403).json({ 
        message: "Your identity is currently under review by the Election Commission. Please check back later.",
        status: "pending"
      });
    }

    // Successful login
    res.status(200).json({
      message: "Login successful.",
      user: {
        id: user._id,
        walletAddress: user.walletAddress,
        name: user.name,
        state: user.state,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error during login.", error: error.message });
  }
};