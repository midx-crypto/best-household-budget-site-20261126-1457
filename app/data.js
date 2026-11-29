// Seed data for The Pantry Ledger: the Marlowe household, November 2026.
// Amounts are in US dollars. Spending is a negative amount, income positive.
// Every figure on the site is computed from these rows, so the totals always agree.

window.PANTRY_SEED = {
  household: {
    name: 'The Marlowe Household',
    members: 'Dan & Priya Marlowe, with Maya (9) and Leo (6)',
    month: 'November 2026',
    currency: 'USD'
  },

  // Monthly spending plans for the nine budget categories.
  budgets: {
    'Housing': 1850,
    'Groceries': 720,
    'Utilities': 310,
    'Transport': 380,
    'Dining Out': 240,
    'Kids': 300,
    'Health': 220,
    'Fun': 180,
    'Savings': 1200
  },

  // Savings goals: what is saved so far and the target.
  goals: [
    { id: 'emergency', name: 'Emergency fund', saved: 7850, target: 10000, note: 'Six months of essentials, for the unexpected.' },
    { id: 'roof', name: 'New roof', saved: 2300, target: 4500, note: 'The roofer quoted $4,500 for spring 2027.' },
    { id: 'trip', name: 'Summer trip', saved: 1150, target: 2400, note: 'A week at the coast in July, train and cabin included.' },
    { id: 'bikes', name: "Kids' bikes", saved: 420, target: 650, note: 'Two bikes for Maya and Leo by Christmas.' }
  ],

  // Recurring bills. dueDay is the day of the month. paidNov is November's status.
  bills: [
    { id: 'mortgage', name: 'Mortgage', payee: 'First National Bank', amount: 1650.00, dueDay: 1, autopay: true, paidNov: true },
    { id: 'netflix', name: 'Netflix', payee: 'Netflix', amount: 15.49, dueDay: 4, autopay: true, paidNov: true },
    { id: 'electric', name: 'Electric bill', payee: 'City Power', amount: 118.40, dueDay: 5, autopay: false, paidNov: true },
    { id: 'water', name: 'Water bill', payee: 'City Water', amount: 54.60, dueDay: 10, autopay: false, paidNov: true },
    { id: 'piano', name: 'Piano lessons', payee: 'Ms. Alvarez', amount: 120.00, dueDay: 13, autopay: false, paidNov: true },
    { id: 'internet', name: 'Internet', payee: 'Comcast', amount: 89.99, dueDay: 14, autopay: true, paidNov: true },
    { id: 'phone', name: 'Phone plan', payee: 'Tello Mobile', amount: 68.00, dueDay: 18, autopay: true, paidNov: true },
    { id: 'gym', name: 'Gym membership', payee: 'Riverside Fitness', amount: 29.99, dueDay: 24, autopay: true, paidNov: true },
    { id: 'insurance', name: 'Car insurance', payee: 'SafeDrive Mutual', amount: 112.00, dueDay: 27, autopay: true, paidNov: true },
    { id: 'spotify', name: 'Spotify', payee: 'Spotify', amount: 11.99, dueDay: 29, autopay: true, paidNov: false }
  ],

  // Monthly income and spending totals for June to September 2026, used by the
  // six-month trend on the Reports page. October and November are computed live
  // from the transactions below, so the chart always matches the tables.
  pastMonths: [
    { month: 'Jun 2026', income: 6700, spent: 5120 },
    { month: 'Jul 2026', income: 6850, spent: 5310 },
    { month: 'Aug 2026', income: 6900, spent: 5480 },
    { month: 'Sep 2026', income: 6850, spent: 5205 }
  ],

  // Every transaction, newest first within each month. id is stable for deletes.
  transactions: [
    // ---- November 2026 ----
    { id: 't-nov-29', date: '2026-11-29', desc: 'Coffee and pastries', category: 'Dining Out', amount: -18.40 },
    { id: 't-nov-28', date: '2026-11-28', desc: 'Transfer to savings', category: 'Savings', amount: -1200.00 },
    { id: 't-nov-27', date: '2026-11-27', desc: 'Car insurance premium', category: 'Transport', amount: -112.00 },
    { id: 't-nov-26', date: '2026-11-26', desc: 'Thanksgiving groceries', category: 'Groceries', amount: -96.30 },
    { id: 't-nov-25', date: '2026-11-25', desc: 'Safeway weekly shop', category: 'Groceries', amount: -118.64 },
    { id: 't-nov-24', date: '2026-11-24', desc: 'Gym membership', category: 'Health', amount: -29.99 },
    { id: 't-nov-23', date: '2026-11-23', desc: "Kids' books", category: 'Kids', amount: -28.90 },
    { id: 't-nov-22', date: '2026-11-22', desc: 'Metro card top-up', category: 'Transport', amount: -34.00 },
    { id: 't-nov-21', date: '2026-11-21', desc: 'Pizza delivery', category: 'Dining Out', amount: -31.60 },
    { id: 't-nov-20', date: '2026-11-20', desc: 'Etsy shop sales', category: 'Income', amount: 500.00 },
    { id: 't-nov-20b', date: '2026-11-20', desc: 'Farmers market', category: 'Groceries', amount: -52.40 },
    { id: 't-nov-19', date: '2026-11-19', desc: 'Movie night at AMC', category: 'Fun', amount: -38.00 },
    { id: 't-nov-18', date: '2026-11-18', desc: 'Dentist copay', category: 'Health', amount: -45.00 },
    { id: 't-nov-17', date: '2026-11-17', desc: 'Shell petrol', category: 'Transport', amount: -41.75 },
    { id: 't-nov-16', date: '2026-11-16', desc: 'Target household goods', category: 'Groceries', amount: -93.18 },
    { id: 't-nov-15', date: '2026-11-15', desc: 'Chipotle lunch', category: 'Dining Out', amount: -28.75 },
    { id: 't-nov-14', date: '2026-11-14', desc: 'Internet bill', category: 'Utilities', amount: -89.99 },
    { id: 't-nov-13', date: '2026-11-13', desc: 'Freelance design work', category: 'Income', amount: 950.00 },
    { id: 't-nov-13b', date: '2026-11-13', desc: 'Piano lessons', category: 'Kids', amount: -120.00 },
    { id: 't-nov-12', date: '2026-11-12', desc: 'Uber to airport', category: 'Transport', amount: -22.50 },
    { id: 't-nov-11', date: '2026-11-11', desc: 'Costco monthly run', category: 'Groceries', amount: -187.42 },
    { id: 't-nov-10', date: '2026-11-10', desc: 'Water bill', category: 'Utilities', amount: -54.60 },
    { id: 't-nov-09', date: '2026-11-09', desc: "Kids' soccer fees", category: 'Kids', amount: -75.00 },
    { id: 't-nov-08', date: '2026-11-08', desc: 'CVS pharmacy', category: 'Health', amount: -32.18 },
    { id: 't-nov-07', date: '2026-11-07', desc: 'Olive Garden dinner', category: 'Dining Out', amount: -64.30 },
    { id: 't-nov-06', date: '2026-11-06', desc: "Trader Joe's", category: 'Groceries', amount: -86.75 },
    { id: 't-nov-05', date: '2026-11-05', desc: 'Electric bill', category: 'Utilities', amount: -118.40 },
    { id: 't-nov-04', date: '2026-11-04', desc: 'Netflix subscription', category: 'Fun', amount: -15.49 },
    { id: 't-nov-03', date: '2026-11-03', desc: 'Shell petrol', category: 'Transport', amount: -48.20 },
    { id: 't-nov-02', date: '2026-11-02', desc: 'Whole Foods Market', category: 'Groceries', amount: -142.35 },
    { id: 't-nov-01', date: '2026-11-01', desc: 'Monthly salary', category: 'Income', amount: 5400.00 },
    { id: 't-nov-01b', date: '2026-11-01', desc: 'Mortgage payment', category: 'Housing', amount: -1650.00 },
    // ---- October 2026 ----
    { id: 't-oct-30', date: '2026-10-30', desc: 'Etsy shop sales', category: 'Income', amount: 500.00 },
    { id: 't-oct-28', date: '2026-10-28', desc: 'Transfer to savings', category: 'Savings', amount: -1200.00 },
    { id: 't-oct-27', date: '2026-10-27', desc: 'Water bill', category: 'Utilities', amount: -51.20 },
    { id: 't-oct-26', date: '2026-10-26', desc: 'Movie night', category: 'Fun', amount: -32.00 },
    { id: 't-oct-24', date: '2026-10-24', desc: 'Target household goods', category: 'Groceries', amount: -77.45 },
    { id: 't-oct-22', date: '2026-10-22', desc: 'Uber downtown', category: 'Transport', amount: -19.80 },
    { id: 't-oct-21', date: '2026-10-21', desc: 'School supplies', category: 'Kids', amount: -45.30 },
    { id: 't-oct-20', date: '2026-10-20', desc: 'Doctor visit copay', category: 'Health', amount: -60.00 },
    { id: 't-oct-18', date: '2026-10-18', desc: 'Dance class', category: 'Kids', amount: -90.00 },
    { id: 't-oct-16', date: '2026-10-16', desc: 'Costco monthly run', category: 'Groceries', amount: -176.85 },
    { id: 't-oct-15', date: '2026-10-15', desc: 'Car service and oil', category: 'Transport', amount: -210.00 },
    { id: 't-oct-14', date: '2026-10-14', desc: 'Internet bill', category: 'Utilities', amount: -89.99 },
    { id: 't-oct-13', date: '2026-10-13', desc: 'Freelance design work', category: 'Income', amount: 950.00 },
    { id: 't-oct-11', date: '2026-10-11', desc: 'Neighbourhood restaurant', category: 'Dining Out', amount: -58.75 },
    { id: 't-oct-09', date: '2026-10-09', desc: "Trader Joe's", category: 'Groceries', amount: -94.10 },
    { id: 't-oct-07', date: '2026-10-07', desc: 'Shell petrol', category: 'Transport', amount: -52.40 },
    { id: 't-oct-05', date: '2026-10-05', desc: 'Electric bill', category: 'Utilities', amount: -121.55 },
    { id: 't-oct-03', date: '2026-10-03', desc: 'Whole Foods Market', category: 'Groceries', amount: -158.20 },
    { id: 't-oct-02', date: '2026-10-02', desc: 'Monthly salary', category: 'Income', amount: 5400.00 },
    { id: 't-oct-01', date: '2026-10-01', desc: 'Mortgage payment', category: 'Housing', amount: -1650.00 }
  ]
};
