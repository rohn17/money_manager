import { Transaction } from "./model.js";
import { Storage } from "./storage.js";

let transactions = [];
let editId = null;
let chart;

document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTS
  const form = document.getElementById("form");
  const amountEl = document.getElementById("amount");
  const dateEl = document.getElementById("date");
  const categoryEl = document.getElementById("category");
  const descEl = document.getElementById("desc");

  const incomeEl = document.getElementById("income");
  const expenseEl = document.getElementById("expense");
  const balanceEl = document.getElementById("balance");
  const list = document.getElementById("list");

  const modal = document.getElementById("modal");

  // LOAD DATA
  transactions = Storage.get();

  // ================= MODAL =================
  window.openForm = () => modal.classList.add("active");
  window.closeForm = () => modal.classList.remove("active");

  // ================= NAV =================
  window.toggleDropdown = () => {
    const d = document.getElementById("dropdown");
    d.style.display = d.style.display === "block" ? "none" : "block";
  };

  window.openSettings = () => alert("Settings Coming Soon");
  window.logout = () => alert("Logged Out");

  // ================= RENDER =================
  function render() {
    list.innerHTML = "";

    let income = 0, expense = 0;

    transactions.forEach(t => {
      if (t.type === "income") income += t.amount;
      else expense += t.amount;

      list.innerHTML += `
        <tr>
          <td>${t.date}</td>
          <td style="color:${t.type === 'income' ? '#00c9a7' : '#ff6b6b'}; font-weight:bold;">
            ${t.type}
          </td>
          <td>${t.category}</td>
          <td>₹${t.amount}</td>
          <td>
            <button onclick="edit(${t.id})">✏️</button>
            <button onclick="del(${t.id})">🗑️</button>
          </td>
        </tr>
      `;
    });

    incomeEl.innerText = income;
    expenseEl.innerText = expense;
    balanceEl.innerText = income - expense;

    renderChart();
  }

  // ================= ADD / UPDATE =================
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    try {
      const amount = Number(amountEl.value.trim());
      const date = dateEl.value;
      const typeInput = document.querySelector('input[name="type"]:checked');
      const category = categoryEl.value;
      const desc = descEl.value;

      if (!amount || amount <= 0) throw "Enter valid amount";
      if (!date) throw "Select date";
      if (!typeInput) throw "Select type";
      if (!category) throw "Select category";

      const transaction = new Transaction(
        editId !== null ? editId : Date.now(), // 🔥 FIXED
        amount,
        date,
        typeInput.value,
        category,
        desc
      );

      if (editId !== null) {
        transactions = transactions.map(t =>
          t.id === editId ? transaction : t
        );
        editId = null;
      } else {
        transactions.push(transaction);
      }

      Storage.save(transactions);
      render();

      form.reset();
      closeForm();

    } catch (err) {
      alert(err);
    }
  });

  // ================= DELETE =================
  window.del = (id) => {
    if (!confirm("Delete transaction?")) return;

    transactions = transactions.filter(t => t.id !== id);
    Storage.save(transactions);
    render();
  };

  // ================= EDIT =================
  window.edit = (id) => {
    const t = transactions.find(t => t.id === id);
    if (!t) return;

    amountEl.value = t.amount;
    dateEl.value = t.date;
    document.querySelector(`input[value="${t.type}"]`).checked = true;
    categoryEl.value = t.category;
    descEl.value = t.desc;

    editId = id;
    openForm();
  };

  // ================= CHART =================
  function renderChart() {
    const canvas = document.getElementById("expenseChart");
    if (!canvas) return;

    let map = {};

    transactions.forEach(t => {
      if (t.type === "expense") {
        map[t.category] = (map[t.category] || 0) + t.amount;
      }
    });

    const labels = Object.keys(map);
    const data = Object.values(map);

    const ctx = canvas.getContext("2d");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
      type: "pie",
      data: {
        labels: labels.length ? labels : ["No Data"],
        datasets: [{
          data: data.length ? data : [1],
          backgroundColor: [
            "#ff6384",
            "#36a2eb",
            "#ffce56",
            "#4bc0c0",
            "#9966ff"
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  // INITIAL LOAD
  render();
});