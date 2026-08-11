const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const admin = require('firebase-admin');
const { OpenAIApi, Configuration } = require('openai');

// Load environment variables
dotenv.config();

// Initialize Firebase
try {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    databaseURL: process.env.FIREBASE_DATABASE_URL
  });
} catch (error) {
  console.log('Firebase initialization error (using mock data):', error.message);
}

// Initialize OpenAI
let openai;
try {
  const configuration = new Configuration({
    apiKey: process.env.OPENAI_API_KEY,
  });
  openai = new OpenAIApi(configuration);
} catch (error) {
  console.log('OpenAI initialization error (using mock responses):', error.message);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const expenseRoutes = require('./routes/expenses');
const categoryRoutes = require('./routes/categories');
const advisorRoutes = require('./routes/advisor');
const goalRoutes = require('./routes/goals');

// Use routes
app.use('/api/expenses', expenseRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/advisor', advisorRoutes);
app.use('/api/goals', goalRoutes);

// Root route
app.get('/', (req, res) => {
  res.send('FinVoice API is running');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;