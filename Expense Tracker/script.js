let budget = 0;
let expenses = [];

document.getElementById('expenseForm').addEventListener('submit', addExpense);

function loadData() {
    const savedBudget = localStorage.getItem('budget');
    const savedExpenses = localStorage.getItem('expenses');
    
    if (savedBudget) {
        budget = parseFloat(savedBudget);
    }
    
    if (savedExpenses) {
        expenses = JSON.parse(savedExpenses);
    }
    
    updateDisplay();
}

function saveData() {
    localStorage.setItem('budget', budget);
    localStorage.setItem('expenses', JSON.stringify(expenses));
}

function setBudget() {
    const budgetInput = document.getElementById('budgetAmount');
    const amount = parseFloat(budgetInput.value);
    
    if (amount && amount > 0) {
        budget = amount;
        budgetInput.value = '';
        saveData();
        updateDisplay();
    }
}

function addExpense(e) {
    e.preventDefault();
    
    const name = document.getElementById('expenseName').value;
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const category = document.getElementById('expenseCategory').value;
    
    const expense = {
        id: Date.now(),
        name,
        amount,
        category,
        date: new Date().toLocaleDateString()
    };
    
    expenses.push(expense);
    saveData();
    updateDisplay();
    
    document.getElementById('expenseForm').reset();
}

function deleteExpense(id) {
    expenses = expenses.filter(expense => expense.id !== id);
    saveData();
    updateDisplay();
}

function filterExpenses() {
    const filter = document.getElementById('filterCategory').value;
    updateDisplay(filter);
}

function clearAll() {
    if (confirm('Are you sure you want to clear all expenses?')) {
        expenses = [];
        saveData();
        updateDisplay();
    }
}

function updateDisplay(filter = 'All') {
    const totalExpense = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const balance = budget - totalExpense;
    
    document.getElementById('budgetValue') = '₹' + budget.toFixed(2);
    document.getElementById('expenseValue').textContent = '₹' + totalExpense.toFixed(2);
    document.getElementById('balanceValue').textContent = '₹' + balance.toFixed(2);
    
    const warningDiv = document.querySelector('.warning');
    if (warningDiv) warningDiv.remove();
    
    if (budget > 0 && totalExpense > budget * 0.8) {
        const warning = document.createElement('div');
        warning.className = 'warning';
        warning.textContent = totalExpense > budget 
            ? '⚠️ Budget Exceeded!' 
            : '⚠️ Warning: 80% of budget used!';
        document.querySelector('.filter-section').before(warning);
    }
    
    const expenseList = document.getElementById('expenseList');
    const filteredExpenses = filter === 'All' 
        ? expenses 
        : expenses.filter(expense => expense.category === filter);
    
    if (filteredExpenses.length === 0) {
        expenseList.innerHTML = '<div class="empty-state">No expenses yet. Start tracking!</div>';
        return;
    }
    
    expenseList.innerHTML = filteredExpenses.map(expense => `
        <div class="expense-item">
            <div class="expense-info">
                <div class="expense-name">${expense.name}</div>
                <div class="expense-details">
                    <span class="expense-category">${expense.category}</span>
                    <span>${expense.date}</span>
                </div>
            </div>
            <span class="expense-amount">₹${expense.amount.toFixed(2)}</span>
            <button class="delete-btn" onclick="deleteExpense(${expense.id})">Delete</button>
        </div>
    `).join('');
}

loadData();
