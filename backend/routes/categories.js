const express = require('express');
const router = express.Router();

// Default categories
const defaultCategories = [
  'Food', 'Travel', 'Bills', 'Entertainment', 'Shopping', 'Misc'
];

// Get all categories
router.get('/', (req, res) => {
  res.json(defaultCategories);
});

module.exports = router;