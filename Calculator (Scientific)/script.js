let display = document.getElementById('display');
let historyDisplay = document.getElementById('history');
let historyList = document.getElementById('historyList');
let memIndicator = document.getElementById('memIndicator');

let currentValue = '0';
let memory = 0;
let historyData = [];

function updateDisplay() {
    display.value = currentValue;
}

function appendValue(value) {
    if (currentValue === '0' || currentValue === 'Error') {
        currentValue = value;
    } else {
        currentValue += value;
    }
    updateDisplay();
}

function appendOperator(op) {
    const lastChar = currentValue.slice(-1);
    if (['+', '-', '*', '/', '^'].includes(lastChar)) {
        currentValue = currentValue.slice(0, -1) + op;
    } else {
        currentValue += op;
    }
    updateDisplay();
}

function clearAll() {
    currentValue = '0';
    historyDisplay.textContent = '';
    updateDisplay();
}

function clearEntry() {
    currentValue = '0';
    updateDisplay();
}

function backspace() {
    if (currentValue.length > 1) {
        currentValue = currentValue.slice(0, -1);
    } else {
        currentValue = '0';
    }
    updateDisplay();
}

function calculate(func) {
    try {
        let value = parseFloat(evaluateExpression(false));
        let result;
        
        switch(func) {
            case 'sin':
                result = Math.sin(value * Math.PI / 180);
                break;
            case 'cos':
                result = Math.cos(value * Math.PI / 180);
                break;
            case 'tan':
                result = Math.tan(value * Math.PI / 180);
                break;
            case 'log':
                result = Math.log10(value);
                break;
            case 'ln':
                result = Math.log(value);
                break;
            case 'sqrt':
                result = Math.sqrt(value);
                break;
            case 'factorial':
                result = factorial(value);
                break;
        }
        
        historyDisplay.textContent = `${func}(${value})`;
        currentValue = result.toString();
        updateDisplay();
    } catch(e) {
        currentValue = 'Error';
        updateDisplay();
    }
}

function factorial(n) {
    if (n < 0 || !Number.isInteger(n)) return NaN;
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

function evaluateExpression(addToHistory = true) {
    try {
        let expression = currentValue
            .replace(/π/g, Math.PI)
            .replace(/e/g, Math.E)
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/−/g, '-')
            .replace(/\^/g, '**');
        
        if (addToHistory) {
            historyDisplay.textContent = currentValue;
        }
        
        let result = eval(expression);
        
        if (!isFinite(result)) {
            throw new Error('Invalid calculation');
        }
        
        result = Math.round(result * 1000000000) / 1000000000;
        
        if (addToHistory) {
            addToHistoryList(currentValue, result);
            currentValue = result.toString();
            updateDisplay();
        }
        
        return result;
    } catch(e) {
        if (addToHistory) {
            currentValue = 'Error';
            updateDisplay();
        }
        return 0;
    }
}

function addToHistoryList(expr, result) {
    historyData.unshift({ expression: expr, result: result });
    if (historyData.length > 10) historyData.pop();
    
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `<span class="expression">${expr}</span><span class="result">= ${result}</span>`;
    item.onclick = () => {
        currentValue = result.toString();
        updateDisplay();
    };
    
    historyList.insertBefore(item, historyList.firstChild);
    if (historyList.children.length > 10) {
        historyList.removeChild(historyList.lastChild);
    }
}

function clearHistory() {
    historyData = [];
    historyList.innerHTML = '';
}

function memoryClear() {
    memory = 0;
    memIndicator.textContent = '';
}

function memoryRecall() {
    currentValue = memory.toString();
    updateDisplay();
}

function memoryAdd() {
    try {
        memory += parseFloat(currentValue);
        memIndicator.textContent = 'M';
    } catch(e) {}
}

function memorySubtract() {
    try {
        memory -= parseFloat(currentValue);
        memIndicator.textContent = 'M';
    } catch(e) {}
}

document.addEventListener('keydown', (e) => {
    e.preventDefault();
    
    if (e.key >= '0' && e.key <= '9') {
        appendValue(e.key);
    } else if (e.key === '.') {
        appendValue('.');
    } else if (e.key === '+') {
        appendOperator('+');
    } else if (e.key === '-') {
        appendOperator('-');
    } else if (e.key === '*') {
        appendOperator('*');
    } else if (e.key === '/') {
        appendOperator('/');
    } else if (e.key === '^') {
        appendOperator('^');
    } else if (e.key === '%') {
        appendValue('%');
    } else if (e.key === '(') {
        appendValue('(');
    } else if (e.key === ')') {
        appendValue(')');
    } else if (e.key === 'Enter' || e.key === '=') {
        evaluateExpression();
    } else if (e.key === 'Backspace') {
        backspace();
    } else if (e.key === 'Escape') {
        clearAll();
    } else if (e.key === 'Delete') {
        clearEntry();
    } else if (e.key.toLowerCase() === 'p') {
        appendValue('π');
    } else if (e.key.toLowerCase() === 'e') {
        appendValue('e');
    }
});

updateDisplay();
