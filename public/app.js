const form = document.getElementById("expenseForm");
const expenseList = document.getElementById("expenseList");
const totalAmountEl = document.getElementById("totalAmount");

async function loadExpenses() {
  const res = await fetch("/api/expenses");
  const expenses = await res.json();
  renderExpenses(expenses);
}

function renderExpenses(expenses) {
  expenseList.innerHTML = "";
  let total = 0;

  expenses.forEach((exp) => {
    total += Number(exp.amount);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${exp.title}</td>
      <td>${exp.category}</td>
      <td>${exp.date}</td>
      <td>${Number(exp.amount).toFixed(2)}</td>
      <td><button class="delete-btn" onclick="deleteExpense(${exp.id})">Delete</button></td>
    `;
    expenseList.appendChild(tr);
  });

  totalAmountEl.textContent = total.toFixed(2);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    title: document.getElementById("title").value,
    amount: document.getElementById("amount").value,
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
  };

  const res = await fetch("/api/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    form.reset();
    loadExpenses();
  } else {
    const err = await res.json();
    alert(err.error || "Failed to add expense");
  }
});

async function deleteExpense(id) {
  const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
  if (res.ok) {
    loadExpenses();
  }
}

loadExpenses();