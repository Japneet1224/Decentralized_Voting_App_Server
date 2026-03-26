import express from 'express';
import cors from 'cors';

// Import our three new route files
import authRoutes from './routes/auth.routes.js';
import electionRoutes from './routes/election.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();

app.use(cors()); 
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true })); 

// Attach the URLs to our backend logic
app.use('/api/auth', authRoutes);
app.use('/api/elections', electionRoutes);
app.use('/api/admin', adminRoutes);

// A simple health check to ensure the server is running
app.get('/', (req, res) => {
  res.send('Government Election Portal API is securely running!');
});

export default app;