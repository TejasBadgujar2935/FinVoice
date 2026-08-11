import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './Advisor.css';

// NOTE: To use this component with ChatGPT:
// 1. Create a .env file in the frontend root directory
// 2. Add your OpenAI API key as REACT_APP_OPENAI_API_KEY=your-api-key-here
// 3. Restart the development server

const Advisor = ({ expenses }) => {
  const [question, setQuestion] = useState('');
  const [advice, setAdvice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [apiKeyConfigured, setApiKeyConfigured] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [recognitionSupported, setRecognitionSupported] = useState(true);
  const recognitionRef = useRef(null);
  const synthRef = useRef(typeof window !== 'undefined' ? window.speechSynthesis : null);

  useEffect(() => {
    // Check if API key is configured
    const apiKey = process.env.REACT_APP_OPENAI_API_KEY;
    if (!apiKey || apiKey === 'your-api-key-here') {
      setApiKeyConfigured(false);
      setError('OpenAI API key not configured. Please add your API key to the .env file.');
    }
  }, []);

  // Initialize Web Speech API (SpeechRecognition)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setRecognitionSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setError('');
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      // Real-time fill into the input
      const combined = (finalTranscript || '').trim() || (interimTranscript || '').trim();
      if (combined) {
        setQuestion(combined);
      }
    };

    recognition.onerror = (event) => {
      const message = event.error === 'no-speech'
        ? "Sorry, I couldn’t catch that. Please try again."
        : event.error === 'audio-capture'
          ? 'No microphone was found. Please check your audio device.'
          : event.error === 'not-allowed'
            ? 'Microphone permission denied. Please allow access and try again.'
            : `Speech recognition error: ${event.error}`;
      setError(message);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch (_) {}
    };
  }, []);

  // Text-to-Speech for advisor responses
  useEffect(() => {
    if (!advice) return;
    const synth = synthRef.current;
    if (!synth) return;
    try {
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(advice);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.lang = 'en-US';
      synth.speak(utterance);
    } catch (_) {
      // Best-effort: ignore TTS errors
    }
  }, [advice]);

  const toggleMic = () => {
    if (!recognitionRef.current) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }
    setError('');
    try {
      if (isListening) {
        recognitionRef.current.stop();
        setIsListening(false);
      } else {
        recognitionRef.current.start();
        setIsListening(true);
      }
    } catch (e) {
      setError('Could not start the microphone. Please try again.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    // Stop listening while we fetch advice
    if (isListening && recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (_) {}
      setIsListening(false);
    }

    setLoading(true);
    setError('');
    setAdvice('');

    // Check if API key is configured
    const openaiApiKey = process.env.REACT_APP_OPENAI_API_KEY;
    if (!apiKeyConfigured || !openaiApiKey || openaiApiKey === 'your-api-key-here') {
      setError('OpenAI API key not configured. Please add your API key to the .env file.');
      setLoading(false);
      // Use fallback advice
      const fallbackAdvice = getFallbackAdvice(question.toLowerCase());
      setAdvice(fallbackAdvice);
      return;
    }

    try {
      // Import and initialize OpenAI client
      const OpenAI = await import('openai');
      const client = new OpenAI.default({ apiKey: openaiApiKey });
      
      // Call OpenAI API using the new client format
      const response = await client.responses.create({
        model: "gpt-5",
        input: `As a helpful financial advisor, provide concise, practical financial advice for this question: ${question}\nExpense Data: ${JSON.stringify(expenses || [])}`
      });

      // Extract the response from ChatGPT
      const chatGptResponse = response.output_text;
      setAdvice(chatGptResponse);
    } catch (error) {
      console.error('Error getting advice from ChatGPT:', error);
      
      // Fallback advice based on common questions
      const fallbackAdvice = getFallbackAdvice(question.toLowerCase());
      setAdvice(fallbackAdvice);
    } finally {
      setLoading(false);
    }
  };

  const getFallbackAdvice = (question) => {
    if (question.includes('save') || question.includes('saving')) {
      return "Based on your spending patterns, I recommend setting aside 20% of your income for savings. Consider creating an emergency fund first, then focus on long-term goals like retirement or investments.";
    } else if (question.includes('budget') || question.includes('spend')) {
      return "To better manage your budget, track all expenses, categorize spending, and set realistic limits for each category. Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings.";
    } else if (question.includes('invest') || question.includes('investment')) {
      return "Start with low-risk investments like index funds or mutual funds. Diversify your portfolio and consider consulting a financial advisor for personalized investment strategies.";
    } else if (question.includes('debt') || question.includes('loan')) {
      return "Focus on paying off high-interest debt first (credit cards). Consider debt consolidation or balance transfers to reduce interest rates. Create a debt payoff plan and stick to it.";
    } else {
      return "I'm here to help with your financial questions! Ask me about saving, budgeting, investing, debt management, or any other financial topics.";
    }
  };

  const quickQuestions = [
    "How can I save more money?",
    "What's the best way to budget?",
    "Should I invest my savings?",
    "How do I manage debt better?",
    "What are good financial habits?"
  ];

  return (
    <div className="advisor-container">
      <div className="advisor-header">
        <h2>🤖 AI Financial Advisor (ChatGPT Powered)</h2>
        <p>Get personalized financial advice based on your spending patterns</p>
        {!apiKeyConfigured && (
          <div className="api-key-warning">
            <p>⚠️ OpenAI API key not configured. Using fallback responses.</p>
          </div>
        )}
      </div>

      <div className="advisor-content">
        <div className="question-section">
          <h3>Ask Your Question</h3>
          <form onSubmit={handleSubmit} className="question-form">
            <div className="input-group">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask me anything about your finances... (e.g., How can I save more money?)"
                className="question-input"
                rows="4"
              />
              <button
                type="button"
                className={`mic-button ${isListening ? 'listening' : ''}`}
                onClick={toggleMic}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                title={recognitionSupported ? (isListening ? 'Stop voice input' : 'Start voice input') : 'Speech recognition not supported'}
                disabled={!recognitionSupported}
              >
                {isListening ? '⏸️' : '🎤'}
              </button>
            </div>
            <button 
              type="submit" 
              className="submit-button"
              disabled={loading || !question.trim()}
            >
              {loading ? 'Getting Advice...' : 'Get Advice'}
            </button>
          </form>

          <div className="quick-questions">
            <h4>Quick Questions</h4>
            <div className="quick-buttons">
              {quickQuestions.map((q, index) => (
                <button
                  key={index}
                  onClick={() => setQuestion(q)}
                  className="quick-button"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {advice && (
          <div className="advice-section">
            <h3>💡 Financial Advice</h3>
            <div className="advice-card">
              <div className="advice-content">
                <p>{advice}</p>
              </div>
              <div className="advice-footer">
                <span className="advice-timestamp">
                  Generated at {new Date().toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}

        <div className="tips-section">
          <h3>💡 Pro Tips</h3>
          <div className="tips-grid">
            <div className="tip-card">
              <div className="tip-icon">💰</div>
              <h4>Emergency Fund</h4>
              <p>Save 3-6 months of expenses for unexpected situations</p>
            </div>
            <div className="tip-card">
              <div className="tip-icon">📊</div>
              <h4>Track Everything</h4>
              <p>Monitor all income and expenses to identify patterns</p>
            </div>
            <div className="tip-card">
              <div className="tip-icon">🎯</div>
              <h4>Set Goals</h4>
              <p>Define clear financial goals with specific timelines</p>
            </div>
            <div className="tip-card">
              <div className="tip-icon">📈</div>
              <h4>Invest Early</h4>
              <p>Start investing early to benefit from compound growth</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Advisor;