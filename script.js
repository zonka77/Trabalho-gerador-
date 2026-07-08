// Elementos DOM
const passwordInput = document.getElementById('passwordInput');
const lengthInput = document.getElementById('length');
const lengthValue = document.getElementById('lengthValue');
const uppercaseCheckbox = document.getElementById('uppercase');
const lowercaseCheckbox = document.getElementById('lowercase');
const numbersCheckbox = document.getElementById('numbers');
const symbolsCheckbox = document.getElementById('symbols');
const excludeAmbiguousCheckbox = document.getElementById('excludeAmbiguous');
const generateBtn = document.getElementById('generateBtn');
const regenerateBtn = document.getElementById('regenerateBtn');
const copyBtn = document.getElementById('copyBtn');
const strengthFill = document.getElementById('strengthFill');
const strengthText = document.getElementById('strengthText');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// Definições de caracteres
const charSets = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

const ambiguousChars = 'il1Lo0O';
let passwordHistory = [];

// Carregar histórico do localStorage
function loadHistory() {
    const saved = localStorage.getItem('passwordHistory');
    if (saved) {
        passwordHistory = JSON.parse(saved);
        updateHistoryDisplay();
    }
}

// Salvar histórico no localStorage
function saveHistory() {
    localStorage.setItem('passwordHistory', JSON.stringify(passwordHistory));
}

// Atualizar valor do comprimento exibido
lengthInput.addEventListener('input', (e) => {
    lengthValue.textContent = e.target.value;
});

// Gerar senha
function generatePassword() {
    const length = parseInt(lengthInput.value);
    let chars = '';
    
    // Validar seleção de caracteres
    if (!uppercaseCheckbox.checked && !lowercaseCheckbox.checked && 
        !numbersCheckbox.checked && !symbolsCheckbox.checked) {
        showNotification('Selecione pelo menos um tipo de caractere!', 'error');
        return;
    }

    // Construir conjunto de caracteres
    if (uppercaseCheckbox.checked) chars += charSets.uppercase;
    if (lowercaseCheckbox.checked) chars += charSets.lowercase;
    if (numbersCheckbox.checked) chars += charSets.numbers;
    if (symbolsCheckbox.checked) chars += charSets.symbols;

    // Remover caracteres ambíguos se necessário
    if (excludeAmbiguousCheckbox.checked) {
        chars = chars.split('').filter(char => !ambiguousChars.includes(char)).join('');
    }

    // Gerar senha
    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * chars.length);
        password += chars[randomIndex];
    }

    // Atualizar interface
    passwordInput.value = password;
    updateStrengthMeter(password);
    addToHistory(password);
    showNotification('Senha gerada com sucesso!');
}

// Calcular força da senha
function calculatePasswordStrength(password) {
    let strength = 0;
    
    if (!password) return strength;

    // Comprimento
    if (password.length >= 8) strength += 20;
    if (password.length >= 12) strength += 20;
    if (password.length >= 16) strength += 10;

    // Tipos de caracteres
    if (/[a-z]/.test(password)) strength += 10;
    if (/[A-Z]/.test(password)) strength += 10;
    if (/[0-9]/.test(password)) strength += 10;
    if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) strength += 10;

    // Padrões (reduzir força se houver padrões repetidos)
    if (/(.)\1{2,}/.test(password)) strength -= 10;
    if (/abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz/i.test(password)) strength -= 10;

    return Math.max(0, Math.min(100, strength));
}

// Atualizar barra de força
function updateStrengthMeter(password) {
    const strength = calculatePasswordStrength(password);
    const percentage = strength;
    
    strengthFill.style.width = percentage + '%';

    // Definir cor e texto baseado na força
    if (percentage <= 25) {
        strengthFill.style.background = '#ef4444';
        strengthText.textContent = 'Força: Muito Fraca';
        strengthText.style.color = '#ef4444';
    } else if (percentage <= 50) {
        strengthFill.style.background = '#f59e0b';
        strengthText.textContent = 'Força: Fraca';
        strengthText.style.color = '#f59e0b';
    } else if (percentage <= 75) {
        strengthFill.style.background = '#f59e0b';
        strengthText.textContent = 'Força: Média';
        strengthText.style.color = '#f59e0b';
    } else {
        strengthFill.style.background = '#10b981';
        strengthText.textContent = 'Força: Forte';
        strengthText.style.color = '#10b981';
    }
}

// Adicionar ao histórico
function addToHistory(password) {
    // Evitar duplicatas no início do histórico
    if (passwordHistory[0] !== password) {
        passwordHistory.unshift(password);
        // Manter apenas as 10 últimas senhas
        if (passwordHistory.length > 10) {
            passwordHistory.pop();
        }
        saveHistory();
        updateHistoryDisplay();
    }
}

// Atualizar exibição do histórico
function updateHistoryDisplay() {
    if (passwordHistory.length === 0) {
        historyList.innerHTML = '<p class="empty-history">Nenhuma senha gerada ainda</p>';
        return;
    }

    historyList.innerHTML = passwordHistory.map((password, index) => `
        <div class="history-item">
            <span class="history-password">${password}</span>
            <button class="history-copy" onclick="copyFromHistory('${password}')" title="Copiar">
                📋
            </button>
        </div>
    `).join('');
}

// Copiar do histórico
function copyFromHistory(password) {
    copyToClipboard(password);
}

// Copiar para área de transferência
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Copiado para a área de transferência!');
    }).catch(err => {
        console.error('Erro ao copiar:', err);
        showNotification('Erro ao copiar', 'error');
    });
}

// Mostrar notificação
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.background = type === 'error' ? '#ef4444' : '#10b981';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Event listeners
generateBtn.addEventListener('click', generatePassword);
regenerateBtn.addEventListener('click', generatePassword);

copyBtn.addEventListener('click', () => {
    if (passwordInput.value) {
        copyToClipboard(passwordInput.value);
    }
});

clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Tem certeza que deseja limpar o histórico?')) {
        passwordHistory = [];
        saveHistory();
        updateHistoryDisplay();
        showNotification('Histórico limpo!');
    }
});

// Atualizar força ao digitar (caso o usuário edite manualmente)
passwordInput.addEventListener('input', (e) => {
    updateStrengthMeter(e.target.value);
});

// Regenerar quando mudar opções
uppercaseCheckbox.addEventListener('change', () => {
    if (passwordInput.value) generatePassword();
});
lowercaseCheckbox.addEventListener('change', () => {
    if (passwordInput.value) generatePassword();
});
numbersCheckbox.addEventListener('change', () => {
    if (passwordInput.value) generatePassword();
});
symbolsCheckbox.addEventListener('change', () => {
    if (passwordInput.value) generatePassword();
});
excludeAmbiguousCheckbox.addEventListener('change', () => {
    if (passwordInput.value) generatePassword();
});

// Inicializar
loadHistory();
