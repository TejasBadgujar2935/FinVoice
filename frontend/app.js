// Global variables
let expenses = [
    { description: "Dinner", category: "Food", amount: 300, date: "2023-08-20" },
    { description: "Uber", category: "Travel", amount: 150, date: "2023-08-19" },
    { description: "Movie tickets", category: "Entertainment", amount: 500, date: "2023-08-18" },
    { description: "Groceries", category: "Food", amount: 1200, date: "2023-08-17" }
];

let goals = [
    { name: "Save for Car", amount: 500000, timeframe: 24, progress: 35 }
];

// Navigation
document.addEventListener('DOMContentLoaded', function() {
    // Set up navigation
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            
            // Hide all pages
            pages.forEach(page => {
                page.classList.remove('active');
            });
            
            // Show target page
            document.getElementById(targetId).classList.add('active');
            
            // Update active nav link
            navLinks.forEach(navLink => {
                navLink.classList.remove('active');
            });
            this.classList.add('active');
        });
    });

    // Initialize the app
    initializeExpenseLogger();
    initializeDashboard();
    initializeAdvisor();
    initializeGoals();
    initializeSettings();
});

// Voice Input and Expense Logging
function initializeExpenseLogger() {
    const recordButton = document.getElementById('recordButton');
    const recordingStatus = document.getElementById('recordingStatus');
    const transcriptResult = document.getElementById('transcriptResult');
    const expenseForm = document.getElementById('expenseForm');
    const recentExpenses = document.getElementById('recentExpenses');

    // Display recent expenses
    updateRecentExpenses();

    // Simulate voice recording
    recordButton.addEventListener('click', function() {
        // Toggle recording state
        if (recordButton.classList.contains('recording')) {
            // Stop recording
            recordButton.classList.remove('recording', 'btn-danger');
            recordButton.classList.add('btn-primary');
            recordingStatus.textContent = 'Processing...';
            
            // Simulate speech recognition result
            setTimeout(() => {
                const fakeTranscript = "Add dinner 300";
                transcriptResult.textContent = fakeTranscript;
                recordingStatus.textContent = 'Tap to speak';
                
                // Process the transcript
                processVoiceInput(fakeTranscript);
            }, 1500);
        } else {
            // Start recording
            recordButton.classList.remove('btn-primary');
            recordButton.classList.add('recording', 'btn-danger');
            recordingStatus.textContent = 'Listening...';
            transcriptResult.textContent = '';
        }
    });

    // Manual expense form
    expenseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const description = document.getElementById('expenseDescription').value;
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const category = document.getElementById('expenseCategory').value;
        
        addExpense(description, category, amount);
        
        // Reset form
        expenseForm.reset();
    });
}

function processVoiceInput(transcript) {
    // Simple NLP to extract expense details
    const words = transcript.toLowerCase().split(' ');
    
    if (words.includes('add')) {
        // Extract description and amount
        const addIndex = words.indexOf('add');
        
        if (addIndex !== -1 && words.length > addIndex + 2) {
            const description = words[addIndex + 1];
            const amount = parseFloat(words[addIndex + 2]);
            
            if (!isNaN(amount)) {
                // Determine category based on description
                const category = getCategoryFromDescription(description);
                
                // Add the expense
                addExpense(description, category, amount);
            }
        }
    }
}

function getCategoryFromDescription(description) {
    // Simple categorization based on keywords
    const categories = {
        'food': ['dinner', 'lunch', 'breakfast', 'groceries', 'restaurant', 'food'],
        'travel': ['uber', 'taxi', 'bus', 'train', 'flight', 'travel'],
        'entertainment': ['movie', 'concert', 'show', 'game', 'entertainment'],
        'bills': ['electricity', 'water', 'gas', 'internet', 'phone', 'bill'],
        'shopping': ['clothes', 'shoes', 'electronics', 'shopping']
    };
    
    for (const [category, keywords] of Object.entries(categories)) {
        if (keywords.some(keyword => description.toLowerCase().includes(keyword))) {
            return category.charAt(0).toUpperCase() + category.slice(1);
        }
    }
    
    return 'Other';
}

function addExpense(description, category, amount) {
    const today = new Date();
    const dateString = today.toISOString().split('T')[0];
    
    const newExpense = {
        description: description.charAt(0).toUpperCase() + description.slice(1),
        category: category,
        amount: amount,
        date: dateString
    };
    
    // Add to expenses array
    expenses.unshift(newExpense);
    
    // Update UI
    updateRecentExpenses();
    updateDashboard();
    
    // Show success message
    alert(`Expense added: ${newExpense.description} - ₹${newExpense.amount}`);
}

function updateRecentExpenses() {
    const recentExpenses = document.getElementById('recentExpenses');
    recentExpenses.innerHTML = '';
    
    expenses.slice(0, 5).forEach(expense => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${expense.description}</td>
            <td>${expense.category}</td>
            <td>₹${expense.amount}</td>
            <td>${expense.date}</td>
        `;
        recentExpenses.appendChild(row);
    });
}

// Dashboard Charts and Visualizations
function initializeDashboard() {
    updateDashboard();
}

function updateDashboard() {
    // Update summary numbers
    document.getElementById('totalBalance').textContent = '25,000';
    document.getElementById('monthlyIncome').textContent = '45,000';
    
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    document.getElementById('monthlyExpenses').textContent = totalExpenses.toLocaleString();
    
    const savingsRate = Math.round((45000 - totalExpenses) / 45000 * 100);
    document.getElementById('savingsRate').textContent = savingsRate;
    
    // Create charts
    createSpendingChart();
    createMonthlyChart();
    createSavingsChart();
}

function createSpendingChart() {
    const ctx = document.getElementById('spendingChart').getContext('2d');
    
    // Calculate category totals
    const categoryTotals = {};
    expenses.forEach(expense => {
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }
        categoryTotals[expense.category] += expense.amount;
    });
    
    // Create chart data
    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);
    const colors = generateColors(categories.length);
    
    // Create pie chart
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categories,
            datasets: [{
                data: amounts,
                backgroundColor: colors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function createMonthlyChart() {
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    
    // Sample data for monthly comparison
    const months = ['May', 'June', 'July', 'August'];
    const expenseData = [28000, 30000, 27000, 32000];
    
    // Create bar chart
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{
                label: 'Monthly Expenses',
                data: expenseData,
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function createSavingsChart() {
    const ctx = document.getElementById('savingsChart').getContext('2d');
    
    // Sample data for savings vs spending
    const months = ['May', 'June', 'July', 'August'];
    const savingsData = [15000, 12000, 18000, 13000];
    const spendingData = [28000, 30000, 27000, 32000];
    
    // Create line chart
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Savings',
                    data: savingsData,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    backgroundColor: 'rgba(75, 192, 192, 0.2)',
                    tension: 0.1,
                    fill: true
                },
                {
                    label: 'Spending',
                    data: spendingData,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    tension: 0.1,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// AI Advisor Chatbot
function initializeAdvisor() {
    const chatMessages = document.getElementById('chatMessages');
    const userMessage = document.getElementById('userMessage');
    const sendMessage = document.getElementById('sendMessage');
    const voiceInput = document.getElementById('voiceInput');
    
    sendMessage.addEventListener('click', function() {
        const message = userMessage.value.trim();
        if (message) {
            // Add user message to chat
            addMessageToChat('user', message);
            
            // Clear input
            userMessage.value = '';
            
            // Get AI response
            getAIResponse(message);
        }
    });
    
    userMessage.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage.click();
        }
    });
    
    voiceInput.addEventListener('click', function() {
        // Simulate voice input for advisor
        setTimeout(() => {
            const fakeVoiceInput = "How can I save more money?";
            userMessage.value = fakeVoiceInput;
            sendMessage.click();
        }, 1500);
    });
}

function addMessageToChat(sender, content) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', sender);
    
    const messageContent = document.createElement('div');
    messageContent.classList.add('message-content');
    messageContent.textContent = content;
    
    messageDiv.appendChild(messageContent);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getAIResponse(message) {
    // Simulate AI thinking
    setTimeout(() => {
        let response;
        
        // Simple rule-based responses
        if (message.toLowerCase().includes('save') || message.toLowerCase().includes('saving')) {
            response = "Based on your spending patterns, I recommend reducing your dining expenses by 10%. This could save you approximately ₹500 per month, which you can redirect to your savings.";
        } else if (message.toLowerCase().includes('invest')) {
            response = "With your current savings rate, you could invest ₹2,000 monthly in a SIP. This could help you achieve your car goal in about 2 years, assuming an annual return of 12%.";
        } else if (message.toLowerCase().includes('budget')) {
            response = "Looking at your expenses, I suggest a 50-30-20 budget: 50% for necessities, 30% for wants, and 20% for savings and debt repayment. Currently, you're spending about 35% on wants, which could be optimized.";
        } else if (message.toLowerCase().includes('goal') || message.toLowerCase().includes('car')) {
            response = "For your car goal of ₹5,00,000, you'll need to save approximately ₹14,583 per month to reach it in 2 years without investment. With investments, you could reduce this to about ₹12,000 monthly.";
        } else {
            response = "I've analyzed your financial situation. Your current savings rate is 28%, which is good. To improve further, consider reviewing your Food and Entertainment expenses, which make up 45% of your total spending.";
        }
        
        // Add AI response to chat
        addMessageToChat('bot', response);
    }, 1500);
}

// Goals Planner
function initializeGoals() {
    const goalForm = document.getElementById('goalForm');
    const goalsList = document.getElementById('goalsList');
    
    goalForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('goalName').value;
        const amount = parseFloat(document.getElementById('goalAmount').value);
        const timeframe = parseInt(document.getElementById('goalTimeframe').value);
        
        addGoal(name, amount, timeframe);
        
        // Reset form
        goalForm.reset();
    });
    
    // Display existing goals
    updateGoalsList();
}

function addGoal(name, amount, timeframe) {
    const newGoal = {
        name: name,
        amount: amount,
        timeframe: timeframe,
        progress: 0
    };
    
    // Add to goals array
    goals.push(newGoal);
    
    // Update UI
    updateGoalsList();
    
    // Show success message
    alert(`Goal added: ${newGoal.name} - ₹${newGoal.amount}`);
}

function updateGoalsList() {
    const goalsList = document.getElementById('goalsList');
    goalsList.innerHTML = '';
    
    goals.forEach(goal => {
        const monthlyContribution = Math.round(goal.amount / goal.timeframe);
        
        const goalItem = document.createElement('div');
        goalItem.classList.add('goal-item');
        goalItem.innerHTML = `
            <div class="goal-info">
                <h4>${goal.name}</h4>
                <p>Target: ₹${goal.amount.toLocaleString()} | Timeframe: ${goal.timeframe} months</p>
                <div class="progress">
                    <div class="progress-bar" role="progressbar" style="width: ${goal.progress}%;" 
                         aria-valuenow="${goal.progress}" aria-valuemin="0" aria-valuemax="100">${goal.progress}%</div>
                </div>
                <p class="mt-2">Monthly contribution needed: ₹${monthlyContribution.toLocaleString()}</p>
            </div>
            <div class="goal-actions">
                <button class="btn btn-sm btn-primary">Update</button>
                <button class="btn btn-sm btn-danger">Delete</button>
            </div>
        `;
        goalsList.appendChild(goalItem);
    });
}

// Settings
function initializeSettings() {
    const profileForm = document.getElementById('profileForm');
    const addCategory = document.getElementById('addCategory');
    
    profileForm.addEventListener('submit', function(e) {
        e.preventDefault();
        alert('Profile settings saved!');
    });
    
    addCategory.addEventListener('click', function() {
        const newCategory = document.getElementById('newCategory').value.trim();
        if (newCategory) {
            addNewCategory(newCategory);
            document.getElementById('newCategory').value = '';
        }
    });
}

function addNewCategory(categoryName) {
    const categoryList = document.getElementById('categoryList');
    const categoryItem = document.createElement('div');
    categoryItem.classList.add('category-item');
    categoryItem.innerHTML = `
        <span>${categoryName}</span>
        <div class="category-actions">
            <button class="btn btn-sm btn-outline-primary">Edit</button>
            <button class="btn btn-sm btn-outline-danger">Delete</button>
        </div>
    `;
    categoryList.appendChild(categoryItem);
}

// Utility Functions
function generateColors(count) {
    const colors = [
        'rgba(255, 99, 132, 0.7)',
        'rgba(54, 162, 235, 0.7)',
        'rgba(255, 206, 86, 0.7)',
        'rgba(75, 192, 192, 0.7)',
        'rgba(153, 102, 255, 0.7)',
        'rgba(255, 159, 64, 0.7)',
        'rgba(199, 199, 199, 0.7)',
        'rgba(83, 102, 255, 0.7)',
        'rgba(40, 159, 64, 0.7)',
        'rgba(210, 199, 199, 0.7)'
    ];
    
    // If we need more colors than available, generate random ones
    if (count > colors.length) {
        for (let i = colors.length; i < count; i++) {
            const r = Math.floor(Math.random() * 255);
            const g = Math.floor(Math.random() * 255);
            const b = Math.floor(Math.random() * 255);
            colors.push(`rgba(${r}, ${g}, ${b}, 0.7)`);
        }
    }
    
    return colors.slice(0, count);
}