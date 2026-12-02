const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, "expenses.json");

app.use(express.json());
app.use(express.static("public"));

function readExpenses() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
  }
  const data = fs.readFileSync(DATA_FILE, "utf8");
  return JSON.parse(data);
}

function writeExpenses(expenses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2));
}

// 1. GET all expenses
app.get("/api/expenses", (req, res) => {
  const expenses = readExpenses();
  res.json(expenses);
});

// 2. POST a new expense
app.post("/api/expenses", (req, res) => {
  const { title, amount, category, date } = req.body;

  if (!title || !amount || Number(amount) <= 0) {
    return res.status(400).json({ error: "Valid title and positive amount are required." });
  }

  const expenses = readExpenses();
  const newExpense = {
    id: Date.now(),
    title: title.trim(),
    amount: Number(amount),
    category: category || "General",
    date: date || new Date().toISOString().split("T")[0],
  };

  expenses.push(newExpense);
  writeExpenses(expenses);
  res.status(201).json(newExpense);
});

// 3. DELETE an expense by ID
app.delete("/api/expenses/:id", (req, res) => {
  const id = Number(req.params.id);
  const expenses = readExpenses();
  const filtered = expenses.filter((item) => item.id !== id);

  if (filtered.length === expenses.length) {
    return res.status(404).json({ error: "Expense not found." });
  }

  writeExpenses(filtered);
  res.json({ message: "Expense deleted successfully." });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});