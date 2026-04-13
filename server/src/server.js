import app from './app.js';
import connectDB from './config/db.js';
const PORT = process.env.PORT || 10000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running smoothly on http://localhost:${PORT}`);
  });
}).catch((error) => {
  console.log("Failed to connect to MongoDB. Server not started.");
});
