import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SIPCalculator.css';

const SIPCalculator = () => {
  const [formData, setFormData] = useState({
    targetAmount: '',
    timeframe: '',
    riskProfile: 'moderate',
    currentAge: '',
    retirementAge: '',
    monthlyIncome: '',
    existingSavings: ''
  });
  
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [quotes] = useState([
    "The best time to plant a tree was 20 years ago. The second best time is now.",
    "Compound interest is the eighth wonder of the world. He who understands it, earns it; he who doesn't, pays it.",
    "Wealth consists not in having great possessions, but in having few wants.",
    "The goal isn't more money. The goal is living life on your terms.",
    "Financial freedom is having your money work for you instead of you working for your money.",
    "Investing should be more like watching paint dry or watching grass grow. If you want excitement, take $800 and go to Las Vegas.",
    "The stock market is a device for transferring money from the impatient to the patient.",
    "Risk comes from not knowing what you're doing.",
    "In the long run, the stock market news will be good.",
    "The individual investor should act consistently as an investor and not as a speculator."
  ]);
  const [currentQuote, setCurrentQuote] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % quotes.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [quotes.length]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateSIP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);
    setAiInsights('');

    try {
      // Try AI-powered calculation first
      let response;
      try {
        response = await axios.post('http://localhost:8000/ai-sip-calculator', {
          ...formData,
          targetAmount: parseFloat(formData.targetAmount),
          timeframe: parseInt(formData.timeframe),
          currentAge: parseInt(formData.currentAge),
          retirementAge: parseInt(formData.retirementAge),
          monthlyIncome: parseFloat(formData.monthlyIncome),
          existingSavings: parseFloat(formData.existingSavings)
        });
      } catch (aiError) {
        // Fallback to backend calculation
        response = await axios.post('http://localhost:5000/api/goals/calculate-sip', {
          amount: parseFloat(formData.targetAmount),
          timeframe: parseInt(formData.timeframe),
          riskProfile: formData.riskProfile,
          currentAge: parseInt(formData.currentAge),
          retirementAge: parseInt(formData.retirementAge),
          monthlyIncome: parseFloat(formData.monthlyIncome),
          existingSavings: parseFloat(formData.existingSavings)
        });
      }

      const calculationData = response.data;
      
      // Enhanced results with AI insights
      const enhancedResults = {
        ...calculationData,
        monthlySIP: calculationData.monthlyAmount || calculationData.monthlySIP,
        totalInvestment: (calculationData.monthlyAmount || calculationData.monthlySIP) * parseInt(formData.timeframe),
        expectedReturns: calculateExpectedReturns(formData.riskProfile, parseInt(formData.timeframe)),
        wealthMultiplier: calculateWealthMultiplier(formData.riskProfile, parseInt(formData.timeframe)),
        riskAnalysis: analyzeRisk(formData.riskProfile, parseInt(formData.timeframe)),
        recommendations: generateRecommendations(formData, calculationData)
      };

      setResults(enhancedResults);
      
      // Generate AI insights
      generateAIInsights(enhancedResults);
      
    } catch (error) {
      console.error('Error calculating SIP:', error);
      // Fallback calculation
      const fallbackResults = calculateFallbackSIP();
      setResults(fallbackResults);
      setAiInsights("Using fallback calculation. For more accurate results, ensure all services are running.");
    } finally {
      setLoading(false);
    }
  };

  const calculateExpectedReturns = (riskProfile, timeframe) => {
    const baseRates = {
      conservative: 8,
      moderate: 12,
      aggressive: 16
    };
    return baseRates[riskProfile] || 12;
  };

  const calculateWealthMultiplier = (riskProfile, timeframe) => {
    const rate = calculateExpectedReturns(riskProfile, timeframe) / 100;
    const monthlyRate = rate / 12;
    return Math.pow(1 + monthlyRate, timeframe);
  };

  const analyzeRisk = (riskProfile, timeframe) => {
    const riskLevels = {
      conservative: { level: 'Low', description: 'Stable returns with minimal volatility' },
      moderate: { level: 'Medium', description: 'Balanced approach with moderate growth potential' },
      aggressive: { level: 'High', description: 'Higher growth potential with increased volatility' }
    };
    return riskLevels[riskProfile] || riskLevels.moderate;
  };

  const generateRecommendations = (formData, results) => {
    const recommendations = [];
    
    if (parseFloat(formData.targetAmount) > parseFloat(formData.monthlyIncome) * 12) {
      recommendations.push("Consider extending your timeframe or increasing your monthly income");
    }
    
    if (results.monthlySIP > parseFloat(formData.monthlyIncome) * 0.5) {
      recommendations.push("Your SIP amount is high relative to income. Consider a more conservative approach");
    }
    
    if (parseFloat(formData.currentAge) > 40) {
      recommendations.push("Consider increasing your SIP amount to compensate for shorter time horizon");
    }
    
    if (formData.riskProfile === 'aggressive' && parseFloat(formData.currentAge) > 50) {
      recommendations.push("Consider reducing risk as you approach retirement");
    }
    
    return recommendations;
  };

  const calculateFallbackSIP = () => {
    const amount = parseFloat(formData.targetAmount);
    const timeframe = parseInt(formData.timeframe);
    const monthlySIP = Math.ceil(amount / timeframe);
    
    return {
      monthlySIP,
      totalInvestment: monthlySIP * timeframe,
      expectedReturns: calculateExpectedReturns(formData.riskProfile, timeframe),
      wealthMultiplier: calculateWealthMultiplier(formData.riskProfile, timeframe),
      riskAnalysis: analyzeRisk(formData.riskProfile, timeframe),
      recommendations: generateRecommendations(formData, { monthlySIP })
    };
  };

  const generateAIInsights = async (results) => {
    try {
      const response = await axios.post('http://localhost:8000/financial-insights', {
        sipAmount: results.monthlySIP,
        targetAmount: parseFloat(formData.targetAmount),
        timeframe: parseInt(formData.timeframe),
        riskProfile: formData.riskProfile,
        age: parseInt(formData.currentAge)
      });
      
      setAiInsights(response.data.insights);
    } catch (error) {
      // Fallback insights
      const fallbackInsights = [
        `Your monthly SIP of ₹${results.monthlySIP?.toLocaleString()} will help you reach your goal of ₹${parseFloat(formData.targetAmount).toLocaleString()} in ${formData.timeframe} months.`,
        `With a ${formData.riskProfile} risk profile, you can expect ${results.expectedReturns}% annual returns.`,
        `Consider starting early to benefit from compound interest and reduce your monthly contribution.`
      ].join(' ');
      
      setAiInsights(fallbackInsights);
    }
  };

  return (
    <div className="sip-calculator-container">
      <div className="calculator-header">
        <h2>🧮 AI-Powered SIP Calculator</h2>
        <p>Get intelligent investment recommendations based on your financial profile</p>
        
        <div className="quote-carousel">
          <div className="quote-content">
            <span className="quote-icon">💭</span>
            <p className="quote-text">{quotes[currentQuote]}</p>
          </div>
        </div>
      </div>

      <div className="calculator-content">
        <div className="calculator-form-section">
          <div className="form-header">
            <h3>Investment Parameters</h3>
            <button 
              className="toggle-advanced-btn"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              {showAdvanced ? 'Hide Advanced' : 'Show Advanced'} Options
            </button>
          </div>

          <form onSubmit={calculateSIP} className="sip-form">
            <div className="form-grid">
              <div className="form-group">
                <label>Target Amount (₹)</label>
                <input
                  type="number"
                  name="targetAmount"
                  value={formData.targetAmount}
                  onChange={handleInputChange}
                  placeholder="500000"
                  required
                />
              </div>

              <div className="form-group">
                <label>Timeframe (months)</label>
                <input
                  type="number"
                  name="timeframe"
                  value={formData.timeframe}
                  onChange={handleInputChange}
                  placeholder="60"
                  required
                />
              </div>

              <div className="form-group">
                <label>Risk Profile</label>
                <select
                  name="riskProfile"
                  value={formData.riskProfile}
                  onChange={handleInputChange}
                >
                  <option value="conservative">Conservative (8% returns)</option>
                  <option value="moderate">Moderate (12% returns)</option>
                  <option value="aggressive">Aggressive (16% returns)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Current Age</label>
                <input
                  type="number"
                  name="currentAge"
                  value={formData.currentAge}
                  onChange={handleInputChange}
                  placeholder="25"
                />
              </div>
            </div>

            {showAdvanced && (
              <div className="advanced-options">
                <h4>Advanced Options</h4>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Retirement Age</label>
                    <input
                      type="number"
                      name="retirementAge"
                      value={formData.retirementAge}
                      onChange={handleInputChange}
                      placeholder="60"
                    />
                  </div>

                  <div className="form-group">
                    <label>Monthly Income (₹)</label>
                    <input
                      type="number"
                      name="monthlyIncome"
                      value={formData.monthlyIncome}
                      onChange={handleInputChange}
                      placeholder="50000"
                    />
                  </div>

                  <div className="form-group">
                    <label>Existing Savings (₹)</label>
                    <input
                      type="number"
                      name="existingSavings"
                      value={formData.existingSavings}
                      onChange={handleInputChange}
                      placeholder="100000"
                    />
                  </div>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              className="calculate-btn"
              disabled={loading}
            >
              {loading ? 'Calculating...' : 'Calculate SIP'}
            </button>
          </form>
        </div>

        {results && (
          <div className="results-section">
            <h3>🎯 Investment Results</h3>
            
            <div className="results-grid">
              <div className="result-card primary">
                <div className="result-icon">💰</div>
                <div className="result-content">
                  <h4>Monthly SIP</h4>
                  <p className="result-value">₹{results.monthlySIP?.toLocaleString()}</p>
                </div>
              </div>

              <div className="result-card">
                <div className="result-icon">📊</div>
                <div className="result-content">
                  <h4>Total Investment</h4>
                  <p className="result-value">₹{results.totalInvestment?.toLocaleString()}</p>
                </div>
              </div>

              <div className="result-card">
                <div className="result-icon">📈</div>
                <div className="result-content">
                  <h4>Expected Returns</h4>
                  <p className="result-value">{results.expectedReturns}%</p>
                </div>
              </div>

              <div className="result-card">
                <div className="result-icon">🎯</div>
                <div className="result-content">
                  <h4>Risk Level</h4>
                  <p className="result-value">{results.riskAnalysis?.level}</p>
                </div>
              </div>
            </div>

            <div className="risk-analysis">
              <h4>Risk Analysis</h4>
              <p>{results.riskAnalysis?.description}</p>
            </div>

            {results.recommendations && results.recommendations.length > 0 && (
              <div className="recommendations">
                <h4>💡 AI Recommendations</h4>
                <ul>
                  {results.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}

            {aiInsights && (
              <div className="ai-insights">
                <h4>🤖 AI Insights</h4>
                <p>{aiInsights}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SIPCalculator;
