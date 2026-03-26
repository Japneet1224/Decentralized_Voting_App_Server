import User from '../models/User.js';

// 1. Register a New Citizen (With Aadhaar Anti-Fraud Check)
export const registerCitizen = async (req, res) => {
  try {
    const { walletAddress, name, dateOfBirth, state, aadharNumber, voterIdNumber } = req.body;
    const normalizedWallet = walletAddress.toLowerCase();

    // Anti-Fraud Check 1: Is the wallet already registered?
    const existingWallet = await User.findOne({ walletAddress: normalizedWallet });
    if (existingWallet) {
      return res.status(400).json({ message: "This Secure Digital ID (MetaMask wallet) is already registered." });
    }

    // Anti-Fraud Check 2: Is this Aadhaar number already linked to another wallet?
    const existingAadhar = await User.findOne({ aadharNumber });
    if (existingAadhar) {
      return res.status(403).json({ message: "Fraud Alert: This Aadhaar Number is already registered in the system." });
    }

    // Create the new citizen
    const newCitizen = await User.create({
      walletAddress: normalizedWallet,
      name,
      dateOfBirth,
      state,
      aadharNumber,
      voterIdNumber
    });

    res.status(201).json({ 
      message: "Registration successful. Your application is pending review by the Election Commission.",
      user: newCitizen 
    });
  } catch (error) {
    // Catch MongoDB duplicate key errors just in case
    if (error.code === 11000) {
      return res.status(400).json({ message: "Duplicate record detected. This Aadhaar or Wallet is already in use." });
    }
    res.status(500).json({ message: "Server error during registration.", error: error.message });
  }
};

// 2. Login Citizen
export const loginCitizen = async (req, res) => {
  try {
    const { walletAddress } = req.body;
    const normalizedWallet = walletAddress.toLowerCase();

    const user = await User.findOne({ walletAddress: normalizedWallet });
    
    if (!user) {
      return res.status(404).json({ message: "Voter profile not found. Please register your Secure Digital ID." });
    }

    if (!user.isApproved && user.role !== 'admin') {
      return res.status(403).json({ message: "Your identity is currently under review by the Election Commission." });
    }

    res.status(200).json({ message: "Login successful", user });
  } catch (error) {
    res.status(500).json({ message: "Server error during login", error: error.message });
  }
};