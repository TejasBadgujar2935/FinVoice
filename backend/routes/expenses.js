const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

// Mock data for development without Firebase
let mockExpenses = [
  { id: '1', description: 'Dinner', category: 'Food', amount: 300, date: '2023-08-20' },
  { id: '2', description: 'Uber', category: 'Travel', amount: 150, date: '2023-08-19' },
  { id: '3', description: 'Movie tickets', category: 'Entertainment', amount: 500, date: '2023-08-18' },
  { id: '4', description: 'Groceries', category: 'Food', amount: 1200, date: '2023-08-17' }
];

// Get all expenses
router.get('/', async (req, res) => {
  try {
    // Check if Firebase is initialized
    if (admin.apps.length && process.env.FIREBASE_DATABASE_URL) {
      const snapshot = await admin.firestore().collection('expenses').get();
      const expenses = [];
      snapshot.forEach(doc => {
        expenses.push({ id: doc.id, ...doc.data() });
      });
      res.json(expenses);
    } else {
      // Return mock data if Firebase is not available
      res.json(mockExpenses);
    }
  } catch (error) {
    console.error('Error getting expenses:', error);
    res.status(500).json({ error: 'Failed to retrieve expenses' });
  }
});

// Add new expense
router.post('/', async (req, res) => {
  try {
    const { description, category, amount, date } = req.body;
    
    // Validate required fields
    if (!description || !category || !amount) {
      return res.status(400).json({ error: 'Description, category, and amount are required' });
    }
    
    const newExpense = {
      description,
      category,
      amount: parseFloat(amount),
      date: date || new Date().toISOString().split('T')[0]
    };
    
    // Check if Firebase is initialized
    if (admin.apps.length && process.env.FIREBASE_DATABASE_URL) {
      const docRef = await admin.firestore().collection('expenses').add(newExpense);
      res.status(201).json({ id: docRef.id, ...newExpense });
    } else {
      // Use mock data if Firebase is not available
      const id = (mockExpenses.length + 1).toString();
      mockExpenses.unshift({ id, ...newExpense });
      res.status(201).json({ id, ...newExpense });
    }
  } catch (error) {
    console.error('Error adding expense:', error);
    res.status(500).json({ error: 'Failed to add expense' });
  }
});

// Parse voice input - This is the endpoint the frontend is calling
router.post('/parse-voice', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }
    
    // Process the text to extract expense details
    const expenseData = processVoiceInput(text);
    
    if (!expenseData) {
      return res.status(400).json({ error: 'Could not parse expense from text' });
    }
    
    res.json(expenseData);
  } catch (error) {
    console.error('Error parsing voice input:', error);
    res.status(500).json({ error: 'Failed to parse voice input' });
  }
});

// Process voice input (legacy endpoint)
router.post('/voice', async (req, res) => {
  try {
    const { transcript } = req.body;
    
    if (!transcript) {
      return res.status(400).json({ error: 'Transcript is required' });
    }
    
    // Process the transcript to extract expense details
    const expenseData = processVoiceInput(transcript);
    
    if (!expenseData) {
      return res.status(400).json({ error: 'Could not parse expense from transcript' });
    }
    
    // Add the expense to the database
    if (admin.apps.length && process.env.FIREBASE_DATABASE_URL) {
      const docRef = await admin.firestore().collection('expenses').add({
        ...expenseData,
        date: new Date().toISOString().split('T')[0]
      });
      res.status(201).json({ id: docRef.id, ...expenseData });
    } else {
      // Use mock data if Firebase is not available
      const id = (mockExpenses.length + 1).toString();
      const newExpense = {
        id,
        ...expenseData,
        date: new Date().toISOString().split('T')[0]
      };
      mockExpenses.unshift(newExpense);
      res.status(201).json(newExpense);
    }
  } catch (error) {
    console.error('Error processing voice input:', error);
    res.status(500).json({ error: 'Failed to process voice input' });
  }
});

// Helper function to process voice input
function processVoiceInput(text) {
  // Simple NLP to extract expense details
  const words = text.toLowerCase().split(' ');
  
  if (words.includes('add')) {
    // Extract description and amount
    const addIndex = words.indexOf('add');
    
    if (addIndex !== -1 && words.length > addIndex + 2) {
      const description = words[addIndex + 1];
      const amount = parseFloat(words[addIndex + 2]);
      
      if (!isNaN(amount)) {
        // Determine category based on description
        const category = getCategoryFromDescription(description);
        
        return {
          description: description.charAt(0).toUpperCase() + description.slice(1),
          category,
          amount
        };
      }
    }
  }
  
  return null;
}

// Helper function to categorize expenses
function getCategoryFromDescription(description) {
  // Simple categorization based on keywords
  const categories = {
    'food': ['dinner', 'lunch', 'breakfast', 'groceries', 'restaurant', 'food'],
    'travel': ['uber', 'taxi', 'bus', 'train', 'flight', 'travel'],
    'entertainment': ['movie', 'concert', 'show', 'game', 'entertainment', 'netflix'],
    'bills': ['electricity', 'water', 'gas', 'internet', 'phone', 'bill'],
    'shopping': ['clothes', 'shoes', 'electronics', 'shopping']
  };
  
  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => description.toLowerCase().includes(keyword))) {
      return category.charAt(0).toUpperCase() + category.slice(1);
    }
  }
  
  return 'Other';
}

module.exports = router;