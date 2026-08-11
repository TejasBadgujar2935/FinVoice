import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Pie, Bar, Line } from 'react-chartjs-2';
import { Chart, ArcElement, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import './Dashboard.css';

// Register Chart.js components
Chart.register(ArcElement, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalSpent, setTotalSpent] = useState(0);
  const [monthlySavings, setMonthlySavings] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(15000);
  const [userIncomeInput, setUserIncomeInput] = useState('15000');
  const [currentQuote, setCurrentQuote] = useState(0);
  const [showInsights, setShowInsights] = useState(false);

  // Allocation policy
  const allocationPolicy = useMemo(() => ({
    security: 0.40,
    growth: 0.30,
    lifestyle: 0.20,
    medical: 0.05,
    gold: 0.05
  }), []);

  const allocations = useMemo(() => {
    const income = Number(monthlyIncome) || 0;
    return {
      security: income * allocationPolicy.security,
      growth: income * allocationPolicy.growth,
      lifestyle: income * allocationPolicy.lifestyle,
      medical: income * allocationPolicy.medical,
      gold: income * allocationPolicy.gold
    };
  }, [monthlyIncome, allocationPolicy]);

  const quotes = [
    "The best investment you can make is in yourself.",
    "Wealth consists not in having great possessions, but in having few wants.",
    "Financial freedom is having your money work for you instead of you working for your money.",
    "The goal isn't more money. The goal is living life on your terms.",
    "Compound interest is the eighth wonder of the world.",
    "Investing should be more like watching paint dry or watching grass grow.",
    "The stock market is a device for transferring money from the impatient to the patient.",
    "Risk comes from not knowing what you're doing.",
    "In the long run, the stock market news will be good.",
    "The individual investor should act consistently as an investor and not as a speculator."
  ];

  // Fetch expenses from API
  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/expenses');
        setExpenses(response.data);
        
        // Calculate total spent
        const total = response.data.reduce((sum, expense) => sum + expense.amount, 0);
        setTotalSpent(total);
        
        // Mock monthly savings (in a real app, this would come from the backend)
        setMonthlySavings(monthlyIncome - total);
      } catch (error) {
        console.error('Error fetching expenses:', error);
        setError('Failed to load expense data. Using demo data instead.');
        
        // Use mock data if API fails
        const mockExpenses = [
          { id: '1', description: 'Dinner', amount: 300, category: 'food', date: '2023-05-01' },
          { id: '2', description: 'Taxi', amount: 150, category: 'travel', date: '2023-05-02' },
          { id: '3', description: 'Netflix', amount: 199, category: 'entertainment', date: '2023-05-03' },
          { id: '4', description: 'Groceries', amount: 1200, category: 'food', date: '2023-05-04' },
          { id: '5', description: 'Phone Bill', amount: 999, category: 'bills', date: '2023-05-05' },
          { id: '6', description: 'Shopping', amount: 2500, category: 'shopping', date: '2023-05-06' },
          { id: '7', description: 'Rent', amount: 8000, category: 'bills', date: '2023-05-07' },
        ];
        
        setExpenses(mockExpenses);
        
        // Calculate total spent from mock data
        const total = mockExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        setTotalSpent(total);
        
        // Mock monthly savings
        setMonthlySavings(monthlyIncome - total);
      } finally {
        setLoading(false);
      }
    };
    
    fetchExpenses();
  }, []);

  // Rotate quotes every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % quotes.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [quotes.length]);

  // Prepare data for spending category pie chart
  const prepareCategoryData = () => {
    const categoryTotals = {};
    
    expenses.forEach(expense => {
      const category = expense.category || 'misc';
      if (categoryTotals[category]) {
        categoryTotals[category] += expense.amount;
      } else {
        categoryTotals[category] = expense.amount;
      }
    });
    
    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);
    
    // Define colors for categories
    const backgroundColors = [
      '#FF6384', // food
      '#36A2EB', // travel
      '#FFCE56', // bills
      '#4BC0C0', // entertainment
      '#9966FF', // shopping
      '#FF9F40', // health
      '#C9CBCF'  // misc
    ];
    
    return {
      labels: categories,
      datasets: [
        {
          data: amounts,
          backgroundColor: backgroundColors.slice(0, categories.length),
          hoverBackgroundColor: backgroundColors.slice(0, categories.length),
          borderWidth: 1
        }
      ]
    };
  };

  // Prepare data for income allocation pie chart
  const prepareAllocationData = () => {
    const labels = [
      'Security / Bank Deposit (40%)',
      'Growth (Stocks) (30%)',
      'Flexibility & Lifestyle (20%)',
      'Medical Emergency (5%)',
      'Gold Investment (5%)'
    ];
    const data = [
      allocations.security,
      allocations.growth,
      allocations.lifestyle,
      allocations.medical,
      allocations.gold
    ];
    const backgroundColor = ['#7C4DFF', '#00C853', '#FF6D00', '#E53935', '#FDD835'];
    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor,
          hoverBackgroundColor: backgroundColor,
          borderWidth: 1
        }
      ]
    };
  };

  // Prepare data for monthly expenses bar chart
  const prepareMonthlyData = () => {
    // Group expenses by month
    const monthlyTotals = {};
    
    // In a real app, we would have data for multiple months
    // For demo, we'll create mock data for the last 6 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const mockData = [12000, 13500, 11000, 14000, totalSpent, 0]; // Last month is current
    
    return {
      labels: months,
      datasets: [
        {
          label: 'Monthly Expenses',
          data: mockData,
          backgroundColor: '#36A2EB',
          borderColor: '#2980B9',
          borderWidth: 1
        }
      ]
    };
  };

  // Prepare data for savings tracker
  const prepareSavingsData = () => {
    // Mock data for savings over time
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const savingsData = [3000, 5000, 7000, 10000, 12000, monthlySavings];
    
    return {
      labels: months,
      datasets: [
        {
          label: 'Savings',
          data: savingsData,
          fill: true,
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          borderColor: 'rgba(75, 192, 192, 1)',
          tension: 0.4
        }
      ]
    };
  };

  // Chart options
  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          boxWidth: 15,
          padding: 15
        }
      },
      title: {
        display: true,
        text: 'Spending by Category',
        font: {
          size: 16
        }
      }
    }
  };

  const allocationPieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right' },
      title: { display: true, text: 'Income Allocation', font: { size: 16 } },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const amount = ctx.raw || 0;
            const pct = monthlyIncome ? (amount / monthlyIncome) * 100 : 0;
            return `${ctx.label}: ₹${amount.toLocaleString()} (${pct.toFixed(1)}%)`;
          }
        }
      }
    }
  };
  
  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Monthly Expenses',
        font: {
          size: 16
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };
  
  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Savings Tracker',
        font: {
          size: 16
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  // --- Simple ML-like projections (deterministic for demo) ---
  const projectGrowth = (principal, months, annualReturnPct = 12, volatilityPct = 8) => {
    const monthlyRate = annualReturnPct / 12 / 100;
    const volatility = volatilityPct / 100;
    const points = [];
    let value = principal;
    for (let m = 1; m <= months; m++) {
      // simple stochastic-ish drift
      const drift = monthlyRate * (1 + (Math.sin(m) * volatility) / 2);
      value = value * (1 + drift);
      points.push(Math.round(value));
    }
    return points;
  };

  const stocksProjection3 = useMemo(() => projectGrowth(allocations.growth, 3, 14, 12), [allocations.growth]);
  const stocksProjection6 = useMemo(() => projectGrowth(allocations.growth, 6, 14, 12), [allocations.growth]);
  const stocksProjection12 = useMemo(() => projectGrowth(allocations.growth, 12, 14, 12), [allocations.growth]);

  const goldProjection6 = useMemo(() => projectGrowth(allocations.gold, 6, 8, 5), [allocations.gold]);
  const goldProjection12 = useMemo(() => projectGrowth(allocations.gold, 12, 8, 5), [allocations.gold]);

  const riskLevelForStocks = useMemo(() => {
    const vol = 12; // same number used above
    return vol > 10 ? 'High' : vol > 6 ? 'Moderate' : 'Low';
  }, []);

  const riskLevelForGold = useMemo(() => 'Low', []);

  const stocksChartData = useMemo(() => ({
    labels: Array.from({ length: 12 }, (_, i) => `${i + 1}m`),
    datasets: [
      {
        label: 'Projected Value',
        data: stocksProjection12,
        borderColor: '#00C853',
        backgroundColor: 'rgba(0, 200, 83, 0.15)',
        tension: 0.35,
        fill: true
      }
    ]
  }), [stocksProjection12]);

  const goldChartData = useMemo(() => ({
    labels: Array.from({ length: 12 }, (_, i) => `${i + 1}m`),
    datasets: [
      {
        label: 'Projected Value',
        data: goldProjection12,
        borderColor: '#FDD835',
        backgroundColor: 'rgba(253, 216, 53, 0.2)',
        tension: 0.35,
        fill: true
      }
    ]
  }), [goldProjection12]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading your financial dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Financial Dashboard</h2>
        <div className="income-input">
          <label htmlFor="income">Monthly Income / Budget</label>
          <div className="income-row">
            <input
              id="income"
              type="number"
              min="0"
              value={userIncomeInput}
              onChange={(e) => setUserIncomeInput(e.target.value)}
              placeholder="Enter income"
            />
            <button
              type="button"
              onClick={() => {
                const v = Number(userIncomeInput) || 0;
                setMonthlyIncome(v);
                // recompute savings with same expenses
                setMonthlySavings(v - totalSpent);
              }}
              className="apply-income"
            >
              Apply
            </button>
          </div>
          <div className="allocation-tags">
            <span>Security 40%</span>
            <span>Growth 30%</span>
            <span>Lifestyle 20%</span>
            <span>Medical 5%</span>
            <span>Gold 5%</span>
          </div>
        </div>
        
        <div className="quote-section">
          <div className="quote-content">
            <span className="quote-icon">💭</span>
            <p className="quote-text">{quotes[currentQuote]}</p>
          </div>
        </div>
      </div>
      
      <div className="summary-cards">
        <div className="summary-card allocation-card security">
          <h3>Security</h3>
          <p className="amount">₹{allocations.security.toLocaleString()}</p>
        </div>
        
        <div className="summary-card allocation-card growth">
          <h3>Growth</h3>
          <p className="amount">₹{allocations.growth.toLocaleString()}</p>
        </div>
        
        <div className="summary-card allocation-card lifestyle">
          <h3>Lifestyle</h3>
          <p className="amount">₹{allocations.lifestyle.toLocaleString()}</p>
        </div>
        
        <div className="summary-card allocation-card medical">
          <h3>Medical</h3>
          <p className="amount">₹{allocations.medical.toLocaleString()}</p>
        </div>
        
        <div className="summary-card allocation-card gold">
          <h3>Gold</h3>
          <p className="amount">₹{allocations.gold.toLocaleString()}</p>
        </div>

        <div className="summary-card">
          <h3>Budget Status</h3>
          <p className="amount">{totalSpent > monthlyIncome ? '🔴 Over' : '🟢 Under'}</p>
          <p className="period">Monthly Budget: ₹{monthlyIncome.toLocaleString()}</p>
        </div>

        <div className="summary-card insights-card" onClick={() => setShowInsights(!showInsights)}>
          <h3>AI Insights</h3>
          <p className="amount">💡</p>
          <p className="period">Tap for insights</p>
        </div>
      </div>

      {showInsights && (
        <div className="insights-panel">
          <h3>🤖 AI Financial Insights</h3>
          <div className="insights-grid">
            <div className="insight-item">
              <span className="insight-icon">📊</span>
              <div className="insight-content">
                <h4>Spending Pattern</h4>
                <p>Your highest spending category is {expenses.length > 0 ? expenses.reduce((max, exp) => exp.amount > max.amount ? exp : max).category : 'bills'}. Consider setting limits for this category.</p>
              </div>
            </div>
            <div className="insight-item">
              <span className="insight-icon">💰</span>
              <div className="insight-content">
                <h4>Savings Opportunity</h4>
                <p>You're saving {(monthlySavings / 15000 * 100).toFixed(1)}% of your monthly income. Aim for 20% for better financial security.</p>
              </div>
            </div>
            <div className="insight-item">
              <span className="insight-icon">🎯</span>
              <div className="insight-content">
                <h4>Budget Optimization</h4>
                <p>Consider reducing expenses in entertainment and shopping categories to increase your savings rate.</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="charts-container">
        <div className="chart-card wide">
          <div className="chart-container">
            <Pie data={prepareAllocationData()} options={allocationPieOptions} />
          </div>
          <div className="allocation-breakdown">
            <div>
              <strong>Security</strong>
              <span>₹{allocations.security.toLocaleString()} (40%)</span>
            </div>
            <div>
              <strong>Growth</strong>
              <span>₹{allocations.growth.toLocaleString()} (30%)</span>
            </div>
            <div>
              <strong>Lifestyle</strong>
              <span>₹{allocations.lifestyle.toLocaleString()} (20%)</span>
            </div>
            <div>
              <strong>Medical</strong>
              <span>₹{allocations.medical.toLocaleString()} (5%)</span>
            </div>
            <div>
              <strong>Gold</strong>
              <span>₹{allocations.gold.toLocaleString()} (5%)</span>
            </div>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-container">
            <Pie data={prepareCategoryData()} options={pieOptions} />
          </div>
        </div>
        
        <div className="chart-card">
          <div className="chart-container">
            <Bar data={prepareMonthlyData()} options={barOptions} />
          </div>
        </div>
        
        <div className="chart-card">
          <div className="chart-container">
            <Line data={prepareSavingsData()} options={lineOptions} />
          </div>
        </div>
      </div>

      <div className="invest-sections">
        <div className="invest-card stocks">
          <div className="invest-header">
            <h3>Growth Investments (Stocks)</h3>
            <span className={`risk-badge ${riskLevelForStocks.toLowerCase()}`}>Risk: {riskLevelForStocks}</span>
          </div>
          <p className="invest-amount">Allocated: ₹{allocations.growth.toLocaleString()}</p>
          <div className="projections">
            <div><strong>3m</strong> ₹{(stocksProjection3[stocksProjection3.length-1] || allocations.growth).toLocaleString()}</div>
            <div><strong>6m</strong> ₹{(stocksProjection6[stocksProjection6.length-1] || allocations.growth).toLocaleString()}</div>
            <div><strong>1y</strong> ₹{(stocksProjection12[stocksProjection12.length-1] || allocations.growth).toLocaleString()}</div>
          </div>
          <div className="chart-container small">
            <Line data={stocksChartData} options={{ ...lineOptions, plugins: { ...lineOptions.plugins, title: { display: true, text: 'Projected Stock Growth' } } }} />
          </div>
        </div>

        <div className="invest-card gold">
          <div className="invest-header">
            <h3>Gold Investments</h3>
            <span className={`risk-badge ${riskLevelForGold.toLowerCase()}`}>Risk: {riskLevelForGold}</span>
          </div>
          <p className="invest-amount">Allocated: ₹{allocations.gold.toLocaleString()}</p>
          <div className="projections">
            <div><strong>6m</strong> ₹{(goldProjection6[goldProjection6.length-1] || allocations.gold).toLocaleString()}</div>
            <div><strong>1y</strong> ₹{(goldProjection12[goldProjection12.length-1] || allocations.gold).toLocaleString()}</div>
          </div>
          <div className="chart-container small">
            <Line data={goldChartData} options={{ ...lineOptions, plugins: { ...lineOptions.plugins, title: { display: true, text: 'Projected Gold Growth' } } }} />
          </div>
        </div>
      </div>

      <div className="funds-sections">
        <div className="fund-card security">
          <h3>Security / Bank Deposit</h3>
          <p>Reserved safely: <strong>₹{allocations.security.toLocaleString()}</strong></p>
          <p className="muted">Est. annual interest 3.5%: ₹{Math.round(allocations.security * 0.035).toLocaleString()}</p>
        </div>
        <div className="fund-card lifestyle">
          <h3>Flexibility & Lifestyle</h3>
          <p>Available to spend: <strong>₹{allocations.lifestyle.toLocaleString()}</strong></p>
          <div className="lifestyle-sim">
            <span>Food 40%: ₹{Math.round(allocations.lifestyle * 0.4).toLocaleString()}</span>
            <span>Travel 25%: ₹{Math.round(allocations.lifestyle * 0.25).toLocaleString()}</span>
            <span>Entertainment 20%: ₹{Math.round(allocations.lifestyle * 0.2).toLocaleString()}</span>
            <span>Other 15%: ₹{Math.round(allocations.lifestyle * 0.15).toLocaleString()}</span>
          </div>
        </div>
        <div className="fund-card medical">
          <h3>Medical Emergency</h3>
          <p>Reserved fund: <strong>₹{allocations.medical.toLocaleString()}</strong></p>
          <p className="muted">Tip: Keep this in a liquid account for instant access.</p>
        </div>
      </div>
      
      <div className="recent-expenses">
        <h3>Recent Expenses</h3>
        <div className="expense-list">
          {expenses.slice(0, 5).map((expense, index) => (
            <div key={expense.id} className="expense-item" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="expense-details">
                <p className="expense-description">{expense.description}</p>
                <p className="expense-category">{expense.category}</p>
              </div>
              <p className="expense-amount">₹{expense.amount}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;