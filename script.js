
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let currentFilter = "all";

const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const errorMessage = document.getElementById("errorMessage");
const transactionList = document.getElementById("transactionList");
const clearAllBtn = document.getElementById("clearAllBtn");

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

transactionForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;

    if (description === "" || amount <= 0 || !category) {
        errorMessage.textContent = "Please fill in all fields correctly.";
        return;
    }

    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: new Date().toLocaleDateString()
    };

    transactions.push(transaction);

    saveTransactions();
    updateDisplay();

    transactionForm.reset();
    errorMessage.textContent = "";
});

function updateDisplay() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const balance = income - expense;

    document.getElementById("balance").textContent = balance.toFixed(2);
    document.getElementById("income").textContent = income.toFixed(2);
    document.getElementById("expense").textContent = expense.toFixed(2);

    transactionList.innerHTML = "";

    const filteredTransactions = transactions.filter(item => {
        return currentFilter === "all" || item.type === currentFilter;
    });

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML = "<p>No transactions found.</p>";
        return;
    }

    filteredTransactions.forEach(item => {
        const li = document.createElement("li");

        li.className = "transaction-item";

        li.innerHTML = `
            <div>
                <strong>${item.description}</strong>
                <small>${item.category || "Other"} | ${item.date || ""}</small>
            </div>

            <div>
                <span class="${item.type}">
                    ${item.type === "income" ? "+" : "-"}${item.amount.toFixed(2)}
                </span>

                <button class="delete-btn" onclick="deleteTransaction(${item.id})">
                    Delete
                </button>
            </div>
        `;

        transactionList.appendChild(li);
    });
}

function deleteTransaction(id) {
    transactions = transactions.filter(item => item.id !== id);

    saveTransactions();
    updateDisplay();
}

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", function () {
        currentFilter = this.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        updateDisplay();
    });
});

clearAllBtn.addEventListener("click", function () {
    if (transactions.length === 0) {
        return;
    }

    const confirmClear = confirm("Are you sure you want to delete all transactions?");

    if (confirmClear) {
        transactions = [];
        currentFilter = "all";

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.filter === "all");
        });

        saveTransactions();
        updateDisplay();
    }
});

updateDisplay();
