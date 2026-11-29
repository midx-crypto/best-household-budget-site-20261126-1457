// Charts for The Pantry Ledger: hand-built SVG, no library.
// A donut for spending by category and grouped bars for cash flow and trends.

(function () {
  var COLORS = {
    'Housing': '#1e4d38',
    'Groceries': '#c96f4a',
    'Utilities': '#e0a458',
    'Transport': '#7a9b76',
    'Dining Out': '#a8513c',
    'Kids': '#4a7a96',
    'Health': '#8a6fa8',
    'Fun': '#d4a0a0',
    'Savings': '#3f6b4f'
  };

  function colorFor(category) {
    return COLORS[category] || '#888888';
  }

  // A donut chart: slices is [{ label, value }]. Returns an SVG string with a
  // legend beside it. The centre shows the total.
  function donut(slices, totalLabel) {
    var total = slices.reduce(function (s, x) { return s + x.value; }, 0);
    if (total <= 0) return '<p class="empty">No spending recorded yet.</p>';
    var size = 190;
    var cx = size / 2;
    var cy = size / 2;
    var r = 78;
    var inner = 52;
    var start = -Math.PI / 2;
    var paths = '';
    slices.forEach(function (s) {
      var frac = s.value / total;
      var end = start + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x1 = cx + r * Math.cos(start);
      var y1 = cy + r * Math.sin(start);
      var x2 = cx + r * Math.cos(end);
      var y2 = cy + r * Math.sin(end);
      var ix1 = cx + inner * Math.cos(end);
      var iy1 = cy + inner * Math.sin(end);
      var ix2 = cx + inner * Math.cos(start);
      var iy2 = cy + inner * Math.sin(start);
      paths += '<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        ' L ' + ix1.toFixed(1) + ' ' + iy1.toFixed(1) +
        ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + ix2.toFixed(1) + ' ' + iy2.toFixed(1) +
        ' Z" fill="' + colorFor(s.label) + '"><title>' + s.label + ': ' + s.value.toFixed(0) + '</title></path>';
      start = end;
    });
    var legend = slices.map(function (s) {
      var share = Math.round((s.value / total) * 100);
      return '<li><span class="swatch" style="background:' + colorFor(s.label) + '"></span>' +
        s.label + ' <b>' + share + '%</b></li>';
    }).join('');
    return '<div class="donut-wrap">' +
      '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Spending by category">' +
      paths +
      '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-total">' +
      '$' + Math.round(total).toLocaleString('en-US') + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="donut-label">' + totalLabel + '</text>' +
      '</svg><ul class="legend">' + legend + '</ul></div>';
  }

  // Grouped bars: groups is [{ label, a, b }], a is income, b is spending.
  // Values are scaled to the tallest bar; each bar is labelled with its value.
  function cashFlowBars(groups) {
    var max = 0;
    groups.forEach(function (g) {
      max = Math.max(max, g.a, g.b);
    });
    if (max <= 0) max = 1;
    var height = 170;
    var baseline = height - 24;
    var rows = groups.map(function (g) {
      var ha = Math.max(4, Math.round((g.a / max) * (baseline - 34)));
      var hb = Math.max(4, Math.round((g.b / max) * (baseline - 34)));
      return '<div class="bar-group">' +
        '<div class="bar-pair">' +
        '<div class="bar bar-in" style="height:' + ha + 'px" title="Income ' + g.a.toFixed(0) + '"><span>$' + Math.round(g.a).toLocaleString('en-US') + '</span></div>' +
        '<div class="bar bar-out" style="height:' + hb + 'px" title="Spent ' + g.b.toFixed(0) + '"><span>$' + Math.round(g.b).toLocaleString('en-US') + '</span></div>' +
        '</div><div class="bar-month">' + g.label + '</div></div>';
    }).join('');
    return '<div class="bars" style="height:' + height + 'px">' + rows + '</div>' +
      '<p class="chart-key"><span class="key-in"></span> Income &nbsp; <span class="key-out"></span> Spent</p>';
  }

  window.PantryCharts = {
    donut: donut,
    cashFlowBars: cashFlowBars,
    colorFor: colorFor
  };
})();
