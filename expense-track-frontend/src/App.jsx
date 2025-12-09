// client/src/App.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { fetchExpenses, addExpense } from './api';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import './app.css'; 

// Register Chart.js elements
ChartJS.register(ArcElement, Tooltip, Legend); 

const App = () => {
  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');

  // --- Data Fetching ---
  const loadExpenses = async () => {
    try {
      const data = await fetchExpenses();
      setExpenses(data);
    } catch (error) {
      // Error handled in api.js
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  // --- Form Submission ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description || !amount || !category) return;

    try {
      const newExpense = { description, amount: parseFloat(amount), category };
      await addExpense(newExpense);
      
      // Clear form and reload data
      setDescription('');
      setAmount('');
      setCategory('Food & Drink');
      loadExpenses();

    } catch (error) {
      // Error handled in api.js
    }
  };

  // --- Chart Data Calculation (Memoized) ---
  const chartData = useMemo(() => {
    const totals = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {});

    const labels = Object.keys(totals);
    const data = Object.values(totals);
    
    const colors = {
      Food : '#FF6384', Travel: '#36A2EB', Shopping: '#FFCE56', Housing: '#3CB371', Utilities: '#8A2BE2', Healthcare: '#DC143C', Entertainment: '#00CED1', Savings: '#32CD32', Income: '#00800', Miscellaneous: '#A9A9A9',other: '#4BC0C0'
    };
    
    // 

    return {
      labels: labels.map(l => `${l.toUpperCase()} ($${totals[l].toFixed(2)})`),
      datasets: [
        {
          data: data,
          backgroundColor: labels.map(l => colors[l] || colors.other),
          hoverBackgroundColor: labels.map(l => colors[l] || colors.other),
          borderWidth: 1,
        }
      ]
    };
  }, [expenses]);

  return (
    <div className="App">
      <header>
        <h1>💸 Expense Tracker</h1>
      </header>

      <div className="content-container">
        
        {/* 1. Expense Form Section */}
        <section className="form-section">
          <h2>Add New Expense</h2>
          <form onSubmit={handleSubmit} className="expense-form">
            <input 
              type="text" 
              placeholder="Description" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
              required
            />
            <input 
              type="number" 
              placeholder="Amount ($)" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Food">Food</option>
              <option value="Travel">Travel</option>
              <option value="Shopping">Shopping</option>
              <option value="Housing">Housing</option>
              <option value="Utilities">Utilities</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Savings">Savings</option>
              <option value="Income">Income</option>
              <option value="Miscellaneous">Miscellaneous</option>
              <option value="other">Other</option>
              
            </select>
            <button type="submit">Add Expense</button>
          </form>
        </section>

        {/* 2. Chart Display Section */}
        <section className="chart-section">
          <h2>Category Totals</h2>
          {expenses.length > 0 ? (
            <div className="chart-wrapper">
              <Pie data={chartData} options={{ maintainAspectRatio: false }}/>
            </div>
          ) : (
            <p>Add expenses to view category breakdown.</p>
          )}
        </section>

        {/* 3. Expense History List Section */}
        <section className="list-section">
          <h2>Expense History</h2>
          <ul className="expense-list">
            {expenses.map(expense => (
              <li key={expense._id}>
                <span className={`category-tag ${expense.category}`}>{expense.category.toUpperCase()}</span>
                <span className="description">{expense.description}</span>
                <span className="amount">${expense.amount.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </section>

      </div>
    </div>
  );
};

export default App;