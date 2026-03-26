import express from 'express';
import { getPendingCitizens, approveCitizen } from '../controllers/admin.controller.js';

const router = express.Router();

// Route: GET /api/admin/pending
// Purpose: Load the list of unapproved users for the Admin Dashboard
router.get('/pending', getPendingCitizens);

// Route: PUT /api/admin/approve/:userId
// Purpose: Admin clicks "Approve" to permanently whitelist a citizen's MetaMask wallet
router.put('/approve/:userId', approveCitizen);

export default router;