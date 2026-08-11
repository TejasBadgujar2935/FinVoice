import React, { useState, useEffect } from 'react';
import './GoalPlanner.css';

const GoalPlanner = () => {
  const [goals, setGoals] = useState([]);
  const [activeGoal, setActiveGoal] = useState('car');
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [totalMonthlySIP, setTotalMonthlySIP] = useState(0);
  const [totalTargetAmount, setTotalTargetAmount] = useState(0);

  // Goal type configurations
  const goalTypes = {
    car: {
      name: "Car Purchase",
      icon: "🚗",
      color: "#FF6B6B",
      description: "Save for your dream car"
    },
    house: {
      name: "House Down Payment",
      icon: "🏠",
      color: "#4ECDC4",
      description: "Build your home down payment"
    },
    emergency: {
      name: "Emergency Fund",
      icon: "🛡️",
      color: "#45B7D1",
      description: "Create financial safety net"
    }
  };

  // Default goal templates
  const defaultGoals = {
    car: {
      name: "Car Purchase",
      type: "car",
      targetAmount: 500000,
      timeframe: 3,
      timeframeUnit: "years",
      expectedReturn: 12,
      monthlySIP: 0,
      summary: ""
    },
    house: {
      name: "House Down Payment",
      type: "house",
      targetAmount: 2000000,
      timeframe: 5,
      timeframeUnit: "years",
      expectedReturn: 10,
      monthlySIP: 0,
      summary: ""
    },
    emergency: {
      name: "Emergency Fund",
      type: "emergency",
      targetAmount: 300000,
      timeframe: 12,
      timeframeUnit: "months",
      expectedReturn: 8,
      monthlySIP: 0,
      summary: ""
    }
  };

  useEffect(() => {
    // Initialize with default goals
    const initialGoals = Object.values(defaultGoals);
    setGoals(initialGoals);
    calculateAllGoals(initialGoals);
  }, []);

  const calculateSIP = (targetAmount, timeframe, timeframeUnit, expectedReturn) => {
    const monthlyRate = expectedReturn / 100 / 12;
    let totalMonths;
    
    if (timeframeUnit === 'years') {
      totalMonths = timeframe * 12;
    } else {
      totalMonths = timeframe;
    }

    if (monthlyRate === 0) {
      return targetAmount / totalMonths;
    }

    const sip = targetAmount * monthlyRate / (Math.pow(1 + monthlyRate, totalMonths) - 1);
    return Math.round(sip);
  };

  const generateSummary = (goal) => {
    const { type, targetAmount, timeframe, timeframeUnit, monthlySIP } = goal;
    const formattedAmount = targetAmount.toLocaleString('en-IN');
    const formattedSIP = monthlySIP.toLocaleString('en-IN');
    
    switch (type) {
      case 'car':
        return `To buy your car worth ₹${formattedAmount} in ${timeframe} ${timeframeUnit}, you need to invest ₹${formattedSIP}/month.`;
      case 'house':
        return `To make a house down payment of ₹${formattedAmount} in ${timeframe} ${timeframeUnit}, invest ₹${formattedSIP}/month.`;
      case 'emergency':
        return `To build an emergency fund of ₹${formattedAmount} in ${timeframe} ${timeframeUnit}, invest ₹${formattedSIP}/month.`;
      default:
        return `To achieve your goal of ₹${formattedAmount} in ${timeframe} ${timeframeUnit}, invest ₹${formattedSIP}/month.`;
    }
  };

  const calculateAllGoals = (goalsList) => {
    const updatedGoals = goalsList.map(goal => {
      const monthlySIP = calculateSIP(
        goal.targetAmount,
        goal.timeframe,
        goal.timeframeUnit,
        goal.expectedReturn
      );
      
      return {
        ...goal,
        monthlySIP,
        summary: generateSummary({ ...goal, monthlySIP })
      };
    });

    setGoals(updatedGoals);
    
    // Calculate totals
    const totalSIP = updatedGoals.reduce((sum, goal) => sum + goal.monthlySIP, 0);
    const totalAmount = updatedGoals.reduce((sum, goal) => sum + goal.targetAmount, 0);
    
    setTotalMonthlySIP(totalSIP);
    setTotalTargetAmount(totalAmount);
  };

  const handleGoalUpdate = (goalId, field, value) => {
    const updatedGoals = goals.map(goal => 
      goal.id === goalId ? { ...goal, [field]: value } : goal
    );
    setGoals(updatedGoals);
    calculateAllGoals(updatedGoals);
  };

  const handleAddGoal = () => {
    const newGoal = {
      id: Date.now(),
      name: "New Goal",
      type: activeGoal,
      targetAmount: 0,
      timeframe: 1,
      timeframeUnit: "years",
      expectedReturn: 10,
      monthlySIP: 0,
      summary: ""
    };
    
    const updatedGoals = [...goals, newGoal];
    setGoals(updatedGoals);
    calculateAllGoals(updatedGoals);
    setShowAddGoal(false);
  };

  const handleDeleteGoal = (goalId) => {
    const updatedGoals = goals.filter(goal => goal.id !== goalId);
    setGoals(updatedGoals);
    calculateAllGoals(updatedGoals);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getGoalIcon = (type) => goalTypes[type]?.icon || "🎯";
  const getGoalColor = (type) => goalTypes[type]?.color || "#667eea";

  return (
    <div className="goal-planner-container">
      {/* Header Section */}
      <div className="planner-header">
        <h2>🎯 Financial Goal Planner</h2>
        <p>Set, customize, and track your financial goals with SIP calculations</p>
        
        <div className="goal-type-selector">
          {Object.entries(goalTypes).map(([key, type]) => (
            <button
              key={key}
              className={`goal-type-btn ${activeGoal === key ? 'active' : ''}`}
              onClick={() => setActiveGoal(key)}
              style={{ '--goal-color': type.color }}
            >
              <span className="goal-type-icon">{type.icon}</span>
              <span className="goal-type-name">{type.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Goals Overview */}
      <div className="goals-overview">
        <div className="overview-card total-goals">
          <div className="overview-icon">📊</div>
          <div className="overview-content">
            <h3>Total Goals</h3>
            <span className="overview-value">{goals.length}</span>
          </div>
        </div>
        
        <div className="overview-card total-target">
          <div className="overview-icon">💰</div>
          <div className="overview-content">
            <h3>Total Target</h3>
            <span className="overview-value">{formatCurrency(totalTargetAmount)}</span>
          </div>
        </div>
        
        <div className="overview-card total-sip">
          <div className="overview-icon">📈</div>
          <div className="overview-content">
            <h3>Total Monthly SIP</h3>
            <span className="overview-value">{formatCurrency(totalMonthlySIP)}</span>
          </div>
        </div>
      </div>

      {/* Goals Grid */}
      <div className="goals-grid">
        {goals.map((goal, index) => (
          <div 
            key={goal.id}
            className="goal-card"
            style={{ '--goal-color': getGoalColor(goal.type) }}
          >
            <div className="goal-header">
              <div className="goal-icon">{getGoalIcon(goal.type)}</div>
              <div className="goal-info">
                <h3>{goal.name}</h3>
                <span className="goal-type">{goalTypes[goal.type]?.name}</span>
              </div>
              <button 
                className="delete-goal-btn"
                onClick={() => handleDeleteGoal(goal.id)}
                title="Delete Goal"
              >
                ✕
              </button>
            </div>

            <div className="goal-inputs">
              <div className="input-group">
                <label>Target Amount (₹)</label>
                <input
                  type="number"
                  value={goal.targetAmount}
                  onChange={(e) => handleGoalUpdate(goal.id, 'targetAmount', parseFloat(e.target.value) || 0)}
                  placeholder="Enter amount"
                  min="0"
                />
              </div>

              <div className="input-row">
                <div className="input-group">
                  <label>Timeframe</label>
                  <input
                    type="number"
                    value={goal.timeframe}
                    onChange={(e) => handleGoalUpdate(goal.id, 'timeframe', parseFloat(e.target.value) || 0)}
                    placeholder="Enter timeframe"
                    min="0"
                  />
                </div>
                
                <div className="input-group">
                  <label>Unit</label>
                  <select
                    value={goal.timeframeUnit}
                    onChange={(e) => handleGoalUpdate(goal.id, 'timeframeUnit', e.target.value)}
                  >
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Expected Annual Return (%)</label>
                <input
                  type="number"
                  value={goal.expectedReturn}
                  onChange={(e) => handleGoalUpdate(goal.id, 'expectedReturn', parseFloat(e.target.value) || 0)}
                  placeholder="Enter return %"
                  min="0"
                  max="100"
                  step="0.1"
                />
              </div>
            </div>

            <div className="goal-results">
              <div className="sip-result">
                <span className="result-label">Monthly SIP Required:</span>
                <span className="result-value">{formatCurrency(goal.monthlySIP)}</span>
              </div>
              
              <div className="goal-summary">
                <p>{goal.summary}</p>
              </div>
            </div>

            <div className="goal-progress">
              <div className="progress-info">
                <span>Progress: 0%</span>
                <span>₹0 / {formatCurrency(goal.targetAmount)}</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '0%' }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Goal */}
      <div className="add-goal-section">
        <button 
          className="add-goal-btn"
          onClick={() => setShowAddGoal(true)}
        >
          <span className="add-icon">+</span>
          Add New {goalTypes[activeGoal]?.name} Goal
        </button>
      </div>

      {/* Add Goal Modal */}
      {showAddGoal && (
        <div className="modal-overlay" onClick={() => setShowAddGoal(false)}>
          <div className="add-goal-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New {goalTypes[activeGoal]?.name} Goal</h3>
              <button 
                className="close-modal-btn"
                onClick={() => setShowAddGoal(false)}
              >
                ✕
              </button>
            </div>
            
            <div className="modal-content">
              <p>This will add a new {goalTypes[activeGoal]?.name.toLowerCase()} goal with default values that you can customize.</p>
              <div className="modal-actions">
                <button 
                  className="cancel-btn"
                  onClick={() => setShowAddGoal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="confirm-btn"
                  onClick={handleAddGoal}
                >
                  Add Goal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary Section */}
      <div className="planner-summary">
        <h3>📋 Goals Summary</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">Total Goals:</span>
            <span className="summary-value">{goals.length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Target Amount:</span>
            <span className="summary-value">{formatCurrency(totalTargetAmount)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Monthly SIP:</span>
            <span className="summary-value highlight">{formatCurrency(totalMonthlySIP)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Average Monthly SIP per Goal:</span>
            <span className="summary-value">
              {goals.length > 0 ? formatCurrency(totalMonthlySIP / goals.length) : '₹0'}
            </span>
          </div>
        </div>
        
        <div className="summary-tip">
          <span className="tip-icon">💡</span>
          <p>
            <strong>Pro Tip:</strong> Consider your monthly income and expenses when setting goals. 
            Ensure your total monthly SIP doesn't exceed 30-40% of your disposable income for sustainable goal achievement.
          </p>
        </div>
      </div>
    </div>
  );
};

export default GoalPlanner;