import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import testRoutes from './controllers/testController.js';
import reportRoutes from './controllers/reportController.js';

// Load environment variables from .env if present
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/tests', testRoutes);
app.use('/api/tests/report', reportRoutes);

app.get('/', (req, res) => {
  res.send('MongoDB Benchmarking Platform Backend Running');
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
