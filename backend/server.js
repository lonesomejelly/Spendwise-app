const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Data file path
const dataFile = path.join(__dirname, 'expenses.json');

// Initialize data file if it doesn't exist
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify([], null, 2));
}

// Helper function to read expenses from file
const readExpenses = () => {
  const data = fs.readFileSync(dataFile, 'utf8');
  return JSON.parse(data);
};

// Helper function to write expenses to file
const writeExpenses = (expenses) => {
  fs.writeFileSync(dataFile, JSON.stringify(expenses, null, 2));
};

// GET - Retrieve all expenses
app.get('/api/expenses', (req, res) => {
  try {
    const expenses = readExpenses();
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Error reading expenses', error: error.message });
  }
});

// POST - Add a new expense
app.post('/api/expenses', (req, res) => {
  try {
    const { amount, category, description, date } = req.body;

    // Validate input
    if (!amount || !category || !date) {
      return res.status(400).json({ message: 'Amount, category, and date are required' });
    }

    const validCategories = ['Food', 'Travel', 'Rent'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ message: 'Invalid category. Must be Food, Travel, or Rent' });
    }

    const expenses = readExpenses();
    const newExpense = {
      id: Date.now(),
      amount: parseFloat(amount),
      category,
      description: description || '',
      date
    };

    expenses.push(newExpense);
    writeExpenses(expenses);

    res.status(201).json(newExpense);
  } catch (error) {
    res.status(500).json({ message: 'Error adding expense', error: error.message });
  }
});

// DELETE - Remove an expense
app.delete('/api/expenses/:id', (req, res) => {
  try {
    const { id } = req.params;
    let expenses = readExpenses();
    const expenseIndex = expenses.findIndex(exp => exp.id == id);

    if (expenseIndex === -1) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    const deletedExpense = expenses[expenseIndex];
    expenses.splice(expenseIndex, 1);
    writeExpenses(expenses);

    res.json({ message: 'Expense deleted', expense: deletedExpense });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting expense', error: error.message });
  }
});

// GET - Get statistics by category
app.get('/api/statistics', (req, res) => {
  try {
    const expenses = readExpenses();
    const stats = {
      Food: 0,
      Travel: 0,
      Rent: 0
    };

    expenses.forEach(exp => {
      if (stats.hasOwnProperty(exp.category)) {
        stats[exp.category] += exp.amount;
      }
    });

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error calculating statistics', error: error.message });
  }
});

// GET - Get statistics by date
app.get('/api/statistics/date', (req, res) => {
  try {
    const expenses = readExpenses();
    const statsByDate = {};

    expenses.forEach(exp => {
      const date = exp.date;
      if (!statsByDate[date]) {
        statsByDate[date] = 0;
      }
      statsByDate[date] += exp.amount;
    });

    // Sort by date
    const sortedDates = Object.keys(statsByDate).sort();
    const result = {};
    sortedDates.forEach(date => {
      result[date] = statsByDate[date];
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error calculating date statistics', error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
