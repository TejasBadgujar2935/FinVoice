import React, { useState, useRef, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import './StockCard.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const StockCard = () => {
  const [ticker, setTicker] = useState('');
  const [currentPrice, setCurrentPrice] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stockInfo, setStockInfo] = useState(null);

  const ML_SERVICE_URL = 'http://localhost:8000';

  const fetchCurrentPrice = async () => {
    if (!ticker.trim()) {
      setError('Please enter a stock ticker');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${ML_SERVICE_URL}/stock_current`, {
        params: { ticker: ticker.toUpperCase() }
      });
      
      setCurrentPrice(response.data);
      
      // Also fetch stock info
      const infoResponse = await axios.get(`${ML_SERVICE_URL}/stock_info`, {
        params: { ticker: ticker.toUpperCase() }
      });
      setStockInfo(infoResponse.data);
      
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch stock price');
      setCurrentPrice(null);
      setStockInfo(null);
    } finally {
      setLoading(false);
    }
  };

  const predictStock = async () => {
    if (!ticker.trim()) {
      setError('Please enter a valid ticker');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${ML_SERVICE_URL}/predict_stock`, {
        params: { 
          ticker: ticker.toUpperCase(),
          amount: 1000, // Default amount for calculation
          horizon: '1m' // Default horizon
        }
      });
      
      setPrediction(response.data);
      
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to predict stock price');
      setPrediction(null);
    } finally {
      setLoading(false);
    }
  };

  const getChartData = () => {
    if (!prediction || !prediction.series) return null;

    const labels = prediction.series.map(point => {
      const date = new Date(point.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });
    
    const values = prediction.series.map(point => point.value);
    
    return {
      labels,
      datasets: [
        {
          label: `${prediction.ticker} Price Prediction`,
          data: values,
          borderColor: prediction.trend === 'up' ? '#10B981' : '#EF4444',
          backgroundColor: prediction.trend === 'up' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: prediction.trend === 'up' ? '#10B981' : '#EF4444',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#374151',
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      title: {
        display: true,
        text: prediction ? `${prediction.ticker} - Price Forecast` : 'Stock Price Prediction',
        color: '#1F2937',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: prediction?.trend === 'up' ? '#10B981' : '#EF4444',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            return `Price: $${context.parsed.y.toFixed(2)}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 11
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 11
          },
          callback: function(value) {
            return '$' + value.toFixed(2);
          }
        }
      }
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatPercent = (value) => {
    return (value * 100).toFixed(2) + '%';
  };

  return (
    <div className="stock-card">
      <div className="stock-card-header">
        <h2>📈 Stock Price Analyzer</h2>
        <p>Get current prices and AI-powered predictions for stocks</p>
      </div>

      <div className="stock-input-section">
        <div className="input-group">
          <div className="input-field">
            <label htmlFor="ticker">Stock Ticker</label>
            <input
              id="ticker"
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              placeholder="e.g., AAPL, GOOGL, TSLA"
              className="stock-input"
            />
          </div>
          
        </div>

        <div className="button-group">
          <button
            onClick={fetchCurrentPrice}
            disabled={loading || !ticker.trim()}
            className="btn btn-secondary"
          >
            {loading ? '⏳ Loading...' : '💰 Get Current Price'}
          </button>
          
          <button
            onClick={predictStock}
            disabled={loading || !ticker.trim()}
            className="btn btn-primary"
          >
            {loading ? '⏳ Predicting...' : '🔮 Predict & Analyze'}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      {currentPrice && (
        <div className="current-price-section">
          <div className="price-card">
            <h3>{currentPrice.ticker}</h3>
            {stockInfo && stockInfo.company_name !== 'Unknown' && (
              <p className="company-name">{stockInfo.company_name}</p>
            )}
            <div className="current-price">
              {formatCurrency(currentPrice.current_price)}
            </div>
            <div className="price-timestamp">
              Last updated: {new Date(currentPrice.timestamp).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {prediction && (
        <div className="prediction-section">
          <div className="prediction-header">
            <h3>
              Price Analysis 
              <span className={`trend-indicator ${prediction.trend}`}>
                {prediction.trend === 'up' ? '📈' : '📉'} {prediction.trend.toUpperCase()}
              </span>
            </h3>
          </div>

          <div className="prediction-stats">
            <div className="stat-grid">
              <div className="stat-item">
                <label>Current Price</label>
                <value>{formatCurrency(prediction.current_price)}</value>
              </div>
              <div className="stat-item">
                <label>Projected Price</label>
                <value className={prediction.trend}>{formatCurrency(prediction.projected_value)}</value>
              </div>
              <div className="stat-item">
                <label>Expected Return</label>
                <value className={prediction.trend}>{formatPercent(prediction.projected_pct)}</value>
              </div>
              <div className="stat-item">
                <label>Risk Level</label>
                <value className={`risk-${prediction.risk_level}`}>{prediction.risk_level.toUpperCase()}</value>
              </div>
            </div>
          </div>

          <div className="chart-container">
            <Line data={getChartData()} options={chartOptions} />
          </div>

          <div className="prediction-footer">
            <div className="confidence-indicator">
              <span>Confidence: {(prediction.confidence * 100).toFixed(1)}%</span>
              <div className="confidence-bar">
                <div 
                  className="confidence-fill" 
                  style={{ width: `${prediction.confidence * 100}%` }}
                ></div>
              </div>
            </div>
            <p className="disclaimer">
              ⚠️ This is an AI prediction for educational purposes only. Not financial advice.
            </p>
          </div>
        </div>
      )}

      {stockInfo && stockInfo.company_name !== 'Unknown' && (
        <div className="stock-info-section">
          <h4>📊 Company Information</h4>
          <div className="info-grid">
            <div className="info-item">
              <label>Sector</label>
              <value>{stockInfo.sector}</value>
            </div>
            <div className="info-item">
              <label>P/E Ratio</label>
              <value>{stockInfo.pe_ratio ? stockInfo.pe_ratio.toFixed(2) : 'N/A'}</value>
            </div>
            <div className="info-item">
              <label>52W High</label>
              <value>{stockInfo['52_week_high'] ? formatCurrency(stockInfo['52_week_high']) : 'N/A'}</value>
            </div>
            <div className="info-item">
              <label>52W Low</label>
              <value>{stockInfo['52_week_low'] ? formatCurrency(stockInfo['52_week_low']) : 'N/A'}</value>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockCard;
