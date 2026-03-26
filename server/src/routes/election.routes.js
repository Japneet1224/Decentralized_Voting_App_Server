import express from 'express';
import { createElection, getElectionsForUser, castVote } from '../controllers/election.controller.js';

const router = express.Router();

// Route: POST /api/elections
// Purpose: Admin publishes a new election
router.post('/', createElection);

// Route: GET /api/elections/:walletAddress
// Purpose: Fetches only the elections this specific user is allowed to see AND hasn't voted in yet
router.get('/:walletAddress', getElectionsForUser);

// Route: POST /api/elections/:electionId/vote
// Purpose: Secures the vote, updates the state tally, and marks the user as having voted
router.post('/:electionId/vote', castVote);

export default router;