import React, { useState, useEffect } from 'react';
import './FinancialWellnessIndex.css';

const FinancialWellnessIndex = ({ userProfile, expenses, goals }) => {
  const [wellnessScore, setWellnessScore] = useState(0);
  const [categoryScores, setCategoryScores] = useState({});
  const [wellnessPlan, setWellnessPlan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('overall');
  const [showDetailedAnalysis, setShowDetailedAnalysis] = useState(false);

  // Wellness categories and their weights
  const wellnessCategories = {
    resilience: {
      name: "Financial Resilience",
      icon: "🛡️",
      description: "Ability to handle financial emergencies and setbacks",
      weight: 0.25
    },
    flexibility: {
      name: "Financial Flexibility",
      icon: "🔄",
      description: "Adaptability to changing financial circumstances",
      weight: 0.20
    },
    longTermVision: {
      name: "Long-Term Vision",
      icon: "🔮",
      description: "Planning and preparation for future financial goals",
      weight: 0.25
    },
    literacy: {
      name: "Financial Literacy",
      icon: "📚",
      description: "Knowledge and understanding of financial concepts",
      weight: 0.15
    },
    behavior: {
      name: "Financial Behavior",
      icon: "🎯",
      description: "Consistency in positive financial habits",
      weight: 0.15
    }
  };

  useEffect(() => {
    calculateWellnessScore();
  }, [expenses, goals, userProfile]);

  const calculateWellnessScore = () => {
    // Simulate AI analysis delay
    setTimeout(() => {
      const scores = {};
      let totalScore = 0;

      // Calculate Resilience Score
      const emergencyFund = userProfile?.emergencyFund || 0;
      const monthlyExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const resilienceScore = Math.min(100, Math.max(0, 
        (emergencyFund / (monthlyExpenses * 3)) * 100
      ));
      scores.resilience = Math.round(resilienceScore);
      totalScore += resilienceScore * wellnessCategories.resilience.weight;

      // Calculate Flexibility Score
      const incomeVariability = userProfile?.incomeStability || 0.8;
      const expenseVariability = expenses.length > 0 ? 
        Math.abs(expenses[expenses.length - 1].amount - expenses[0].amount) / expenses[0].amount : 0;
      const flexibilityScore = Math.min(100, Math.max(0,
        (incomeVariability * 60) + (Math.max(0, 40 - expenseVariability * 100))
      ));
      scores.flexibility = Math.round(flexibilityScore);
      totalScore += flexibilityScore * wellnessCategories.flexibility.weight;

      // Calculate Long-Term Vision Score
      const hasRetirementPlan = userProfile?.hasRetirementPlan ? 1 : 0;
      const hasInsurance = userProfile?.hasInsurance ? 1 : 0;
      const goalProgress = goals.reduce((sum, goal) => sum + goal.progress, 0) / Math.max(goals.length, 1);
      const longTermScore = Math.min(100, Math.max(0,
        (hasRetirementPlan * 40) + (hasInsurance * 30) + (goalProgress * 30)
      ));
      scores.longTermVision = Math.round(longTermScore);
      totalScore += longTermScore * wellnessCategories.longTermVision.weight;

      // Calculate Literacy Score
      const investmentKnowledge = userProfile?.investmentKnowledge || 0.5;
      const taxKnowledge = userProfile?.taxKnowledge || 0.5;
      const literacyScore = Math.min(100, Math.max(0,
        (investmentKnowledge * 50) + (taxKnowledge * 50)
      ));
      scores.literacy = Math.round(literacyScore);
      totalScore += literacyScore * wellnessCategories.literacy.weight;

      // Calculate Behavior Score
      const consistentSaving = expenses.filter(exp => exp.category === 'savings').length / Math.max(expenses.length, 1);
      const budgetAdherence = userProfile?.budgetAdherence || 0.7;
      const behaviorScore = Math.min(100, Math.max(0,
        (consistentSaving * 60) + (budgetAdherence * 40)
      ));
      scores.behavior = Math.round(behaviorScore);
      totalScore += behaviorScore * wellnessCategories.behavior.weight;

      setCategoryScores(scores);
      setWellnessScore(Math.round(totalScore));
      generateWellnessPlan(scores);
      setLoading(false);
    }, 1500);
  };

  const generateWellnessPlan = (scores) => {
    const plan = [];
    
    Object.entries(scores).forEach(([category, score]) => {
      if (score < 70) {
        const categoryInfo = wellnessCategories[category];
        const recommendations = getRecommendations(category, score);
        
        plan.push({
          category,
          name: categoryInfo.name,
          icon: categoryInfo.icon,
          currentScore: score,
          targetScore: Math.min(100, score + 20),
          recommendations,
          priority: score < 50 ? 'High' : 'Medium'
        });
      }
    });

    // Sort by priority and score
    plan.sort((a, b) => {
      if (a.priority === 'High' && b.priority !== 'High') return -1;
      if (a.priority !== 'High' && b.priority === 'High') return 1;
      return a.currentScore - b.currentScore;
    });

    setWellnessPlan(plan);
  };

  const getRecommendations = (category, score) => {
    const recommendations = {
      resilience: [
        "Build emergency fund to cover 3-6 months of expenses",
        "Consider disability and life insurance",
        "Diversify income sources",
        "Reduce high-interest debt"
      ],
      flexibility: [
        "Create multiple income streams",
        "Build skills for career advancement",
        "Maintain low fixed expenses",
        "Develop side hustles or freelance work"
      ],
      longTermVision: [
        "Start retirement planning early",
        "Set up automatic savings",
        "Create a comprehensive financial plan",
        "Regularly review and adjust goals"
      ],
      literacy: [
        "Take financial education courses",
        "Read personal finance books",
        "Follow financial news and trends",
        "Consult with financial advisors"
      ],
      behavior: [
        "Automate savings and bill payments",
        "Track all expenses consistently",
        "Stick to monthly budgets",
        "Review spending patterns regularly"
      ]
    };

    return recommendations[category] || [];
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#FF9800';
    return '#F44336';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  const getScoreEmoji = (score) => {
    if (score >= 80) return '🌟';
    if (score >= 60) return '👍';
    if (score >= 40) return '😐';
    return '😔';
  };

  if (loading) {
    return (
      <div className="wellness-loading">
        <div className="ai-analysis-indicator">
          <div className="ai-brain">🧠</div>
          <div className="analysis-text">
            <h3>AI is analyzing your financial wellness...</h3>
            <p>Evaluating resilience, flexibility, and long-term vision</p>
          </div>
          <div className="loading-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="financial-wellness-container">
      {/* Main Wellness Score */}
      <div className="wellness-score-section">
        <div className="score-header">
          <h2>🏥 Financial Wellness Index</h2>
          <p>Your comprehensive financial health score powered by AI analysis</p>
        </div>

        <div className="main-score-display">
          <div className="score-circle">
            <div className="score-number">{wellnessScore}</div>
            <div className="score-label">F-Well Score</div>
            <div className="score-status">
              {getScoreEmoji(wellnessScore)} {getScoreLabel(wellnessScore)}
            </div>
          </div>
          
          <div className="score-breakdown">
            <h3>Category Breakdown</h3>
            <div className="category-bars">
              {Object.entries(categoryScores).map(([category, score]) => (
                <div key={category} className="category-bar-item">
                  <div className="category-info">
                    <span className="category-icon">{wellnessCategories[category].icon}</span>
                    <span className="category-name">{wellnessCategories[category].name}</span>
                    <span className="category-score">{score}</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ 
                        width: `${score}%`,
                        backgroundColor: getScoreColor(score)
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Wellness Plan */}
      {wellnessPlan.length > 0 && (
        <div className="wellness-plan-section">
          <div className="section-header">
            <h3>📋 Personalized Wellness Plan</h3>
            <p>AI-generated recommendations to improve your financial health</p>
          </div>

          <div className="plan-grid">
            {wellnessPlan.map((item, index) => (
              <div 
                key={item.category}
                className={`plan-card priority-${item.priority.toLowerCase()}`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="plan-header">
                  <span className="plan-icon">{item.icon}</span>
                  <div className="plan-info">
                    <h4>{item.name}</h4>
                    <span className={`priority-badge ${item.priority.toLowerCase()}`}>
                      {item.priority} Priority
                    </span>
                  </div>
                  <div className="score-improvement">
                    <span className="current">{item.currentScore}</span>
                    <span className="arrow">→</span>
                    <span className="target">{item.targetScore}</span>
                  </div>
                </div>

                <div className="plan-recommendations">
                  <h5>Action Items:</h5>
                  <ul>
                    {item.recommendations.map((rec, recIndex) => (
                      <li key={recIndex}>{rec}</li>
                    ))}
                  </ul>
                </div>

                <button className="implement-plan-btn">
                  Implement Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Analysis */}
      <div className="detailed-analysis-section">
        <div className="section-header">
          <h3>🔍 Detailed Financial Analysis</h3>
          <button 
            className="toggle-analysis-btn"
            onClick={() => setShowDetailedAnalysis(!showDetailedAnalysis)}
          >
            {showDetailedAnalysis ? 'Hide' : 'Show'} Detailed Analysis
          </button>
        </div>

        {showDetailedAnalysis && (
          <div className="analysis-content">
            <div className="analysis-grid">
              {Object.entries(categoryScores).map(([category, score]) => (
                <div key={category} className="analysis-card">
                  <div className="analysis-header">
                    <span className="analysis-icon">{wellnessCategories[category].icon}</span>
                    <h4>{wellnessCategories[category].name}</h4>
                    <div className="analysis-score">
                      <span className="score-number">{score}</span>
                      <span className="score-max">/100</span>
                    </div>
                  </div>
                  
                  <p className="analysis-description">
                    {wellnessCategories[category].description}
                  </p>
                  
                  <div className="analysis-metrics">
                    <div className="metric">
                      <span className="metric-label">Weight:</span>
                      <span className="metric-value">{(wellnessCategories[category].weight * 100).toFixed(0)}%</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">Status:</span>
                      <span className={`metric-status ${getScoreLabel(score).toLowerCase()}`}>
                        {getScoreLabel(score)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Wellness Tips */}
      <div className="wellness-tips-section">
        <h3>💡 Daily Wellness Tips</h3>
        <div className="tips-carousel">
          <div className="tip-card">
            <span className="tip-icon">💰</span>
            <p>"Start your day by checking your financial goals. Small daily actions compound into significant results."</p>
          </div>
          <div className="tip-card">
            <span className="tip-icon">📊</span>
            <p>"Review your spending weekly. Awareness is the first step to financial wellness."</p>
          </div>
          <div className="tip-card">
            <span className="tip-icon">🎯</span>
            <p>"Automate your savings. Make financial health a habit, not a choice."</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialWellnessIndex;
