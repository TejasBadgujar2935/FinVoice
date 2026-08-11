import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './VoiceInput.css';

const VoiceInput = ({ onExpenseAdded }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedExpense, setParsedExpense] = useState(null);
  const [error, setError] = useState('');
  const [recognition, setRecognition] = useState(null);

  // Initialize speech recognition
  useEffect(() => {
    // Check if browser supports speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        parseExpense(text);
      };
      
      recognitionInstance.onerror = (event) => {
        setError(`Speech recognition error: ${event.error}`);
        setIsListening(false);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(recognitionInstance);
    } else {
      setError('Speech recognition is not supported in this browser.');
    }
    
    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, []);

  // Start/stop listening
  const toggleListening = () => {
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setError('');
      setTranscript('');
      setParsedExpense(null);
      recognition.start();
      setIsListening(true);
    }
  };

  // Parse expense using backend API
  const parseExpense = async (text) => {
    try {
      // First try the ML service
      let response;
      try {
        response = await axios.post('http://localhost:8000/parse-voice-input', { text });
        console.log('ML service response:', response.data);
      } catch (mlError) {
        console.log('ML service not available, trying backend...');
        // If ML service is not available, fallback to backend
        try {
        response = await axios.post('http://localhost:5000/api/expenses/parse-voice', { text });
          console.log('Backend response:', response.data);
        } catch (backendError) {
          console.log('Backend not available, using fallback parsing...');
          throw new Error('Both services unavailable');
        }
      }
      
      const { description, amount, category } = response.data;
      
      if (!amount) {
        setError('Could not detect an amount in your voice input. Please try again.');
        return;
      }
      
      setParsedExpense({ description, amount, category });
      setError(''); // Clear any previous errors
    } catch (error) {
      console.error('Error parsing expense:', error);
      
      // Enhanced fallback parsing if both services fail
      const fallbackResult = parseExpenseFallback(text);
      
      if (fallbackResult) {
        setParsedExpense(fallbackResult);
        setError(''); // Clear any previous errors
      } else {
        setError('Failed to parse expense. Please try again with a format like "Add dinner 300".');
      }
    }
  };

  // Enhanced fallback parsing function
  const parseExpenseFallback = (text) => {
      const words = text.toLowerCase().split(' ');
      let amount = null;
      let description = '';
    let category = 'misc';
    
    // Look for "add" command
    if (words.includes('add') && words.length >= 3) {
      const addIndex = words.indexOf('add');
      
      // Extract description (everything between "add" and the amount)
      const descriptionWords = words.slice(addIndex + 1, -1);
      description = descriptionWords.join(' ');
      
      // Extract amount (last word)
      const lastWord = words[words.length - 1];
      amount = parseFloat(lastWord);
      
      // If last word is not a number, try second to last
      if (isNaN(amount) && words.length >= 4) {
        const secondLastWord = words[words.length - 2];
        amount = parseFloat(secondLastWord);
        if (!isNaN(amount)) {
          description = words.slice(addIndex + 1, -2).join(' ');
        }
      }
    }
    
    // If "add" not found, try other patterns
    if (!amount) {
      // Look for amount at the end
      for (let i = words.length - 1; i >= 0; i--) {
        const num = parseFloat(words[i]);
        if (!isNaN(num) && num > 0) {
          amount = num;
          description = words.slice(0, i).join(' ');
          break;
        }
      }
    }
    
    // Determine category based on description
    if (description) {
      const desc = description.toLowerCase();
      if (['dinner', 'lunch', 'breakfast', 'food', 'groceries', 'restaurant'].some(word => desc.includes(word))) {
        category = 'food';
      } else if (['taxi', 'uber', 'bus', 'train', 'flight', 'travel'].some(word => desc.includes(word))) {
        category = 'travel';
      } else if (['netflix', 'movie', 'concert', 'show', 'game', 'entertainment'].some(word => desc.includes(word))) {
        category = 'entertainment';
      } else if (['bill', 'electricity', 'water', 'gas', 'internet', 'phone'].some(word => desc.includes(word))) {
        category = 'bills';
      } else if (['clothes', 'shoes', 'electronics', 'shopping'].some(word => desc.includes(word))) {
        category = 'shopping';
      }
    }
    
    if (amount && description) {
      return {
        description: description.charAt(0).toUpperCase() + description.slice(1),
        amount,
        category
      };
    }
    
    return null;
  };

  // Save the expense
  const saveExpense = async () => {
    if (!parsedExpense) return;
    
    try {
      const response = await axios.post('http://localhost:5000/api/expenses', parsedExpense);
      
      if (response.status === 201) {
        // Clear the form
        setTranscript('');
        setParsedExpense(null);
        
        // Notify parent component
        if (onExpenseAdded) {
          onExpenseAdded(response.data);
        }
      }
    } catch (error) {
      console.error('Error saving expense:', error);
      setError('Failed to save expense. Please try again.');
    }
  };

  // Simulate voice input for demo purposes
  const simulateVoiceInput = (text) => {
    setTranscript(text);
    parseExpense(text);
  };

  return (
    <div className="voice-input-container">
      <h2>Voice Expense Logger</h2>
      
      <div className="voice-controls">
        <button 
          className={`voice-button ${isListening ? 'listening' : ''}`}
          onClick={toggleListening}
        >
          {isListening ? 'Stop' : 'Start'} Voice Input
        </button>
        
        <div className="demo-buttons">
          <p>Demo: Try these examples</p>
          <button onClick={() => simulateVoiceInput('Add dinner 300')}>
            "Add dinner 300"
          </button>
          <button onClick={() => simulateVoiceInput('Add taxi 150')}>
            "Add taxi 150"
          </button>
          <button onClick={() => simulateVoiceInput('Add netflix 199')}>
            "Add netflix 199"
          </button>
        </div>
      </div>
      
      {transcript && (
        <div className="transcript">
          <p><strong>You said:</strong> {transcript}</p>
        </div>
      )}
      
      {error && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}
      
      {parsedExpense && (
        <div className="parsed-expense">
          <h3>Parsed Expense</h3>
          <div className="expense-details">
            <p><strong>Description:</strong> {parsedExpense.description}</p>
            <p><strong>Amount:</strong> ₹{parsedExpense.amount}</p>
            <p><strong>Category:</strong> {parsedExpense.category}</p>
          </div>
          <button className="save-button" onClick={saveExpense}>
            Save Expense
          </button>
        </div>
      )}
    </div>
  );
};

export default VoiceInput;