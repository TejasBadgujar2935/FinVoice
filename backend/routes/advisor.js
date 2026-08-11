const express = require('express');
const router = express.Router();
const { Configuration, OpenAIApi } = require('openai');

// Mock responses for development without OpenAI API
const mockResponses = [
  "Based on your spending patterns, I recommend reducing your dining expenses by 10%. This could save you approximately ₹500 per month, which you can redirect to your savings.",
  "With your current savings rate, you could invest ₹2,000 monthly in a SIP. This could help you achieve your car goal in about 2 years, assuming an annual return of 12%.",
  "Looking at your expenses, I suggest a 50-30-20 budget: 50% for necessities, 30% for wants, and 20% for savings and debt repayment. Currently, you're spending about 35% on wants, which could be optimized.",
  "For your car goal of ₹5,00,000, you'll need to save approximately ₹14,583 per month to reach it in 2 years without investment. With investments, you could reduce this to about ₹12,000 monthly.",
  "I've analyzed your financial situation. Your current savings rate is 28%, which is good. To improve further, consider reviewing your Food and Entertainment expenses, which make up 45% of your total spending."
];

// Get financial advice
router.post('/advice', async (req, res) => {
  try {
    const { message, expenses, goals } = req.body;
    
    // Check if OpenAI API key is available
    if (process.env.OPENAI_API_KEY) {
      const configuration = new Configuration({
        apiKey: process.env.OPENAI_API_KEY,
      });
      const openai = new OpenAIApi(configuration);
      
      // Prepare the prompt with user's financial data
      const prompt = preparePrompt(message, expenses, goals);
      
      // Call OpenAI API
      const completion = await openai.createCompletion({
        model: "text-davinci-003",
        prompt: prompt,
        max_tokens: 200,
        temperature: 0.7,
      });
      
      res.json({ advice: completion.data.choices[0].text.trim() });
    } else {
      // Return mock response if OpenAI API is not available
      const randomIndex = Math.floor(Math.random() * mockResponses.length);
      res.json({ advice: mockResponses[randomIndex] });
    }
  } catch (error) {
    console.error('Error getting financial advice:', error);
    
    // Return mock response on error
    const randomIndex = Math.floor(Math.random() * mockResponses.length);
    res.json({ advice: mockResponses[randomIndex] });
  }
});

// Helper function to prepare prompt for OpenAI
function preparePrompt(message, expenses, goals) {
  // Calculate total spending by category
  const categoryTotals = {};
  let totalSpending = 0;
  
  if (expenses && expenses.length > 0) {
    expenses.forEach(expense => {
      if (!categoryTotals[expense.category]) {
        categoryTotals[expense.category] = 0;
      }
      categoryTotals[expense.category] += expense.amount;
      totalSpending += expense.amount;
    });
  }
  
  // Format goals information
  let goalsInfo = '';
  if (goals && goals.length > 0) {
    goalsInfo = 'User\'s financial goals:\n';
    goals.forEach(goal => {
      goalsInfo += `- ${goal.name}: ₹${goal.amount} in ${goal.timeframe} months (${goal.progress}% complete)\n`;
    });
  }
  
  // Create the prompt
  return `You are a financial advisor. The user has the following financial data:

Monthly spending by category:
${Object.entries(categoryTotals).map(([category, amount]) => `- ${category}: ₹${amount} (${Math.round(amount/totalSpending*100)}%)`).join('\n')}

Total monthly spending: ₹${totalSpending}
Monthly income: ₹45,000
Savings rate: ${Math.round((45000 - totalSpending) / 45000 * 100)}%

${goalsInfo}

The user asks: "${message}"

Provide personalized financial advice based on this data. Be specific with numbers and percentages. Suggest actionable steps to improve their financial situation.`;
}

module.exports = router;