import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AILearningFeed.css';

const AILearningFeed = ({ userProfile, expenses, goals }) => {
  const [learningContent, setLearningContent] = useState([]);
  const [sentimentInsights, setSentimentInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentVideo, setCurrentVideo] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Mock learning content for demonstration
  const mockLearningContent = [
    {
      id: 1,
      title: "Blockchain Risk Management for Crypto Investors",
      description: "Learn essential risk management strategies for cryptocurrency investments",
      type: "video",
      duration: "2:15",
      category: "crypto",
      difficulty: "beginner",
      thumbnail: "🔒",
      url: "https://example.com/crypto-risk",
      tags: ["crypto", "blockchain", "risk-management"],
      aiScore: 95,
      personalized: true
    },
    {
      id: 2,
      title: "SIP vs Lump Sum: Which Investment Strategy is Better?",
      description: "Compare systematic investment plans with lump sum investments",
      type: "article",
      duration: "5 min read",
      category: "investment",
      difficulty: "intermediate",
      thumbnail: "📊",
      url: "https://example.com/sip-vs-lump",
      tags: ["sip", "investment", "strategy"],
      aiScore: 88,
      personalized: true
    },
    {
      id: 3,
      title: "Tax Optimization for Freelancers",
      description: "Maximize your tax savings as a freelancer",
      type: "infographic",
      duration: "3 min read",
      category: "tax",
      difficulty: "advanced",
      thumbnail: "💰",
      url: "https://example.com/freelancer-tax",
      tags: ["tax", "freelancer", "optimization"],
      aiScore: 92,
      personalized: false
    },
    {
      id: 4,
      title: "Real Estate Investment Fundamentals",
      description: "Essential concepts for real estate investors",
      type: "video",
      duration: "8:30",
      category: "real-estate",
      difficulty: "beginner",
      thumbnail: "🏠",
      url: "https://example.com/real-estate-fundamentals",
      tags: ["real-estate", "investment", "fundamentals"],
      aiScore: 85,
      personalized: false
    },
    {
      id: 5,
      title: "Emergency Fund Planning",
      description: "Build a robust emergency fund for financial security",
      type: "article",
      duration: "4 min read",
      category: "savings",
      difficulty: "beginner",
      thumbnail: "🛡️",
      url: "https://example.com/emergency-fund",
      tags: ["emergency-fund", "savings", "security"],
      aiScore: 90,
      personalized: true
    }
  ];

  // Mock sentiment insights
  const mockSentimentInsights = [
    {
      id: 1,
      trend: "Tech Stocks",
      sentiment: "bullish",
      confidence: 78,
      source: "Social Media",
      description: "Positive sentiment around AI and cloud computing stocks",
      recommendation: "Consider increasing exposure to tech sector",
      timestamp: new Date().toISOString()
    },
    {
      id: 2,
      trend: "Cryptocurrency",
      sentiment: "neutral",
      confidence: 65,
      source: "News Analysis",
      description: "Mixed signals on crypto regulation and adoption",
      recommendation: "Maintain current positions, monitor regulatory news",
      timestamp: new Date().toISOString()
    },
    {
      id: 3,
      trend: "Real Estate",
      sentiment: "bearish",
      confidence: 72,
      source: "Market Data",
      description: "Rising interest rates affecting housing market sentiment",
      recommendation: "Consider waiting for better entry points",
      timestamp: new Date().toISOString()
    }
  ];

  useEffect(() => {
    // Simulate API call delay
    const timer = setTimeout(() => {
      setLearningContent(mockLearningContent);
      setSentimentInsights(mockSentimentInsights);
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const getPersonalizedContent = () => {
    if (!userProfile || !expenses || !goals) return learningContent;
    
    // AI logic to personalize content based on user behavior
    const userInterests = analyzeUserInterests();
    return learningContent.map(content => ({
      ...content,
      aiScore: calculatePersonalizationScore(content, userInterests),
      personalized: calculatePersonalizationScore(content, userInterests) > 80
    })).sort((a, b) => b.aiScore - a.aiScore);
  };

  const analyzeUserInterests = () => {
    const interests = {
      crypto: 0,
      investment: 0,
      tax: 0,
      realEstate: 0,
      savings: 0
    };

    // Analyze expenses for interests
    expenses.forEach(expense => {
      if (expense.category === 'investment') interests.investment += 1;
      if (expense.category === 'crypto') interests.crypto += 1;
    });

    // Analyze goals for interests
    goals.forEach(goal => {
      if (goal.category === 'real-estate') interests.realEstate += 1;
      if (goal.category === 'savings') interests.savings += 1;
    });

    return interests;
  };

  const calculatePersonalizationScore = (content, userInterests) => {
    let score = 50; // Base score
    
    // Category matching
    if (userInterests[content.category]) {
      score += userInterests[content.category] * 10;
    }
    
    // Difficulty matching (assume user is intermediate)
    if (content.difficulty === 'intermediate') score += 20;
    else if (content.difficulty === 'beginner') score += 15;
    else score += 10;
    
    // Content type preference (assume user prefers videos)
    if (content.type === 'video') score += 15;
    else if (content.type === 'article') score += 10;
    
    return Math.min(100, score);
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'bullish': return '#4CAF50';
      case 'bearish': return '#F44336';
      case 'neutral': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'bullish': return '📈';
      case 'bearish': return '📉';
      case 'neutral': return '➡️';
      default: return '❓';
    }
  };

  const filteredContent = selectedCategory === 'all' 
    ? getPersonalizedContent() 
    : getPersonalizedContent().filter(content => content.category === selectedCategory);

  const openVideoModal = (content) => {
    if (content.type === 'video') {
      setCurrentVideo(content);
      setShowVideoModal(true);
    }
  };

  if (loading) {
    return (
      <div className="learning-feed-loading">
        <div className="loading-spinner"></div>
        <p>AI is curating personalized content for you...</p>
      </div>
    );
  }

  return (
    <div className="ai-learning-feed-container">
      <div className="feed-header">
        <h2>🧠 AI-Powered Learning Feed</h2>
        <p>Personalized financial education based on your profile and behavior</p>
        
        <div className="ai-status">
          <span className="ai-indicator">🤖</span>
          <span className="ai-text">AI is actively learning your preferences</span>
        </div>
      </div>

      {/* Sentiment Analysis Section */}
      <div className="sentiment-section">
        <h3>📊 Market Sentiment Insights</h3>
        <p>AI-powered analysis of social media, news, and market data</p>
        
        <div className="sentiment-grid">
          {sentimentInsights.map((insight, index) => (
            <div 
              key={insight.id} 
              className="sentiment-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="sentiment-header">
                <span className="sentiment-icon">{getSentimentIcon(insight.sentiment)}</span>
                <div className="sentiment-info">
                  <h4>{insight.trend}</h4>
                  <span 
                    className="sentiment-label"
                    style={{ color: getSentimentColor(insight.sentiment) }}
                  >
                    {insight.sentiment.toUpperCase()}
                  </span>
                </div>
                <div className="confidence-score">
                  <span className="score">{insight.confidence}%</span>
                  <span className="label">Confidence</span>
                </div>
              </div>
              
              <p className="sentiment-description">{insight.description}</p>
              
              <div className="sentiment-recommendation">
                <strong>💡 AI Recommendation:</strong> {insight.recommendation}
              </div>
              
              <div className="sentiment-meta">
                <span className="source">Source: {insight.source}</span>
                <span className="timestamp">
                  {new Date(insight.timestamp).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Learning Content Section */}
      <div className="learning-section">
        <div className="section-header">
          <h3>🎓 Personalized Learning Content</h3>
          <div className="category-filters">
            <button 
              className={`filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              All Topics
            </button>
            <button 
              className={`filter-btn ${selectedCategory === 'investment' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('investment')}
            >
              Investment
            </button>
            <button 
              className={`filter-btn ${selectedCategory === 'crypto' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('crypto')}
            >
              Crypto
            </button>
            <button 
              className={`filter-btn ${selectedCategory === 'tax' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('tax')}
            >
              Tax
            </button>
            <button 
              className={`filter-btn ${selectedCategory === 'real-estate' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('real-estate')}
            >
              Real Estate
            </button>
          </div>
        </div>

        <div className="content-grid">
          {filteredContent.map((content, index) => (
            <div 
              key={content.id} 
              className={`content-card ${content.personalized ? 'personalized' : ''}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {content.personalized && (
                <div className="personalized-badge">
                  <span className="badge-icon">🎯</span>
                  <span className="badge-text">AI Recommended</span>
                </div>
              )}
              
              <div className="content-thumbnail" onClick={() => openVideoModal(content)}>
                <span className="thumbnail-icon">{content.thumbnail}</span>
                {content.type === 'video' && (
                  <div className="play-button">▶️</div>
                )}
                <div className="content-type-badge">{content.type}</div>
              </div>
              
              <div className="content-info">
                <h4 className="content-title">{content.title}</h4>
                <p className="content-description">{content.description}</p>
                
                <div className="content-meta">
                  <span className="duration">{content.duration}</span>
                  <span className="difficulty">{content.difficulty}</span>
                  <span className="ai-score">AI Score: {content.aiScore}%</span>
                </div>
                
                <div className="content-tags">
                  {content.tags.map((tag, tagIndex) => (
                    <span key={tagIndex} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
              
              <button className="learn-more-btn">
                Learn More
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Video Modal */}
      {showVideoModal && currentVideo && (
        <div className="video-modal-overlay" onClick={() => setShowVideoModal(false)}>
          <div className="video-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{currentVideo.title}</h3>
              <button 
                className="close-btn"
                onClick={() => setShowVideoModal(false)}
              >
                ✕
              </button>
            </div>
            
            <div className="video-player">
              <div className="video-placeholder">
                <span className="video-icon">🎥</span>
                <p>Video Player</p>
                <p className="video-url">{currentVideo.url}</p>
              </div>
            </div>
            
            <div className="video-info">
              <p>{currentVideo.description}</p>
              <div className="video-meta">
                <span>Duration: {currentVideo.duration}</span>
                <span>Difficulty: {currentVideo.difficulty}</span>
                <span>AI Score: {currentVideo.aiScore}%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AILearningFeed;
