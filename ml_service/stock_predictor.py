import yfinance as yf
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import json
import os

class StockPredictor:
    def __init__(self):
        self.model = None
        self.custom_datasets = {}  # Store custom datasets by ticker
        
    def get_current_price(self, ticker: str) -> Dict:
        """Fetch current stock price using custom dataset or yfinance"""
        try:
            ticker_upper = ticker.upper()
            
            # Check if we have custom dataset for this ticker
            if ticker_upper in self.custom_datasets:
                df = self.custom_datasets[ticker_upper]
                current_price = float(df['Close'].iloc[-1])
                
                return {
                    "ticker": ticker_upper,
                    "current_price": round(current_price, 2),
                    "timestamp": datetime.now().isoformat(),
                    "source": "custom_dataset"
                }
            
            # Fall back to yfinance
            stock = yf.Ticker(ticker)
            hist = stock.history(period="1d")
            
            if hist.empty:
                raise ValueError(f"No data found for ticker {ticker}")
            
            current_price = float(hist['Close'].iloc[-1])
            
            return {
                "ticker": ticker_upper,
                "current_price": round(current_price, 2),
                "timestamp": datetime.now().isoformat(),
                "source": "yfinance"
            }
        except Exception as e:
            raise ValueError(f"Error fetching data for {ticker}: {str(e)}")
    
    def load_custom_dataset(self, ticker: str, file_path: str) -> Dict:
        """Load custom dataset from CSV file"""
        try:
            if not os.path.exists(file_path):
                raise ValueError(f"File not found: {file_path}")
            
            # Read CSV file
            df = pd.read_csv(file_path)
            
            # Check if required columns exist
            required_columns = ['Date', 'Open', 'High', 'Low', 'Close', 'Volume']
            if not all(col in df.columns for col in required_columns):
                raise ValueError(f"CSV must contain columns: {required_columns}")
            
            # Convert Date column to datetime
            df['Date'] = pd.to_datetime(df['Date'])
            df = df.sort_values('Date')
            
            # Store the dataset
            ticker_upper = ticker.upper()
            self.custom_datasets[ticker_upper] = df
            
            return {
                "ticker": ticker_upper,
                "rows_loaded": len(df),
                "date_range": {
                    "start": df['Date'].min().strftime('%Y-%m-%d'),
                    "end": df['Date'].max().strftime('%Y-%m-%d')
                },
                "message": f"Successfully loaded {len(df)} records for {ticker_upper}"
            }
            
        except Exception as e:
            raise ValueError(f"Error loading dataset for {ticker}: {str(e)}")
    
    def get_historical_data(self, ticker: str, period: str = "1y") -> Dict:
        """Get historical data for a ticker"""
        try:
            ticker_upper = ticker.upper()
            
            # Check if we have custom dataset
            if ticker_upper in self.custom_datasets:
                df = self.custom_datasets[ticker_upper].copy()
                
                # Filter by period if needed
                if period != "max":
                    days_map = {
                        "1d": 1, "5d": 5, "1mo": 30, "3mo": 90, 
                        "6mo": 180, "1y": 365, "2y": 730, "5y": 1825
                    }
                    if period in days_map:
                        cutoff_date = datetime.now() - timedelta(days=days_map[period])
                        df = df[df['Date'] >= cutoff_date]
                
                return {
                    "ticker": ticker_upper,
                    "data": df.to_dict('records'),
                    "source": "custom_dataset"
                }
            
            # Fall back to yfinance
            stock = yf.Ticker(ticker)
            hist = stock.history(period=period)
            
            if hist.empty:
                raise ValueError(f"No historical data found for {ticker}")
            
            # Convert to the same format as custom dataset
            hist_data = []
            for date, row in hist.iterrows():
                hist_data.append({
                    'Date': date.strftime('%Y-%m-%d'),
                    'Open': round(float(row['Open']), 2),
                    'High': round(float(row['High']), 2),
                    'Low': round(float(row['Low']), 2),
                    'Close': round(float(row['Close']), 2),
                    'Volume': int(row['Volume'])
                })
            
            return {
                "ticker": ticker_upper,
                "data": hist_data,
                "source": "yfinance"
            }
            
        except Exception as e:
            raise ValueError(f"Error fetching historical data for {ticker}: {str(e)}")
    
    def calculate_technical_indicators(self, ticker: str) -> Dict:
        """Calculate basic technical indicators"""
        try:
            ticker_upper = ticker.upper()
            
            # Get data source
            if ticker_upper in self.custom_datasets:
                df = self.custom_datasets[ticker_upper].copy()
                source = "custom_dataset"
            else:
                # Use yfinance
                stock = yf.Ticker(ticker)
                hist = stock.history(period="1y")
                if hist.empty:
                    raise ValueError(f"No data found for {ticker}")
                
                df = pd.DataFrame({
                    'Date': hist.index,
                    'Close': hist['Close'],
                    'High': hist['High'],
                    'Low': hist['Low'],
                    'Volume': hist['Volume']
                })
                source = "yfinance"
            
            # Calculate indicators
            df = df.sort_values('Date')
            
            # Simple Moving Averages
            df['SMA_20'] = df['Close'].rolling(window=20).mean()
            df['SMA_50'] = df['Close'].rolling(window=50).mean()
            
            # RSI calculation
            delta = df['Close'].diff()
            gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
            loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
            rs = gain / loss
            df['RSI'] = 100 - (100 / (1 + rs))
            
            # Get latest values
            latest = df.iloc[-1]
            
            return {
                "ticker": ticker_upper,
                "current_price": round(float(latest['Close']), 2),
                "sma_20": round(float(latest['SMA_20']), 2) if not pd.isna(latest['SMA_20']) else None,
                "sma_50": round(float(latest['SMA_50']), 2) if not pd.isna(latest['SMA_50']) else None,
                "rsi": round(float(latest['RSI']), 2) if not pd.isna(latest['RSI']) else None,
                "source": source,
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            raise ValueError(f"Error calculating indicators for {ticker}: {str(e)}")
    
    def predict_price_trend(self, ticker: str, days: int = 30) -> Dict:
        """Simple trend prediction based on historical data"""
        try:
            ticker_upper = ticker.upper()
            
            # Get historical data
            hist_data = self.get_historical_data(ticker_upper, period="1y")
            data = hist_data['data']
            
            if len(data) < 30:
                raise ValueError("Insufficient data for prediction")
            
            # Convert to DataFrame for analysis
            df = pd.DataFrame(data)
            df['Date'] = pd.to_datetime(df['Date'])
            df = df.sort_values('Date')
            
            # Calculate recent trend (last 30 days)
            recent_data = df.tail(30)
            price_change = (recent_data['Close'].iloc[-1] - recent_data['Close'].iloc[0]) / recent_data['Close'].iloc[0] * 100
            
            # Simple trend classification
            if price_change > 5:
                trend = "BULLISH"
                confidence = min(abs(price_change) * 2, 85)
            elif price_change < -5:
                trend = "BEARISH"
                confidence = min(abs(price_change) * 2, 85)
            else:
                trend = "NEUTRAL"
                confidence = 60
            
            # Calculate support and resistance levels
            high_prices = df['High'].tail(60)
            low_prices = df['Low'].tail(60)
            
            resistance = round(float(high_prices.quantile(0.9)), 2)
            support = round(float(low_prices.quantile(0.1)), 2)
            
            current_price = float(df['Close'].iloc[-1])
            
            return {
                "ticker": ticker_upper,
                "current_price": round(current_price, 2),
                "trend": trend,
                "confidence": round(confidence, 1),
                "price_change_30d": round(price_change, 2),
                "support_level": support,
                "resistance_level": resistance,
                "prediction_period": f"{days} days",
                "timestamp": datetime.now().isoformat(),
                "disclaimer": "This is a simple trend analysis and should not be used as investment advice."
            }
            
        except Exception as e:
            raise ValueError(f"Error predicting trend for {ticker}: {str(e)}")
    
    def get_available_tickers(self) -> List[str]:
        """Get list of available tickers from custom datasets"""
        return list(self.custom_datasets.keys())
2000-01-03,UTIBANK,EQ,24.7,26.7,26.7,26.7,26.7,26.7,26.7,112100,299307000000.0
2000-01-04,UTIBANK,EQ,26.7,27.0,28.7,26.5,27.0,26.85,27.24,234500,638727500000.0
2000-01-05,UTIBANK,EQ,26.85,26.0,27.75,25.5,26.4,26.3,26.24,170100,446298000000.0
2000-01-06,UTIBANK,EQ,26.3,25.8,27.0,25.8,25.9,25.95,26.27,102100,268173000000.0


try:
            df = pd.read_csv(file_path)
            
            # Validate required columns
            required_columns = ['Date', 'Close']
            if not all(col in df.columns for col in required_columns):
                raise ValueError(f"CSV must contain columns: {required_columns}")
            
            # Convert Date column to datetime
            df['Date'] = pd.to_datetime(df['Date'])
            df = df.sort_values('Date')
            
            # Store dataset
            self.custom_datasets[ticker.upper()] = df
            
            return {
                "ticker": ticker.upper(),
                "rows": len(df),
                "date_range": {
                    "start": df['Date'].min().isoformat(),
                    "end": df['Date'].max().isoformat()
                },
                "columns": list(df.columns)
            }
        except Exception as e:
            raise ValueError(f"Error loading dataset for {ticker}: {str(e)}")
    
    def predict_stock_price(self, ticker: str, amount: float, horizon: str = "1m") -> Dict:
        """Predict future stock price using custom dataset or yfinance data"""
        try:
            ticker_upper = ticker.upper()
            
            # Determine prediction parameters
            if horizon == "1m":
                days_ahead = 30
            elif horizon == "3m":
                days_ahead = 90
            else:
                days_ahead = 30
            
            # Check if we have custom dataset
            if ticker_upper in self.custom_datasets:
                hist = self.custom_datasets[ticker_upper].copy()
                hist.set_index('Date', inplace=True)
                source = "custom_dataset"
            else:
                # Fetch from yfinance
                stock = yf.Ticker(ticker)
                period = "1y" if horizon == "3m" else "3mo"
                hist = stock.history(period=period)
                source = "yfinance"
            
            if hist.empty:
                raise ValueError(f"No historical data found for ticker {ticker}")
            
            current_price = float(hist['Close'].iloc[-1])
            
            # Simple trend analysis using moving averages
            short_ma = hist['Close'].rolling(window=10).mean().iloc[-1]
            long_ma = hist['Close'].rolling(window=30).mean().iloc[-1]
            
            # Calculate volatility
            returns = hist['Close'].pct_change().dropna()
            volatility = returns.std()
            
            # Simple prediction logic
            if short_ma > long_ma:
                # Upward trend
                trend_factor = 1 + (volatility * 0.5)
                projected_pct = min(0.15, volatility * 2)  # Cap at 15%
            else:
                # Downward trend
                trend_factor = 1 - (volatility * 0.3)
                projected_pct = max(-0.10, -volatility * 1.5)  # Cap at -10%
            
            projected_value = current_price * (1 + projected_pct)
            
            # Generate time series for visualization
            series = []
            start_date = datetime.now()
            
            for i in range(days_ahead + 1):
                date = start_date + timedelta(days=i)
                if i == 0:
                    value = current_price
                else:
                    # Linear interpolation with some noise
                    progress = i / days_ahead
                    value = current_price + (projected_value - current_price) * progress
                    # Add some realistic variation
                    noise = np.random.normal(0, volatility * current_price * 0.1)
                    value = max(0, value + noise)
                
                series.append({
                    "date": date.strftime("%Y-%m-%d"),
                    "value": round(value, 2)
                })
            
            # Calculate shares that can be bought
            shares = amount / current_price
            projected_total_value = shares * projected_value
            
            return {
                "ticker": ticker.upper(),
                "horizon": horizon,
                "current_price": round(current_price, 2),
                "projected_pct": round(projected_pct, 4),
                "projected_value": round(projected_value, 2),
                "amount_invested": amount,
                "shares": round(shares, 4),
                "projected_total_value": round(projected_total_value, 2),
                "potential_profit": round(projected_total_value - amount, 2),
                "series": series,
                "trend": "up" if projected_pct > 0 else "down",
                "confidence": min(0.85, 0.6 + (1 - volatility) * 0.25),  # Mock confidence score
                "risk_level": "high" if volatility > 0.03 else "medium" if volatility > 0.015 else "low"
            }
            
        except Exception as e:
            raise ValueError(f"Error predicting stock price for {ticker}: {str(e)}")
    
    def get_stock_info(self, ticker: str) -> Dict:
        """Get additional stock information"""
        try:
            stock = yf.Ticker(ticker)
            info = stock.info
            
            return {
                "ticker": ticker.upper(),
                "company_name": info.get("longName", "Unknown"),
                "sector": info.get("sector", "Unknown"),
                "market_cap": info.get("marketCap", 0),
                "pe_ratio": info.get("trailingPE", 0),
                "dividend_yield": info.get("dividendYield", 0),
                "52_week_high": info.get("fiftyTwoWeekHigh", 0),
                "52_week_low": info.get("fiftyTwoWeekLow", 0)
            }
        except Exception as e:
            return {
                "ticker": ticker.upper(),
                "company_name": "Unknown",
                "sector": "Unknown",
                "error": str(e)
            }
