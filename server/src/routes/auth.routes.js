import express from 'express';
import { registerCitizen, loginCitizen } from '../controllers/auth.controller.js';

const router = express.Router();

// Route: POST /api/auth/register
// Purpose: Submits a new citizen's KYC details and MetaMask wallet
router.post('/register', registerCitizen);

// Route: POST /api/auth/login
// Purpose: Authenticates a citizen using their MetaMask wallet
router.post('/login', loginCitizen);

export default router;