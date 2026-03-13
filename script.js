if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}

const addBtn = document.getElementById('add-btn');
const clearAllBtn = document.getElementById('clear-all');
const exportBtn = document.getElementById('export-btn');
const list = document.getElementById('list-expense');
const totalDisplay = document.getElementById('total-amount');
const budgetInput = document.getElementById('budget-limit');
const darkModeBtn = document.getElementById('dark-mode-toggle');

document.getElementById('item-date').valueAsDate = new Date();

let expenses = JSON.parse(localStorage.getItem('myExpenses')) || [];
let myChart;

darkModeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('darkMode', isDark);
    darkModeBtn.innerText = isDark ? '☀️' : '🌙';
});

if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-theme');
    darkModeBtn.innerText = '☀️';
}

function updateChart() {
    const chartWrapper = document.getElementById('chart-wrapper');
    if (expenses.length === 0) { chartWrapper.style.display = 'none'; return; }
    chartWrapper.style.display = 'block';

    const categories = ["🛒", "🚗", "🏠", "🎮", "🎁"];
    const totals = categories.map(cat => expenses.filter(e => e.category === cat).reduce((s, e) => s + e.price, 0));

    const ctx = document.getElementById('expenseChart').getContext('2d');
    if (myChart) myChart.destroy();
    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Храна', 'Транспорт', 'Сметки', 'Забавление', 'Друго'],
            datasets: [{ data: totals, backgroundColor: ['#ff6384', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff'] }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

function renderExpenses(filter = '') {
    list.innerHTML = '';
    let total = 0;
    expenses.forEach((expense, index) => {
        if (expense.name.toLowerCase().includes(filter.toLowerCase())) {
            total += expense.price;
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <div>
                    <span class="date-text">${expense.date}</span>
                    <span>${expense.category} <strong>${expense.name}</strong></span>
                </div>
                <div>
                    <strong>${expense.price.toFixed(2)} €</strong>
                    <button class="delete-btn" onclick="deleteExpense(${index})">🗑️</button>
                </div>
            `;
            list.appendChild(listItem);
        }
    });
    totalDisplay.innerText = total.toFixed(2);
    localStorage.setItem('myExpenses', JSON.stringify(expenses));
    updateChart();
}

addBtn.addEventListener('click', function() {
    const name = document.getElementById('item-name').value;
    const price = parseFloat(document.getElementById('item-price').value);
    const date = document.getElementById('item-date').value;
    const category = document.getElementById('item-category').value;

    if (!name || isNaN(price)) return;

    expenses.push({ name, price, date, category });
    renderExpenses();
    document.getElementById('item-name').value = '';
    document.getElementById('item-price').value = '';
});

exportBtn.addEventListener('click', () => {
    let csv = "\uFEFFКатегория;Име;Цена;Дата\n";
    expenses.forEach(e => csv += `${e.category};${e.name};${e.price};${e.date}\n`);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "razhodi.csv";
    link.click();
});

window.deleteExpense = (i) => { expenses.splice(i, 1); renderExpenses(); };
clearAllBtn.addEventListener('click', () => { if(confirm("Изтриване?")) { expenses = []; renderExpenses(); }});
renderExpenses();