+-from fastapi import FastAPI, HTTPException, Body, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from pydantic import BaseModel
from typing import List, Optional, Dict
import os
import json
import pandas as pd
from dotenv import load_dotenv
from stock_predictor import StockPredictor

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="FinVoice ML Service")

# Initialize stock predictor
stock_predictor = StockPredictor()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define models
class ExpenseText(BaseModel):
    text: str

class Expense(BaseModel):
    description: str
    amount: float
    category: Optional[str] = None

class FinancialData(BaseModel):
    expenses: List[Dict]
    goals: Optional[List[Dict]] = None

class AdviceRequest(BaseModel):
    user_query: str
    financial_data: FinancialData

class StockRequest(BaseModel):
    ticker: str

class StockPredictionRequest(BaseModel):
    ticker: str
    amount: float
    horizon: Optional[str] = "1m"

class CSVUploadResponse(BaseModel):
    message: str
    ticker: str
    rows: int
    columns: List[str]

# Simple categorization dictionary
categories = {
    "food": ["grocery", "restaurant", "dinner", "lunch", "breakfast", "food", "meal", "snack", "coffee"],
    "travel": ["uber", "lyft", "taxi", "flight", "hotel", "airbnb", "car rental", "gas", "fuel", "train", "bus"],
    "bills": ["rent", "electricity", "water", "internet", "phone", "utility", "insurance", "bill", "subscription"],
    "entertainment": ["movie", "netflix", "spotify", "concert", "game", "entertainment", "music", "show", "theater"],
    "shopping": ["amazon", "clothing", "shoes", "electronics", "furniture", "shopping", "store", "mall"],
    "misc": []
}

@app.get("/")
def read_root():
    return {"message": "FinVoice ML Service is running"}

@app.post("/categorize")
def categorize_expense(expense: ExpenseText):
    """Categorize an expense based on its description"""
    text = expense.text.lower()
    
    # Extract amount and description
    words = text.split()
    amount = None
    description = ""
    
    for word in words:
        if word.replace('.', '', 1).isdigit():
            amount = float(word)
        else:
            description += word + " "
    
    description = description.strip()
    
    # If we couldn't extract an amount, check for patterns like "add dinner 300"
    if amount is None:
        for i, word in enumerate(words):
            if i < len(words) - 1 and word.lower() == "add":
                description = words[i+1]
                if i + 2 < len(words) and words[i+2].replace('.', '', 1).isdigit():
                    amount = float(words[i+2])
                    break
    
    # Categorize based on keywords
    category = "misc"  # Default category
    for cat, keywords in categories.items():
        for keyword in keywords:
            if keyword in description:
                category = cat
                break
        if category != "misc":
            break
    
    return {
        "description": description,
        "amount": amount,
        "category": category
    }

@app.post("/parse-voice-input")
def parse_voice_input(expense: ExpenseText):
    """Parse voice input to extract expense details"""
    text = expense.text.lower()
    
    # Simple parsing logic for "add [description] [amount]"
    words = text.split()
    amount = None
    description = ""
    
    # Check for "add" pattern
    if len(words) >= 3 and words[0].lower() == "add":
        description = words[1]
        try:
            amount = float(words[2])
        except ValueError:
            pass
    
    # If the above pattern doesn't match, try to find any number in the text
    if amount is None:
        for word in words:
            if word.replace('.', '', 1).isdigit():
                amount = float(word)
                # Remove the amount from the description
                words.remove(word)
                break
    
    # If we still don't have a description, use all words except "add" and the amount
    if not description:
        description = " ".join([w for w in words if w.lower() != "add" and not w.replace('.', '', 1).isdigit()])
    
    # Categorize the expense
    category = "misc"  # Default category
    for cat, keywords in categories.items():
        for keyword in keywords:
            if keyword in description.lower():
                category = cat
                break
        if category != "misc":
            break
    
    return {
        "description": description.strip(),
        "amount": amount,
        "category": category
    }

@app.post("/financial-advice")
def get_financial_advice(request: AdviceRequest):
    """Generate financial advice based on user query and financial data"""
    # Mock advice responses
    advice_templates = [
        "Based on your spending, you could save {amount} on {category} by reducing expenses by 20%.",
        "I notice you spent {total} on {category} last month. Consider setting a budget of {budget}.",
        "To reach your {goal_name} goal faster, try redirecting {amount} from {category} to savings.",
        "Your spending in {category} is {percentage}% higher than average. Look for ways to reduce these expenses.",
        "Great job keeping your {category} expenses low! You're saving {amount} compared to last month."
    ]
    
    # Extract categories and total spending
    category_totals = {}
    for expense in request.financial_data.expenses:
        category = expense.get("category", "misc")
        amount = expense.get("amount", 0)
        if category in category_totals:
            category_totals[category] += amount
        else:
            category_totals[category] = amount
    
    # Find highest spending category
    highest_category = max(category_totals.items(), key=lambda x: x[1]) if category_totals else ("misc", 0)
    
    # Generate advice
    import random
    advice_template = random.choice(advice_templates)
    
    # Fill in template
    advice = advice_template.format(
        category=highest_category[0],
        amount=round(highest_category[1] * 0.2),  # 20% of highest spending
        total=highest_category[1],
        budget=round(highest_category[1] * 0.8),  # 80% of current spending
        goal_name=request.financial_data.goals[0].get("name", "savings") if request.financial_data.goals else "savings",
        percentage=random.randint(15, 30)  # Random percentage for demonstration
    )
    
    return {
        "advice": advice,
        "category_insights": [
            {"category": cat, "amount": amt, "percentage": round(amt / sum(category_totals.values()) * 100) if sum(category_totals.values()) > 0 else 0}
            for cat, amt in category_totals.items()
        ]
    }

@app.get("/stock_current")
def get_stock_current(ticker: str):
    """Get current stock price for a given ticker"""
    try:
        result = stock_predictor.get_current_price(ticker)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.get("/predict_stock")
def predict_stock(ticker: str, amount: float, horizon: str = "1m"):
    """Predict future stock price and calculate potential returns"""
    try:
        result = stock_predictor.predict_stock_price(ticker, amount, horizon)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.get("/stock_info")
def get_stock_info(ticker: str):
    """Get additional stock information"""
    try:
        result = stock_predictor.get_stock_info(ticker)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.post("/upload_dataset")
async def upload_dataset(file: UploadFile = File(...), ticker: str = ""):
    """Upload CSV dataset for stock prediction"""
    try:
        # Validate file type
        if not file.filename.endswith('.csv'):
            raise HTTPException(status_code=400, detail="Only CSV files are allowed")
        
        # Read CSV content
        contents = await file.read()
        
        # Create uploads directory if it doesn't exist
        os.makedirs("uploads", exist_ok=True)
        
        # Save file
        file_path = f"uploads/{ticker}_{file.filename}" if ticker else f"uploads/{file.filename}"
        with open(file_path, "wb") as f:
            f.write(contents)
        
        # Read and validate CSV structure
        df = pd.read_csv(file_path)
        
        # Check for required columns (Date, Close at minimum)
        required_columns = ['Date', 'Close']
        missing_columns = [col for col in required_columns if col not in df.columns]
        
        if missing_columns:
            os.remove(file_path)  # Clean up invalid file
            raise HTTPException(
                status_code=400, 
                detail=f"CSV must contain columns: {required_columns}. Missing: {missing_columns}"
            )
        
        # Update stock predictor with new dataset
        stock_predictor.load_custom_dataset(ticker or file.filename.replace('.csv', ''), file_path)
        
        return {
            "message": "Dataset uploaded successfully",
            "ticker": ticker or file.filename.replace('.csv', ''),
            "rows": len(df),
            "columns": list(df.columns),
            "file_path": file_path
        }
        
    except pd.errors.EmptyDataError:
        raise HTTPException(status_code=400, detail="CSV file is empty")
    except pd.errors.ParserError:
        raise HTTPException(status_code=400, detail="Invalid CSV format")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

@app.get("/list_datasets")
def list_datasets():
    """List all uploaded datasets"""
    try:
        uploads_dir = "uploads"
        if not os.path.exists(uploads_dir):
            return {"datasets": []}
        
        datasets = []
        for filename in os.listdir(uploads_dir):
            if filename.endswith('.csv'):
                file_path = os.path.join(uploads_dir, filename)
                try:
                    df = pd.read_csv(file_path)
                    datasets.append({
                        "filename": filename,
                        "ticker": filename.split('_')[0] if '_' in filename else filename.replace('.csv', ''),
                        "rows": len(df),
                        "columns": list(df.columns),
                        "date_range": {
                            "start": df['Date'].min() if 'Date' in df.columns else None,
                            "end": df['Date'].max() if 'Date' in df.columns else None
                        }
                    })
                except Exception as e:
                    continue
        
        return {"datasets": datasets}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing datasets: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)