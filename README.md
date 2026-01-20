# SpendWise

A web application that allows users to log daily expenses, categorize them, and visualize spending through bar charts.

## Features

✅ **Log Expenses** - Add daily expenses with amount, category, date, and optional description
✅ **Categorize Expenses** - Organize expenses into Food, Travel, and Rent categories
✅ **Visual Analytics** - View spending patterns with interactive bar charts
✅ **Manage Expenses** - View all expenses and delete them as needed
✅ **Real-time Updates** - Chart and expense list update automatically
✅ **Responsive Design** - Works on desktop and mobile devices

## Project Structure

```
├── backend/
│   ├── package.json          # Backend dependencies
│   └── server.js             # Express server with API endpoints
│
└── frontend/
    ├── index.html            # Main HTML file
    ├── style.css             # Styling
    └── script.js             # Frontend JavaScript
```

## Setup Instructions

### Prerequisites
- Node.js and npm installed on your system
- Two terminal windows (one for backend, one for frontend)

### 1. Setup Backend

Navigate to the backend folder:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Start the server:
```bash
npm start
```

The backend server will run on **http://localhost:5000**

### 2. Setup Frontend

Open the frontend folder in your browser:
1. Open a file manager and navigate to the `frontend` folder
2. Double-click on `index.html` to open it in your default browser, OR
3. Use a local server:
   ```bash
   # If you have Python installed
   python -m http.server 8000
   # or for Python 3
   python3 -m http.server 8000
   ```
   Then visit **http://localhost:8000**

## How to Use

1. **Add an Expense:**
   - Enter the amount (e.g., 25.50)
   - Select a category (Food, Travel, or Rent)
   - Pick the date
   - Add an optional description
   - Click "Add Expense"

2. **View Analytics:**
   - The bar chart automatically updates with your spending by category
   - Watch your financial overview in real-time

3. **Manage Expenses:**
   - View all expenses in the "Recent Expenses" section
   - Click "Delete" to remove any expense
   - Expenses are sorted with newest first

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | Get all expenses |
| POST | `/api/expenses` | Add a new expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/statistics` | Get spending stats by category |

### Request Body Example (POST /api/expenses)
```json
{
  "amount": 25.50,
  "category": "Food",
  "date": "2026-01-20",
  "description": "Lunch with friends"
}
```

## Technologies Used

**Backend:**
- Node.js
- Express.js
- CORS for cross-origin requests

**Frontend:**
- HTML5
- CSS3 (with responsive design)
- Vanilla JavaScript
- Chart.js for visualizations

## Data Storage

Expenses are stored in a `expenses.json` file in the backend folder. This file is created automatically on first run.

## Troubleshooting

**Port 5000 already in use:**
- Edit `server.js` and change the PORT variable to another port (e.g., 5001)

**CORS errors:**
- Ensure the backend server is running on port 5000
- Check that the frontend's `API_URL` in `script.js` matches your backend URL

**Chart not displaying:**
- Check browser console for errors
- Ensure Chart.js CDN is loading (requires internet connection)

## Future Enhancements

- User authentication and accounts
- Monthly and yearly statistics
- Expense filtering by date range
- Export reports as PDF/CSV
- Budget alerts and notifications
- Multiple currency support
- Recurring expense tracking

---

Built with ❤️ for better expense management
