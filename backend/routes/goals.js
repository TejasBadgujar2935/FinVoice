const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

// Mock data for development
let mockGoals = [
  {
    id: '1',
    name: 'New Car',
    amount: 500000,
    timeframe: 24,
    category: 'vehicle',
    progress: 35,
    monthlyContribution: 15000
  },
  {
    id: '2',
    name: 'House Down Payment',
    amount: 2000000,
    timeframe: 60,
    category: 'housing',
    progress: 15,
    monthlyContribution: 25000
  },
  {
    id: '3',
    name: 'Emergency Fund',
    amount: 300000,
    timeframe: 12,
    category: 'savings',
    progress: 60,
    monthlyContribution: 15000
  }
];

// Get all goals
router.get('/', async (req, res) => {
  try {
    res.json(mockGoals);
  } catch (error) {
    console.error('Error fetching goals:', error);
    res.status(500).json({ error: 'Failed to retrieve goals' });
  }
});

// Add new goal
router.post('/', async (req, res) => {
  try {
    const { name, amount, timeframe, category } = req.body;
    
    if (!name || !amount || !timeframe) {
      return res.status(400).json({ error: 'Name, amount, and timeframe are required' });
    }
    
    const newGoal = {
      id: (mockGoals.length + 1).toString(),
      name,
      amount: parseFloat(amount),
      timeframe: parseInt(timeframe),
      category: category || 'savings',
      progress: 0,
      monthlyContribution: 0
    };
    
    mockGoals.push(newGoal);
    res.status(201).json(newGoal);
  } catch (error) {
    console.error('Error creating goal:', error);
    res.status(500).json({ error: 'Failed to create goal' });
  }
});

// Update goal progress
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { progress } = req.body;
    
    const goal = mockGoals.find(g => g.id === id);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    
    goal.progress = Math.max(0, Math.min(100, parseInt(progress)));
    res.json(goal);
  } catch (error) {
    console.error('Error updating goal:', error);
    res.status(500).json({ error: 'Failed to update goal' });
  }
});

// Enhanced SIP Calculator with AI-like features
router.post('/calculate-sip', async (req, res) => {
  try {
    const { 
      amount, 
      timeframe, 
      riskProfile = 'moderate',
      currentAge,
      retirementAge,
      monthlyIncome,
      existingSavings
    } = req.body;
    
    if (!amount || !timeframe) {
      return res.status(400).json({ error: 'Amount and timeframe are required' });
    }
    
    // Calculate base monthly SIP
    const targetAmount = parseFloat(amount);
    const months = parseInt(timeframe);
    
    // Enhanced calculation with risk profile consideration
    const riskMultipliers = {
      conservative: { rate: 0.08, volatility: 0.05 },
      moderate: { rate: 0.12, volatility: 0.10 },
      aggressive: { rate: 0.16, volatility: 0.15 }
    };
    
    const riskConfig = riskMultipliers[riskProfile] || riskMultipliers.moderate;
    const annualRate = riskConfig.rate;
    const monthlyRate = annualRate / 12;
    
    // SIP formula: P * (((1 + r)^n - 1) / r) * (1 + r)
    const numerator = Math.pow(1 + monthlyRate, months) - 1;
    const sipMonthly = targetAmount / ((numerator / monthlyRate) * (1 + monthlyRate));
    
    // AI-like insights and recommendations
    const insights = generateInsights({
      targetAmount,
      months,
      monthlySIP: sipMonthly,
      riskProfile,
      currentAge,
      retirementAge,
      monthlyIncome,
      existingSavings
    });
    
    // Risk-adjusted recommendations
    const recommendations = generateRecommendations({
      targetAmount,
      months,
      monthlySIP: sipMonthly,
      riskProfile,
      currentAge,
      monthlyIncome
    });
    
    res.json({
      monthlyAmount: Math.ceil(sipMonthly),
      totalInvestment: Math.ceil(sipMonthly * months),
      expectedReturns: annualRate * 100,
      riskLevel: riskProfile,
      insights,
      recommendations,
      riskAnalysis: {
        level: riskProfile.charAt(0).toUpperCase() + riskProfile.slice(1),
        description: getRiskDescription(riskProfile),
        volatility: riskConfig.volatility * 100
      }
    });
    
  } catch (error) {
    console.error('Error calculating SIP:', error);
    res.status(500).json({ error: 'Failed to calculate SIP' });
  }
});

// Helper function to generate insights
function generateInsights(data) {
  const insights = [];
  
  if (data.monthlySIP > (data.monthlyIncome || 50000) * 0.4) {
    insights.push("Your SIP amount is high relative to income. Consider extending the timeframe or increasing income.");
  }
  
  if (data.currentAge && data.currentAge > 40) {
    insights.push("Starting late? Consider increasing your SIP amount to compensate for shorter time horizon.");
  }
  
  if (data.riskProfile === 'aggressive' && data.currentAge && data.currentAge > 50) {
    insights.push("Consider reducing risk as you approach retirement age.");
  }
  
  if (data.existingSavings && data.existingSavings > data.targetAmount * 0.3) {
    insights.push("Great! You already have significant savings. This reduces your monthly SIP requirement.");
  }
  
  if (data.months < 12) {
    insights.push("Short-term goals require higher monthly contributions. Consider longer timeframes for better SIP amounts.");
  }
  
  return insights.length > 0 ? insights : ["Your SIP plan looks well-balanced. Keep up the good work!"];
}

// Helper function to generate recommendations
function generateRecommendations(data) {
  const recommendations = [];
  
  if (data.monthlySIP > (data.monthlyIncome || 50000) * 0.5) {
    recommendations.push("Consider extending your timeframe to reduce monthly SIP pressure");
    recommendations.push("Look for ways to increase your monthly income");
  }
  
  if (data.riskProfile === 'conservative' && data.months > 60) {
    recommendations.push("With a long timeframe, consider moderate risk for better returns");
  }
  
  if (data.riskProfile === 'aggressive' && data.months < 24) {
    recommendations.push("Short-term aggressive investing can be risky. Consider moderate approach");
  }
  
  if (data.currentAge && data.currentAge < 30) {
    recommendations.push("Young age allows for higher risk tolerance and longer investment horizons");
  }
  
  return recommendations;
}

// Helper function to get risk description
function getRiskDescription(riskProfile) {
  const descriptions = {
    conservative: "Low volatility with stable returns. Suitable for short-term goals and risk-averse investors.",
    moderate: "Balanced approach with moderate growth potential. Good for medium-term goals and balanced investors.",
    aggressive: "Higher growth potential with increased volatility. Best for long-term goals and risk-tolerant investors."
  };
  
  return descriptions[riskProfile] || descriptions.moderate;
}

module.exports = router;