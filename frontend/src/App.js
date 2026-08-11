import React, { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import VoiceInput from './components/VoiceInput';
import Advisor from './components/Advisor';
import GoalPlanner from './components/GoalPlanner';
import SIPCalculator from './components/SIPCalculator';
import AILearningFeed from './components/AILearningFeed';
import FinancialWellnessIndex from './components/FinancialWellnessIndex';
import StockCard from './components/StockCard';
import DatasetUpload from './components/DatasetUpload';
import ThemeToggle from './components/ThemeToggle';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  const [activeTab, setActiveTab] = useState('wellness');
  const [stockView, setStockView] = useState('analysis'); // 'analysis' or 'datasets'
  const [expenses, setExpenses] = useState([]);
  const [goals, setGoals] = useState([]);
  const [showNotification, setShowNotification] = useState(false);
  const [userProfile, setUserProfile] = useState({
    name: 'Financial User',
    age: 28,
    income: 75000,
    riskTolerance: 'moderate',
    investmentExperience: 'intermediate',
    emergencyFund: 15000,
    incomeStability: 0.85,
    hasRetirementPlan: true,
    hasInsurance: true,
    investmentKnowledge: 0.7,
    taxKnowledge: 0.6,
    budgetAdherence: 0.75
  });

  const handleExpenseAdded = (newExpense) => {
    setExpenses(prev => [newExpense, ...prev]);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'wellness':
        return <FinancialWellnessIndex userProfile={userProfile} expenses={expenses} goals={goals} />;
      case 'dashboard':
        return <Dashboard expenses={expenses} />;
      case 'voice':
        return <VoiceInput onExpenseAdded={handleExpenseAdded} />;
      case 'advisor':
        return <Advisor expenses={expenses} />;
      case 'goals':
        return <GoalPlanner />;
      case 'sip':
        return <SIPCalculator />;
      case 'stocks':
        return (
          <div className="stocks-container">
            <div className="stocks-navigation">
              <button 
                className={`nav-btn ${stockView === 'analysis' ? 'active' : ''}`}
                onClick={() => setStockView('analysis')}
              >
                📈 Stock Analysis
              </button>
              <button 
                className={`nav-btn ${stockView === 'datasets' ? 'active' : ''}`}
                onClick={() => setStockView('datasets')}
              >
                📊 Dataset Management
              </button>
            </div>
            <div className="stocks-content">
              {stockView === 'analysis' ? <StockCard /> : <DatasetUpload />}
            </div>
          </div>
        );
      case 'learning':
        return <AILearningFeed userProfile={userProfile} expenses={expenses} goals={goals} />;
      default:
        return <FinancialWellnessIndex userProfile={userProfile} expenses={expenses} goals={goals} />;
    }
  };

  const getTabIcon = (tab) => {
    const icons = {
      wellness: '🏥',
      dashboard: '📊',
      voice: '🎤',
      advisor: '🤖',
      goals: '🎯',
      sip: '🧮',
      stocks: '📈',
      learning: '🧠'
    };
    return icons[tab] || '📱';
  };

  const getTabLabel = (tab) => {
    const labels = {
      wellness: 'Wellness',
      dashboard: 'Dashboard',
      voice: 'Voice',
      advisor: 'Advisor',
      goals: 'Goals',
      sip: 'SIP Calc',
      stocks: 'Stocks',
      learning: 'Learning'
    };
    return labels[tab] || tab;
  };

  return (
    <ThemeProvider>
      <div className="app-container">
        {/* Modern Sidebar Navigation */}
        <aside className="app-sidebar">
          <div className="sidebar-header">
            <div className="logo-container">
              <div className="logo-icon">💰</div>
              <div className="logo-text">
                <h1>FinVoice</h1>
                <span>AI Wellness</span>
              </div>
            </div>
            <ThemeToggle />
          </div>

          <nav className="sidebar-nav">
            <ul>
              {['wellness', 'dashboard', 'voice', 'advisor', 'goals', 'sip', 'stocks', 'learning'].map((tab) => (
                <li key={tab}>
                  <button
                    className={`nav-item ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    <span className="nav-icon">{getTabIcon(tab)}</span>
                    <span className="nav-label">{getTabLabel(tab)}</span>
                    {activeTab === tab && <div className="active-indicator"></div>}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="sidebar-footer">
            <div className="user-profile">
              <div className="profile-avatar">👤</div>
              <div className="profile-info">
                <span className="profile-name">{userProfile.name}</span>
                <span className="profile-status">Premium Member</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="app-main">
          <header className="content-header">
            <div className="header-content">
              <h2 className="page-title">
                {activeTab === 'wellness' && '🏥 Financial Wellness Index'}
                {activeTab === 'dashboard' && '📊 Financial Dashboard'}
                {activeTab === 'voice' && '🎤 Voice Input'}
                {activeTab === 'advisor' && '🤖 AI Financial Advisor'}
                {activeTab === 'goals' && '🎯 Goal Planner'}
                {activeTab === 'sip' && '🧮 SIP Calculator'}
                {activeTab === 'stocks' && '📈 Stock Investment Analyzer'}
                {activeTab === 'learning' && '🧠 AI Learning Feed'}
              </h2>
              <p className="page-description">
                {activeTab === 'wellness' && 'Your comprehensive financial health score powered by AI analysis'}
                {activeTab === 'dashboard' && 'Monitor your financial progress and insights'}
                {activeTab === 'voice' && 'Add expenses using voice commands'}
                {activeTab === 'advisor' && 'Get personalized financial advice from AI'}
                {activeTab === 'goals' && 'Plan and track your financial goals'}
                {activeTab === 'sip' && 'Calculate systematic investment plans'}
                {activeTab === 'stocks' && (stockView === 'analysis' ? 'Get current prices and AI-powered stock predictions' : 'Upload and manage custom stock datasets')}
                {activeTab === 'learning' && 'Personalized financial education content'}
              </p>
            </div>
            
            <div className="header-actions">
              <div className="quick-stats">
                <div className="stat-item">
                  <span className="stat-icon">💰</span>
                  <div className="stat-info">
                    <span className="stat-value">₹{expenses.reduce((sum, exp) => sum + exp.amount, 0).toLocaleString()}</span>
                    <span className="stat-label">Total Expenses</span>
                  </div>
                </div>
                <div className="stat-item">
                  <span className="stat-icon">🎯</span>
                  <div className="stat-info">
                    <span className="stat-value">{goals.length}</span>
                    <span className="stat-label">Active Goals</span>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div className="content-body">
            {renderContent()}
          </div>
        </main>

        {/* Notification */}
        {showNotification && (
          <div className="expense-added-notification">
            <span className="notification-icon">✅</span>
            <span className="notification-text">Expense added successfully!</span>
          </div>
        )}

        {/* Floating Action Button */}
        <button className="floating-action-btn" onClick={() => setActiveTab('voice')}>
          <span className="fab-icon">🎤</span>
          <span className="fab-tooltip">Add Expense</span>
        </button>
      </div>
    </ThemeProvider>
  );
}

export default App;
