// Router and wiring for The Pantry Ledger.
// Hash routes: #/ dashboard, #/transactions, #/budgets, #/goals, #/bills, #/reports.
// All buttons and forms are wired here with event delegation, so every control
// on every page does what it says.

(function () {
  var S = window.PantryStore;
  var V = window.PantryViews;
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');

  var ROUTES = {
    '': V.dashboard,
    'transactions': V.transactions,
    'budgets': V.budgets,
    'goals': V.goals,
    'bills': V.bills,
    'reports': V.reports
  };

  function parseHash() {
    var raw = window.location.hash || '#/';
    var path = raw.replace(/^#\/?/, '');
    var parts = path.split('?');
    var query = {};
    if (parts[1]) {
      parts[1].split('&').forEach(function (pair) {
        var kv = pair.split('=');
        if (kv[0]) query[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
      });
    }
    return { route: parts[0], query: query };
  }

  function render() {
    var parsed = parseHash();
    var view = ROUTES[parsed.route] || V.dashboard;
    app.innerHTML = view(parsed.query);
    var links = nav.querySelectorAll('a');
    links.forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var route = href.replace(/^#\/?/, '');
      a.classList.toggle('active', route === parsed.route || (route === '' && parsed.route === ''));
    });
    window.scrollTo(0, 0);
  }

  // ---- event wiring (delegated, so it works on every re-render) ----

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var del = t.closest('[data-delete]');
    if (del) {
      S.deleteTransaction(del.getAttribute('data-delete'));
      render();
      return;
    }
    var goalBtn = t.closest('[data-goal-add]');
    if (goalBtn) {
      S.addToGoal(goalBtn.getAttribute('data-goal-add'), Number(goalBtn.getAttribute('data-amount')));
      render();
      return;
    }
    var billBtn = t.closest('[data-bill]');
    if (billBtn) {
      S.toggleBillPaid(billBtn.getAttribute('data-bill'));
      render();
      return;
    }
    if (t.closest('#export-csv')) {
      exportCsv();
      return;
    }
    if (t.closest('#reset-data')) {
      if (window.confirm('Reset the ledger back to the Marlowe household seed data?')) {
        S.reset();
        render();
      }
    }
  });

  document.addEventListener('submit', function (e) {
    e.preventDefault();
    var form = e.target;

    if (form.id === 'add-tx') {
      var data = new FormData(form);
      var amount = Math.abs(Number(data.get('amount')));
      if (!amount || amount <= 0) return;
      var kind = data.get('kind');
      S.addTransaction({
        date: data.get('date') || '2026-11-29',
        desc: String(data.get('desc') || 'Untitled').trim().slice(0, 60),
        category: data.get('category'),
        amount: kind === 'income' ? amount : -amount
      });
      var note = document.getElementById('add-tx-note');
      if (note) note.textContent = 'Added. It is saved and shows in the list below.';
      render();
      return;
    }

    if (form.hasAttribute('data-budget')) {
      var cat = form.getAttribute('data-budget');
      var value = Number(new FormData(form).get('amount'));
      if (value >= 0) {
        S.setBudget(cat, value);
        render();
      }
    }
  });

  // Filters on the transactions page re-render on change, keeping the query
  // in the hash so a filtered view can be bookmarked.
  document.addEventListener('input', function (e) {
    if (e.target.id === 'filter-q') {
      var cat = document.getElementById('filter-cat');
      var q = e.target.value;
      window.location.hash = '#/transactions?cat=' + encodeURIComponent(cat ? cat.value : 'All') +
        (q ? '&q=' + encodeURIComponent(q) : '');
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'filter-cat') {
      var q = document.getElementById('filter-q');
      window.location.hash = '#/transactions?cat=' + encodeURIComponent(e.target.value) +
        (q && q.value ? '&q=' + encodeURIComponent(q.value) : '');
    }
  });

  function exportCsv() {
    var rows = [['Date', 'Description', 'Category', 'Amount (USD)']];
    S.state.transactions.forEach(function (tx) {
      var desc = '"' + String(tx.desc).replace(/"/g, '""') + '"';
      rows.push([tx.date, desc, tx.category, tx.amount.toFixed(2)]);
    });
    var csv = rows.map(function (r) { return r.join(','); }).join('\n');
    var blob = new Blob([csv], { type: 'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pantry-ledger-transactions.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  window.addEventListener('hashchange', render);
  render();
})();
