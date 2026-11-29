// State for The Pantry Ledger: loads the seed data on first visit, then keeps
// every change the household makes in localStorage, so edits survive a reload.

(function () {
  var KEY = 'pantry-ledger-v1';
  var CURRENT_MONTH = '2026-11';

  function freshState() {
    // A deep copy of the seed, so edits never mutate the original seed data.
    return JSON.parse(JSON.stringify(window.PANTRY_SEED));
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
      }
    } catch (e) {
      // A damaged save falls back to the seed data rather than a blank page.
    }
    return freshState();
  }

  var state = loadState();

  function saveState() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      // Storage full or blocked: the page keeps working for this visit.
    }
  }

  function resetState() {
    state = freshState();
    saveState();
  }

  // ---- money ----

  function money(n) {
    var sign = n < 0 ? '-' : '';
    var abs = Math.abs(n);
    return sign + '$' + abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function moneyShort(n) {
    return '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
  }

  function pct(part, whole) {
    if (!whole) return 0;
    return Math.round((part / whole) * 100);
  }

  function niceDate(iso) {
    var parts = iso.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
  }

  // ---- queries over the current state ----

  function inMonth(tx, month) {
    return tx.date.slice(0, 7) === month;
  }

  function monthTransactions(month) {
    return state.transactions.filter(function (tx) { return inMonth(tx, month); });
  }

  function monthIncome(month) {
    return monthTransactions(month).reduce(function (sum, tx) {
      return sum + (tx.amount > 0 ? tx.amount : 0);
    }, 0);
  }

  function monthSpent(month) {
    return monthTransactions(month).reduce(function (sum, tx) {
      return sum + (tx.amount < 0 ? -tx.amount : 0);
    }, 0);
  }

  // Spending per category for a month, excluding income and savings transfers.
  function monthCategorySpend(month) {
    var out = {};
    monthTransactions(month).forEach(function (tx) {
      if (tx.amount >= 0 || tx.category === 'Savings') return;
      out[tx.category] = (out[tx.category] || 0) + (-tx.amount);
    });
    return out;
  }

  function categoryNames() {
    return Object.keys(state.budgets);
  }

  function budgetTotal() {
    return categoryNames().reduce(function (sum, c) { return sum + state.budgets[c]; }, 0);
  }

  function spendingBudgetTotal() {
    return categoryNames().reduce(function (sum, c) {
      return sum + (c === 'Savings' ? 0 : state.budgets[c]);
    }, 0);
  }

  function goalsTotalSaved() {
    return state.goals.reduce(function (sum, g) { return sum + g.saved; }, 0);
  }

  function goalsTotalTarget() {
    return state.goals.reduce(function (sum, g) { return sum + g.target; }, 0);
  }

  function billsDueSoon() {
    // Bills ordered by their next due date after 29 November 2026.
    var today = 29;
    return state.bills
      .map(function (b) {
        var day = b.dueDay;
        var label = day <= today ? 'Dec ' + day : 'Nov ' + day;
        var sort = day <= today ? day + 31 : day;
        return { bill: b, label: label, sort: sort };
      })
      .sort(function (a, b) { return a.sort - b.sort; });
  }

  function unpaidBillsCount() {
    return state.bills.filter(function (b) { return !b.paidNov; }).length;
  }

  // ---- mutations, each saving right away ----

  function addTransaction(tx) {
    tx.id = 't-user-' + Date.now();
    state.transactions.unshift(tx);
    saveState();
    return tx;
  }

  function deleteTransaction(id) {
    state.transactions = state.transactions.filter(function (tx) { return tx.id !== id; });
    saveState();
  }

  function setBudget(category, amount) {
    state.budgets[category] = amount;
    saveState();
  }

  function addToGoal(id, amount) {
    var goal = state.goals.find(function (g) { return g.id === id; });
    if (!goal) return;
    goal.saved = Math.min(goal.target, goal.saved + amount);
    saveState();
  }

  function toggleBillPaid(id) {
    var bill = state.bills.find(function (b) { return b.id === id; });
    if (!bill) return;
    bill.paidNov = !bill.paidNov;
    saveState();
  }

  window.PantryStore = {
    CURRENT_MONTH: CURRENT_MONTH,
    get state() { return state; },
    save: saveState,
    reset: resetState,
    money: money,
    moneyShort: moneyShort,
    pct: pct,
    niceDate: niceDate,
    monthTransactions: monthTransactions,
    monthIncome: monthIncome,
    monthSpent: monthSpent,
    monthCategorySpend: monthCategorySpend,
    categoryNames: categoryNames,
    budgetTotal: budgetTotal,
    spendingBudgetTotal: spendingBudgetTotal,
    goalsTotalSaved: goalsTotalSaved,
    goalsTotalTarget: goalsTotalTarget,
    billsDueSoon: billsDueSoon,
    unpaidBillsCount: unpaidBillsCount,
    addTransaction: addTransaction,
    deleteTransaction: deleteTransaction,
    setBudget: setBudget,
    addToGoal: addToGoal,
    toggleBillPaid: toggleBillPaid
  };
})();
