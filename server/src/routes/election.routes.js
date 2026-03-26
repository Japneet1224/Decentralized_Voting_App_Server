import express from 'express';
import { 
  createElection, 
  getElectionsForUser, 
  castVote, 
  getAllElections 
} from '../controllers/election.controller.js';

// 1. Initialize the router FIRST
const router = express.Router();

// --- ADMIN ROUTES ---

// Create a new election
router.post('/', createElection);

// Get all elections and live vote tallies
router.get('/', getAllElections);


// --- CITIZEN ROUTES ---

// Get active elections for a specific voter's state
router.get('/:walletAddress', getElectionsForUser);

// Cast a secure vote
router.post('/:id/vote', castVote);

export default router;