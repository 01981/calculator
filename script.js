// ============================================
// STATE MANAGEMENT
// ============================================

const state = {
    darkMode: localStorage.getItem('darkMode') === 'true',
    amortizationData: [],
    chartData: null
};

// ============================================
// DOM REFS
// ============================================

const loanAmount = document.getElementById('loanAmount');
const loanRange = document.getElementById('loanRange');
const interestRate = document.getElementById('interestRate');
const interestRange = document.getElementById('interestRange');
const loanTerm = document.getElementById('loanTerm');
const termRange = document.getElementById('termRange');
const paymentFrequency = document.getElementById('paymentFrequency');
const calculateBtn = document.getElementById('calculateBtn');
const darkModeToggle = document.getElementById('darkModeToggle');

const monthlyPayment = document.getElementById('monthlyPayment');
const totalPayment = document.getElementById('totalPayment');
const totalInterest = document.getElementById('totalInterest');
const displayAPR = document.getElementById('displayAPR');
const principalBar = document.getElementById('principalBar');
const interestBar = document.getElementById('interestBar');
const principalLabel = document.getElementById('principalLabel');
const interestLabel = document.getElementById('interestLabel');
const amortizationBody = document.getElementById('amortizationBody');
const toggleTableBtn = document.getElementById('toggleTableBtn');
const amortizationTable = document.getElementById('amortizationTable');

// ============================================
// SYNC INPUTS
// ============================================

// Loan Amount
loanAmount.addEventListener('input', () => {
    let val = parseFloat(loanAmount.value) || 0;
    if (val < 1000) val = 1000;
    if (val > 1000000) val = 1000000;
    loanRange.value = val;
    calculateLoan();
});

loanRange.addEventListener('input', () => {
    loanAmount.value = parseFloat(loanRange.value);
    calculateLoan();
});

// Interest Rate
interestRate.addEventListener('input', () => {
    let val = parseFloat(interestRate.value) || 0;
    if (val < 1) val = 1;
    if (val > 30) val = 30;
    interestRange.value = val;
    calculateLoan();
});

interestRange.addEventListener('input', () => {
    interestRate.value = parseFloat(interestRange.value);
    calculateLoan();
});

// Loan Term
loanTerm.addEventListener('input', () => {
    let val = parseInt(loanTerm.value) || 1;
    if (val < 1) val = 1;
    if (val > 30) val = 30;
    termRange.value = val;
    calculateLoan();
});

termRange.addEventListener('input', () => {
    loanTerm.value = parseInt(termRange.value);
    calculateLoan();
});

// Payment Frequency
paymentFrequency.addEventListener('change', calculateLoan);

// Calculate Button
calculateBtn.addEventListener('click', calculateLoan);

// ============================================
// LOAN CALCULATION
// ============================================

function calculateLoan() {
    const principal = parseFloat(loanAmount.value) || 0;
    const annualRate = parseFloat(interestRate.value) || 0;
    const years = parseInt(loanTerm.value) || 1;
    const frequency = paymentFrequency.value;

    // Convert to monthly rate and periods
    const monthlyRate = annualRate / 100 / 12;
    const totalMonths = years * 12;

    // Calculate monthly payment
    let monthlyPaymentAmount;
    if (monthlyRate === 0) {
        monthlyPaymentAmount = principal / totalMonths;
    } else {
        monthlyPaymentAmount = principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths) / 
                              (Math.pow(1 + monthlyRate, totalMonths) - 1);
    }

    // Adjust for payment frequency
    let paymentAmount = monthlyPaymentAmount;
    let totalPayments = totalMonths;
    let frequencyLabel = 'Monthly';

    if (frequency === 'biweekly') {
        paymentAmount = monthlyPaymentAmount / 2;
        totalPayments = totalMonths * 2;
        frequencyLabel = 'Bi-Weekly';
    } else if (frequency === 'weekly') {
        paymentAmount = monthlyPaymentAmount / 4.33;
        totalPayments = Math.round(totalMonths * 4.33);
        frequencyLabel = 'Weekly';
    }

    // Calculate totals
    const totalPaid = paymentAmount * totalPayments;
    const totalInterestPaid = totalPaid - principal;

    // Display results
    monthlyPayment.textContent = `$${formatCurrency(paymentAmount)}`;
    totalPayment.textContent = `$${formatCurrency(totalPaid)}`;
    totalInterest.textContent = `$${formatCurrency(totalInterestPaid)}`;
    displayAPR.textContent = `${annualRate.toFixed(2)}%`;

    // Update chart
    const principalPercent = (principal / totalPaid) * 100;
    const interestPercent = (totalInterestPaid / totalPaid) * 100;

    principalBar.style.width = `${principalPercent}%`;
    interestBar.style.width = `${interestPercent}%`;
    principalLabel.textContent = `$${formatCurrency(principal)}`;
    interestLabel.textContent = `$${formatCurrency(totalInterestPaid)}`;

    // Generate amortization schedule
    generateAmortization(principal, monthlyRate, totalMonths, paymentAmount, frequency);
}

// ============================================
// AMORTIZATION SCHEDULE
// ============================================

function generateAmortization(principal, monthlyRate, totalMonths, paymentAmount, frequency) {
    const rows = [];
    let balance = principal;
    let paymentNumber = 1;

    while (balance > 0 && paymentNumber <= totalMonths) {
        const interest = balance * monthlyRate;
        let principalPaid = paymentAmount - interest;

        if (principalPaid > balance) {
            principalPaid = balance;
        }

        balance -= principalPaid;

        rows.push({
            payment: paymentNumber,
            paymentAmount: paymentAmount,
            principal: principalPaid,
            interest: interest,
            balance: Math.max(0, balance)
        });

        paymentNumber++;
    }

    state.amortizationData = rows;
    renderAmortization(rows);
}

function renderAmortization(rows) {
    if (rows.length === 0) {
        amortizationBody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--text-muted);">No data available</td></tr>';
        return;
    }

    amortizationBody.innerHTML = rows.map((row, index) => `
        <tr>
            <td>${row.payment}</td>
            <td>$${formatCurrency(row.paymentAmount)}</td>
            <td>$${formatCurrency(row.principal)}</td>
            <td>$${formatCurrency(row.interest)}</td>
            <td>$${formatCurrency(row.balance)}</td>
        </tr>
    `).join('');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatCurrency(value) {
    return value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// ============================================
// TABLE TOGGLE
// ============================================

toggleTableBtn.addEventListener('click', () => {
    if (amortizationTable.style.display === 'none') {
        amortizationTable.style.display = 'block';
        toggleTableBtn.innerHTML = '<i class="fas fa-chevron-up"></i> Hide';
    } else {
        amortizationTable.style.display = 'none';
        toggleTableBtn.innerHTML = '<i class="fas fa-chevron-down"></i> Show';
    }
});

// ============================================
// DARK MODE TOGGLE
// ============================================

function toggleDarkMode() {
    state.darkMode = !state.darkMode;
    document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');
    darkModeToggle.innerHTML = `<i class="fas ${state.darkMode ? 'fa-sun' : 'fa-moon'}"></i>`;
    localStorage.setItem('darkMode', state.darkMode);
}

darkModeToggle.addEventListener('click', toggleDarkMode);

// ============================================
// RESET ALL
// ============================================

function resetAll() {
    loanAmount.value = '10000';
    loanRange.value = '10000';
    interestRate.value = '8';
    interestRange.value = '8';
    loanTerm.value = '5';
    termRange.value = '5';
    paymentFrequency.value = 'monthly';
    calculateLoan();
    amortizationTable.style.display = 'none';
    toggleTableBtn.innerHTML = '<i class="fas fa-chevron-down"></i> Show';
}

// ============================================
// DOWNLOAD REPORT
// ============================================

function downloadReport() {
    const reportContent = `
        LOAN REPORT
        ===========
        Date: ${new Date().toLocaleDateString()}
        
        LOAN DETAILS
        ------------
        Loan Amount: $${formatCurrency(parseFloat(loanAmount.value))}
        Interest Rate: ${interestRate.value}%
        Loan Term: ${loanTerm.value} years
        Payment Frequency: ${paymentFrequency.value}
        
        SUMMARY
        -------
        ${paymentFrequency.value} Payment: $${monthlyPayment.textContent}
        Total Payment: $${totalPayment.textContent}
        Total Interest: $${totalInterest.textContent}
        APR: ${displayAPR.textContent}
        
        PAYMENT BREAKDOWN
        -----------------
        Principal: $${formatCurrency(parseFloat(loanAmount.value))}
        Interest: $${totalInterest.textContent}
        
        AMORTIZATION SCHEDULE
        ---------------------
        #  Payment    Principal   Interest    Balance
        ${state.amortizationData.map(row => 
            `${String(row.payment).padStart(3)}  $${formatCurrency(row.paymentAmount).padStart(10)}  $${formatCurrency(row.principal).padStart(10)}  $${formatCurrency(row.interest).padStart(10)}  $${formatCurrency(row.balance).padStart(10)}`
        ).join('\n')}
    `;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Loan_Report_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// ============================================
// PRINT REPORT
// ============================================

function printReport() {
    window.print();
}

// ============================================
// INITIALIZATION
// ============================================

// Initialize dark mode
if (state.darkMode) {
    document.documentElement.setAttribute('data-theme', 'dark');
    darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
} else {
    document.documentElement.setAttribute('data-theme', 'light');
    darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
}

// Initial calculation
calculateLoan();

console.log('🏦 Smart Loan Calculator loaded successfully!');
console.log('💡 Features:');
console.log('  - Real-time calculations');
console.log('  - Amortization schedule');
console.log('  - Visual payment breakdown');
console.log('  - Dark/Light mode');
console.log('  - Export report');
console.log('  - Print functionality');