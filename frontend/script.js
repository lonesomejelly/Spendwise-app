const API_URL = 'http://localhost:5000/api';

let chart = null;
let dateChart = null;

// Set today's date as default
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('date').value = today;
  loadExpenses();
  updateChart();
});

// Form submission
document.getElementById('expenseForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const amount = document.getElementById('amount').value;
  const category = document.getElementById('category').value;
  const date = document.getElementById('date').value;
  const description = document.getElementById('description').value;

  try {
    const response = await fetch(`${API_URL}/expenses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount,
        category,
        date,
        description
      })
    });

    if (response.ok) {
      const expense = await response.json();
      console.log('Expense added:', expense);

      // Reset form
      document.getElementById('expenseForm').reset();
      const today = new Date().toISOString().split('T')[0];
      document.getElementById('date').value = today;

      // Reload expenses and chart
      await loadExpenses();
      await updateChart();

      showNotification('Expense added successfully!', 'success');
    } else {
      const error = await response.json();
      showNotification(error.message || 'Error adding expense', 'error');
    }
  } catch (error) {
    console.error('Error:', error);
    showNotification('Failed to add expense. Make sure the server is running!', 'error');
  }
});

// Load and display expenses
async function loadExpenses() {
  try {
    const response = await fetch(`${API_URL}/expenses`);
    const expenses = await response.json();

    const expensesList = document.getElementById('expensesList');

    if (expenses.length === 0) {
      expensesList.innerHTML = '<p class="empty-message">No expenses yet. Add one to get started!</p>';
      return;
    }

    // Sort expenses by date (newest first)
    expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    expensesList.innerHTML = expenses.map(expense => `
      <div class="expense-item ${expense.category.toLowerCase()}">
        <div class="expense-details">
          <span class="expense-category ${expense.category.toLowerCase()}">
            ${expense.category}
          </span>
          <div class="expense-description">
            ${expense.description ? expense.description + ' • ' : ''}${new Date(expense.date).toLocaleDateString()}
          </div>
        </div>
        <div class="expense-amount">₹${expense.amount.toFixed(2)}</div>
        <button class="btn-delete" onclick="deleteExpense(${expense.id})">Delete</button>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading expenses:', error);
    showNotification('Failed to load expenses', 'error');
  }
}

// Delete expense
async function deleteExpense(id) {
  if (!confirm('Are you sure you want to delete this expense?')) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/expenses/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      showNotification('Expense deleted successfully', 'success');
      await loadExpenses();
      await updateChart();
    } else {
      showNotification('Error deleting expense', 'error');
    }
  } catch (error) {
    console.error('Error:', error);
    showNotification('Failed to delete expense', 'error');
  }
}

// Update chart
async function updateChart() {
  try {
    const response = await fetch(`${API_URL}/statistics`);
    const stats = await response.json();

    const ctx = document.getElementById('expenseChart').getContext('2d');

    // Destroy previous chart if exists
    if (chart) {
      chart.destroy();
    }

    const totalExpenses = stats.Food + stats.Travel + stats.Rent;

    chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Food', 'Travel', 'Rent'],
        datasets: [{
          label: 'Spending Amount (₹)',
          data: [stats.Food, stats.Travel, stats.Rent],
          backgroundColor: [
            'rgba(255, 107, 107, 0.7)',
            'rgba(78, 205, 196, 0.7)',
            'rgba(255, 217, 61, 0.7)'
          ],
          borderColor: [
            'rgba(255, 107, 107, 1)',
            'rgba(78, 205, 196, 1)',
            'rgba(255, 217, 61, 1)'
          ],
          borderWidth: 2,
          borderRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return '₹' + context.parsed.y.toFixed(2);
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return '₹' + value.toFixed(2);
              }
            }
          }
        }
      }
    });

    // Update date chart
    await updateDateChart();
  } catch (error) {
    console.error('Error updating chart:', error);
  }
}

// Update date-based chart
async function updateDateChart() {
  try {
    const response = await fetch(`${API_URL}/statistics/date`);
    const dateStats = await response.json();

    const ctx = document.getElementById('dateChart').getContext('2d');

    // Destroy previous chart if exists
    if (dateChart) {
      dateChart.destroy();
    }

    const dates = Object.keys(dateStats);
    const amounts = Object.values(dateStats);

    dateChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: dates.map(date => new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })),
        datasets: [{
          label: 'Daily Spending (₹)',
          data: amounts,
          borderColor: 'rgba(102, 126, 234, 1)',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: 'rgba(102, 126, 234, 1)',
          pointBorderColor: 'rgba(255, 255, 255, 1)',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return '₹' + context.parsed.y.toFixed(2);
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return '₹' + value.toFixed(2);
              }
            }
          }
        }
      }
    });
  } catch (error) {
    console.error('Error updating date chart:', error);
  }
}

// Notification system
function showNotification(message, type) {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 5px;
    color: white;
    font-weight: 600;
    z-index: 1000;
    animation: slideIn 0.3s ease-out;
    ${type === 'success' ? 'background: #4caf50;' : 'background: #f44336;'}
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
