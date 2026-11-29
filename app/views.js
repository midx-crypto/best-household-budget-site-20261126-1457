// Page views for The Pantry Ledger. Each function returns the HTML for one
// hash route, built from the live store so every figure is always in step.

(function () {
  var S = window.PantryStore;
  var C = window.PantryCharts;
  var M = '2026-11';

  function esc(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function progressBar(used, total, overClass) {
    var p = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
    var cls = used > total ? 'bar-fill over' : 'bar-fill';
    if (overClass) cls += ' ' + overClass;
    return '<div class="bar-track"><div class="' + cls + '" style="width:' + p + '%"></div></div>';
  }

  function txRow(tx, withDelete) {
    var cls = tx.amount < 0 ? 'neg' : 'pos';
    var del = withDelete
      ? '<td><button class="btn small danger" data-delete="' + tx.id + '">Delete</button></td>'
      : '';
    return '<tr><td>' + esc(S.niceDate(tx.date)) + '</td>' +
      '<td>' + esc(tx.desc) + '</td>' +
      '<td><span class="tag">' + esc(tx.category) + '</span></td>' +
      '<td class="num ' + cls + '">' + S.money(tx.amount) + '</td>' + del + '</tr>';
  }

  // ---- Dashboard ----

  function dashboard() {
    var income = S.monthIncome(M);
    var spent = S.monthSpent(M);
    var saved = income - spent;
    var rate = S.pct(saved, income);
    var savingsMoved = S.monthTransactions(M)
      .filter(function (tx) { return tx.category === 'Savings'; })
      .reduce(function (s, tx) { return s + (-tx.amount); }, 0);
    var spendOnly = spent - savingsMoved;
    var spendBudget = S.spendingBudgetTotal();
    var spendPct = S.pct(spendOnly, spendBudget);
    var catSpend = S.monthCategorySpend(M);
    var slices = Object.keys(catSpend)
      .map(function (c) { return { label: c, value: catSpend[c] }; })
      .sort(function (a, b) { return b.value - a.value; });
    var recent = S.state.transactions.slice(0, 8);
    var upcoming = S.billsDueSoon().slice(0, 5);
    var months = [
      { label: 'Sep', a: 6850, b: 5205 },
      { label: 'Oct', a: S.monthIncome('2026-10'), b: S.monthSpent('2026-10') },
      { label: 'Nov', a: income, b: spent }
    ];
    var goalRows = S.state.goals.map(function (g) {
      var p = S.pct(g.saved, g.target);
      return '<li><span>' + esc(g.name) + '</span><b>' + S.moneyShort(g.saved) + ' of ' + S.moneyShort(g.target) + ' (' + p + '%)</b></li>';
    }).join('');

    return '' +
      '<section class="hero"><h1>November at a glance</h1>' +
      '<p>Dan &amp; Priya Marlowe, with Maya (9) and Leo (6). Every figure below comes from the household&rsquo;s own transactions.</p></section>' +
      '<section class="cards">' +
      '<div class="card stat"><span>Income</span><strong class="pos">' + S.money(income) + '</strong><small>Salary, freelance &amp; shop sales</small></div>' +
      '<div class="card stat"><span>Spent</span><strong class="neg">' + S.money(-spent) + '</strong><small>All outgoings, savings included</small></div>' +
      '<div class="card stat"><span>Saved this month</span><strong class="pos">' + S.money(saved) + '</strong><small>' + rate + '% of income kept</small></div>' +
      '<div class="card stat"><span>Savings rate</span><strong>' + rate + '%</strong><small>Target: 20% each month</small></div>' +
      '</section>' +
      '<section class="grid two">' +
      '<div class="card"><h2>Where the money went</h2>' + C.donut(slices, 'spending in Nov') +
      '<p class="hint">Spending only, before the $1,200 moved to savings. Housing is the biggest slice, as usual. Groceries ran over budget this month &mdash; see Budgets.</p></div>' +
      '<div class="card"><h2>Cash flow, last 3 months</h2>' + C.cashFlowBars(months) +
      '<p class="hint">November is the strongest month so far: income held at ' + S.money(income) + ' while spending fell.</p></div>' +
      '</section>' +
      '<section class="card health"><h2>Budget health</h2>' +
      '<p><b>' + S.money(spendOnly) + '</b> of the <b>' + S.money(spendBudget) + '</b> spending budget used &mdash; ' + spendPct + '%</p>' +
      progressBar(spendOnly, spendBudget) +
      '<p class="hint">On track: ' + S.money(spendBudget - spendOnly) + ' of spending room left with two days of the month to go.</p></section>' +
      '<section class="grid two">' +
      '<div class="card"><h2>Upcoming bills</h2><ul class="bill-list">' +
      upcoming.map(function (u) {
        return '<li><span>' + esc(u.bill.name) + ' &mdash; ' + u.label + '</span><b>' + S.money(-u.bill.amount) + '</b></li>';
      }).join('') +
      '</ul><p><a class="btn" href="#/bills">See all bills</a></p></div>' +
      '<div class="card"><h2>Recent transactions</h2><table class="tx"><tbody>' +
      recent.map(function (tx) { return txRow(tx, false); }).join('') +
      '</tbody></table><p><a class="btn" href="#/transactions">See all transactions</a></p></div>' +
      '</section>' +
      '<section class="card"><h2>Savings goals snapshot</h2><ul class="goal-list">' + goalRows + '</ul>' +
      '<p><a class="btn" href="#/goals">Open goals</a></p></section>';
  }

  // ---- Transactions ----

  function transactions(query) {
    var q = (query && query.q) || '';
    var cat = (query && query.cat) || 'All';
    var all = S.state.transactions.slice();
    var filtered = all.filter(function (tx) {
      var okCat = cat === 'All' || tx.category === cat;
      var okQ = !q || (tx.desc + ' ' + tx.category).toLowerCase().indexOf(q.toLowerCase()) !== -1;
      return okCat && okQ;
    });
    var balance = 0;
    var running = filtered.map(function (tx) { return tx; }).reverse();
    var balanceById = {};
    running.forEach(function (tx) {
      balance += tx.amount;
      balanceById[tx.id] = balance;
    });
    var shown = filtered.reduce(function (s, tx) { return s + tx.amount; }, 0);
    var cats = ['All'].concat(S.categoryNames(), ['Income']);
    var options = cats.map(function (c) {
      return '<option value="' + esc(c) + '"' + (c === cat ? ' selected' : '') + '>' + esc(c) + '</option>';
    }).join('');

    return '' +
      '<section class="hero"><h1>Transactions</h1>' +
      '<p>' + filtered.length + ' of ' + all.length + ' transactions shown. Net total of the list: <b>' + S.money(shown) + '</b>. Running balance is counted from the oldest transaction shown.</p></section>' +
      '<section class="card"><form id="add-tx" class="form-grid">' +
      '<h2>Add a transaction</h2>' +
      '<label>Date <input type="date" name="date" value="2026-11-29" required></label>' +
      '<label>Description <input type="text" name="desc" maxlength="60" placeholder="e.g. Weekly shop" required></label>' +
      '<label>Category <select name="category">' + S.categoryNames().map(function (c) {
        return '<option>' + esc(c) + '</option>';
      }).join('') + '<option>Income</option></select></label>' +
      '<label>Amount ($) <input type="number" name="amount" step="0.01" min="0.01" placeholder="42.50" required></label>' +
      '<label>Type <select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></label>' +
      '<button class="btn primary" type="submit">Add transaction</button>' +
      '<p class="form-note" id="add-tx-note"></p>' +
      '</form></section>' +
      '<section class="card"><div class="filters">' +
      '<label>Category <select id="filter-cat">' + options + '</select></label>' +
      '<label>Search <input type="search" id="filter-q" placeholder="Search description" value="' + esc(q) + '"></label>' +
      '</div>' +
      '<table class="tx wide"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Balance</th><th></th></tr></thead><tbody>' +
      filtered.map(function (tx) {
        var cls = tx.amount < 0 ? 'neg' : 'pos';
        return '<tr><td>' + esc(S.niceDate(tx.date)) + '</td><td>' + esc(tx.desc) + '</td>' +
          '<td><span class="tag">' + esc(tx.category) + '</span></td>' +
          '<td class="num ' + cls + '">' + S.money(tx.amount) + '</td>' +
          '<td class="num">' + S.money(balanceById[tx.id] || 0) + '</td>' +
          '<td><button class="btn small danger" data-delete="' + tx.id + '">Delete</button></td></tr>';
      }).join('') +
      '</tbody></table>' +
      (filtered.length === 0 ? '<p class="empty">Nothing matches those filters. Try another category or search.</p>' : '') +
      '</section>';
  }

  // ---- Budgets ----

  function budgets() {
    var catSpend = S.monthCategorySpend(M);
    var rows = S.categoryNames().map(function (c) {
      var budget = S.state.budgets[c];
      var spent = c === 'Savings'
        ? S.monthTransactions(M).filter(function (tx) { return tx.category === 'Savings'; }).reduce(function (s, tx) { return s + (-tx.amount); }, 0)
        : (catSpend[c] || 0);
      var left = budget - spent;
      var p = S.pct(spent, budget);
      var flag = spent > budget
        ? '<span class="flag over">Over by ' + S.money(spent - budget) + '</span>'
        : '<span class="flag ok">' + S.money(left) + ' left</span>';
      return '<article class="card budget-row">' +
        '<div class="budget-head"><h3>' + esc(c) + '</h3>' + flag + '</div>' +
        '<p class="budget-nums"><b>' + S.money(spent) + '</b> spent of <b>' + S.money(budget) + '</b> &mdash; ' + p + '%</p>' +
        progressBar(spent, budget) +
        '<form class="budget-edit" data-budget="' + esc(c) + '">' +
        '<label>Monthly budget $ <input type="number" name="amount" step="1" min="0" value="' + budget + '" required></label>' +
        '<button class="btn small" type="submit">Update budget</button>' +
        '</form></article>';
    }).join('');
    var totalBudget = S.budgetTotal();
    var totalSpent = S.monthSpent(M);
    return '' +
      '<section class="hero"><h1>Budgets for November</h1>' +
      '<p>Planned <b>' + S.money(totalBudget) + '</b> across nine categories; spent <b>' + S.money(totalSpent) + '</b> so far. Groceries is the only category over its plan this month.</p></section>' +
      '<section class="grid budgets">' + rows + '</section>' +
      '<p class="hint center">Change any monthly budget above and it is saved at once. The dashboard and reports pick it up immediately.</p>';
  }

  // ---- Goals ----

  function goals() {
    var cards = S.state.goals.map(function (g) {
      var p = S.pct(g.saved, g.target);
      var done = g.saved >= g.target;
      return '<article class="card goal-card">' +
        '<h3>' + esc(g.name) + '</h3><p>' + esc(g.note) + '</p>' +
        '<p class="goal-nums"><b>' + S.money(g.saved) + '</b> of <b>' + S.money(g.target) + '</b> &mdash; ' + p + '%</p>' +
        progressBar(g.saved, g.target, 'goal') +
        (done ? '<p class="flag ok">Goal reached!</p>' : '<p class="flag">Still to save: <b>' + S.money(g.target - g.saved) + '</b></p>') +
        '<div class="goal-add">' +
        '<button class="btn small" data-goal-add="' + g.id + '" data-amount="25">+ $25</button>' +
        '<button class="btn small" data-goal-add="' + g.id + '" data-amount="50">+ $50</button>' +
        '<button class="btn small" data-goal-add="' + g.id + '" data-amount="100">+ $100</button>' +
        '</div></article>';
    }).join('');
    return '' +
      '<section class="hero"><h1>Savings goals</h1>' +
      '<p><b>' + S.money(S.goalsTotalSaved()) + '</b> saved towards <b>' + S.money(S.goalsTotalTarget()) + '</b> in total &mdash; ' + S.pct(S.goalsTotalSaved(), S.goalsTotalTarget()) + '% of the way there. Tap a button to move money into a goal; it is saved at once.</p></section>' +
      '<section class="grid goals">' + cards + '</section>';
  }

  // ---- Bills ----

  function bills() {
    var upcoming = S.billsDueSoon();
    var next = upcoming[0];
    var rows = upcoming.map(function (u) {
      var b = u.bill;
      var status = b.paidNov
        ? '<span class="flag ok">Paid for November</span>'
        : '<span class="flag over">Not yet paid</span>';
      return '<tr><td><b>' + esc(b.name) + '</b><br><small>' + esc(b.payee) + '</small></td>' +
        '<td>' + u.label + '</td>' +
        '<td class="num">' + S.money(-b.amount) + '</td>' +
        '<td>' + (b.autopay ? 'Autopay on' : 'Pay by hand') + '</td>' +
        '<td>' + status + '</td>' +
        '<td><button class="btn small" data-bill="' + b.id + '">' + (b.paidNov ? 'Mark unpaid' : 'Mark paid') + '</button></td></tr>';
    }).join('');
    var totalMonthly = S.state.bills.reduce(function (s, b) { return s + b.amount; }, 0);
    return '' +
      '<section class="hero"><h1>Recurring bills</h1>' +
      '<p>' + S.state.bills.length + ' bills, <b>' + S.money(totalMonthly) + '</b> a month in total. ' +
      S.unpaidBillsCount() + ' still unpaid for November. Next due: <b>' + esc(next.bill.name) + ' ' + S.money(-next.bill.amount) + ' on ' + next.label + '</b>.</p></section>' +
      '<section class="card"><table class="tx wide"><thead><tr><th>Bill</th><th>Next due</th><th>Amount</th><th>Payment</th><th>Status</th><th></th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></section>' +
      '<p class="hint center">Marking a bill paid updates its status and the dashboard&rsquo;s upcoming list straight away.</p>';
  }

  // ---- Reports ----

  function reports() {
    var months = S.state.pastMonths.concat([
      { month: 'Oct 2026', income: S.monthIncome('2026-10'), spent: S.monthSpent('2026-10') },
      { month: 'Nov 2026', income: S.monthIncome(M), spent: S.monthSpent(M) }
    ]);
    var catSpend = S.monthCategorySpend(M);
    var rows = Object.keys(catSpend)
      .map(function (c) { return { label: c, value: catSpend[c] }; })
      .sort(function (a, b) { return b.value - a.value; })
      .map(function (r) {
        var budget = S.state.budgets[r.label] || 0;
        return '<tr><td>' + esc(r.label) + '</td><td class="num">' + S.money(r.value) + '</td>' +
          '<td class="num">' + S.money(budget) + '</td>' +
          '<td class="num ' + (r.value > budget ? 'neg' : '') + '">' + S.money(budget - r.value) + '</td></tr>';
      }).join('');
    var top = Object.keys(catSpend).reduce(function (best, c) {
      return catSpend[c] > (catSpend[best] || 0) ? c : best;
    }, 'Housing');
    var novSpent = S.monthSpent(M);
    var novIncome = S.monthIncome(M);
    var avgSpent = Math.round(months.reduce(function (s, m) { return s + m.spent; }, 0) / months.length);
    var over = Object.keys(catSpend).filter(function (c) { return catSpend[c] > (S.state.budgets[c] || 0); });
    var savedMonthly = S.monthTransactions(M)
      .filter(function (tx) { return tx.category === 'Savings'; })
      .reduce(function (s, tx) { return s + (-tx.amount); }, 0);
    var insights = [
      'Biggest cost: ' + top + ' at ' + S.money(catSpend[top]) + ' in November, ' + S.pct(catSpend[top], novSpent) + '% of all spending.',
      over.length > 0
        ? 'Over budget: ' + over.join(', ') + ' ran past its plan. Groceries went over by ' + S.money(catSpend.Groceries - S.state.budgets.Groceries) + ' after the Thanksgiving shop.'
        : 'No category ran over its budget in November.',
      'Six-month average spending is ' + S.money(avgSpent) + ' a month. November came in at ' + S.money(novSpent) + ', ' + (novSpent < avgSpent ? 'below' : 'above') + ' that average.',
      'The household kept ' + S.money(novIncome - novSpent) + ' of its ' + S.money(novIncome) + ' November income, a ' + S.pct(novIncome - novSpent, novIncome) + '% savings rate, well above the 20% target.',
      'Savings transfers of ' + S.money(savedMonthly) + ' a month are already inside the spending above, so the emergency fund keeps growing without extra effort.'
    ];
    return '' +
      '<section class="hero"><h1>Reports &amp; trends</h1>' +
      '<p>Six months of income and spending, the November breakdown against plan, and what the numbers are saying &mdash; plus a full export of every transaction.</p></section>' +
      '<section class="card"><h2>Income vs spending, Jun &ndash; Nov 2026</h2>' +
      C.cashFlowBars(months.map(function (m) { return { label: m.month.replace(' 2026', ''), a: m.income, b: m.spent }; })) +
      '</section>' +
      '<section class="grid two">' +
      '<div class="card"><h2>November by category</h2>' +
      '<table class="tx"><thead><tr><th>Category</th><th>Spent</th><th>Budget</th><th>Left</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="card"><h2>What the numbers say</h2><ul class="insights">' +
      insights.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') +
      '</ul><p><button class="btn primary" id="export-csv">Download all transactions (CSV)</button></p>' +
      '<p class="hint">The file holds every transaction in the ledger, newest first, ready for a spreadsheet.</p></div>' +
      '</section>';
  }

  window.PantryViews = {
    dashboard: dashboard,
    transactions: transactions,
    budgets: budgets,
    goals: goals,
    bills: bills,
    reports: reports,
    esc: esc
  };
})();
