(() => {
  'use strict';

  const STORAGE_KEY = 'spendwise-local-v1';
  const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Education', 'Travel', 'Personal care', 'Home', 'Other'];
  const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investment', 'Gift', 'Refund', 'Other'];
  const DEFAULT_BUDGETS = { Food: 8000, Transport: 3000, Shopping: 5000, Bills: 6000, Health: 2500, Entertainment: 3000, Education: 4000, Travel: 3000, 'Personal care': 1500, Home: 3000, Other: 2000 };
  const CATEGORY_META = {
    Food: { icon: '◒', color: '#73b38a', bg: '#eaf5ed' },
    Transport: { icon: '↗', color: '#7ba7d2', bg: '#eaf3fb' },
    Shopping: { icon: '◇', color: '#d99b78', bg: '#fff1e9' },
    Bills: { icon: '▤', color: '#9386cd', bg: '#f0edfb' },
    Health: { icon: '＋', color: '#d87f8a', bg: '#fcedef' },
    Entertainment: { icon: '♫', color: '#b59a5e', bg: '#fbf5e8' },
    Education: { icon: '▣', color: '#6ba5a0', bg: '#eaf6f4' },
    Travel: { icon: '✈', color: '#83a7be', bg: '#edf5fa' },
    'Personal care': { icon: '✦', color: '#b18ac5', bg: '#f5eef8' },
    Home: { icon: '⌂', color: '#b9a07a', bg: '#f8f3e9' },
    Salary: { icon: '↙', color: '#66a77e', bg: '#eaf5ed' },
    Freelance: { icon: '✎', color: '#7ba7d2', bg: '#eaf3fb' },
    Business: { icon: '▥', color: '#9386cd', bg: '#f0edfb' },
    Investment: { icon: '↗', color: '#d99b78', bg: '#fff1e9' },
    Gift: { icon: '♡', color: '#d87f8a', bg: '#fcedef' },
    Refund: { icon: '↩', color: '#6ba5a0', bg: '#eaf6f4' },
    Other: { icon: '•', color: '#87968c', bg: '#f0f3f0' }
  };

  const todayISO = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  };
  const isoOf = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const monthOf = (iso) => String(iso || '').slice(0, 7);
  const startOfMonth = () => { const d = new Date(); d.setDate(1); return isoOf(d); };
  const fmtDate = (iso, options = { day: 'numeric', month: 'short', year: 'numeric' }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', options);
  };
  const monthName = (date) => date.toLocaleDateString('en-IN', { month: 'short' });
  const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(Number.isFinite(Number(value)) ? Number(value) : 0);
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const makeId = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'tx-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
  const metaFor = (category) => CATEGORY_META[category] || CATEGORY_META.Other;
  const sortDateDesc = (a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id));
  const categoryOptions = (type, selected = '') => {
    const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    return categories.map((name) => `<option value="${escapeHTML(name)}" ${name === selected ? 'selected' : ''}>${escapeHTML(name)}</option>`).join('');
  };

  function readSavedState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      const transactions = Array.isArray(saved?.transactions) ? saved.transactions.filter((t) =>
        t && typeof t.id === 'string' && typeof t.title === 'string' &&
        (t.type === 'income' || t.type === 'expense') &&
        Number.isFinite(Number(t.amount)) && Number(t.amount) > 0 &&
        /^\d{4}-\d{2}-\d{2}$/.test(String(t.date || '')) &&
        typeof t.category === 'string'
      ).map((t) => ({
        id: t.id, type: t.type, title: t.title.slice(0, 80), amount: Number(t.amount),
        date: t.date, category: t.category, payment: String(t.payment || 'Other').slice(0, 30),
        note: String(t.note || '').slice(0, 240)
      })) : [];
      const budgets = { ...DEFAULT_BUDGETS };
      if (saved?.budgets && typeof saved.budgets === 'object') {
        Object.keys(budgets).forEach((category) => {
          const value = Number(saved.budgets[category]);
          if (Number.isFinite(value) && value >= 0) budgets[category] = value;
        });
      }
      return { transactions, budgets };
    } catch (error) {
      console.warn('Could not read saved Spendwise data:', error);
      return { transactions: [], budgets: { ...DEFAULT_BUDGETS } };
    }
  }

  const state = readSavedState();
  let activeView = 'dashboard';
  let formType = 'expense';
  let toastTimer = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, transactions: state.transactions, budgets: state.budgets }));
      return true;
    } catch (error) {
      console.error('Could not save Spendwise data:', error);
      showToast('Could not save data. Check your browser storage settings.', 'error');
      return false;
    }
  }

  function monthTransactions(type, monthKey = monthOf(todayISO())) {
    return state.transactions.filter((t) => monthOf(t.date) === monthKey && (!type || t.type === type));
  }
  function totalOf(items, type) {
    return items.reduce((sum, t) => sum + ((!type || t.type === type) ? Number(t.amount) : 0), 0);
  }
  function currentExpenseCategoryTotals() {
    const totals = {};
    monthTransactions('expense').forEach((t) => { totals[t.category] = (totals[t.category] || 0) + t.amount; });
    return totals;
  }
  function budgetsTotal() { return Object.values(state.budgets).reduce((sum, value) => sum + Number(value || 0), 0); }

  function showToast(message, type = 'success') {
    const region = document.getElementById('toastRegion');
    if (!region) return;
    const node = document.createElement('div');
    node.className = 'toast' + (type === 'error' ? ' error' : '');
    node.innerHTML = `<span class="toast-icon">${type === 'error' ? '!' : '✓'}</span><span>${escapeHTML(message)}</span>`;
    region.appendChild(node);
    window.setTimeout(() => node.remove(), 3500);
  }

  function setView(view) {
    if (!document.getElementById('view-' + view)) view = 'dashboard';
    activeView = view;
    document.querySelectorAll('.page-view').forEach((node) => node.classList.toggle('active', node.id === 'view-' + view));
    document.querySelectorAll('[data-view]').forEach((node) => {
      if (node.classList.contains('nav-item')) node.classList.toggle('active', node.dataset.view === view);
    });
    const titles = { dashboard: 'Overview', transactions: 'Transactions', analytics: 'Insights', budgets: 'Budgets' };
    document.getElementById('breadcrumbTitle').textContent = titles[view];
    document.getElementById('sidebar').classList.remove('open');
    if (view === 'transactions') renderTransactions();
    if (view === 'analytics') renderInsights();
    if (view === 'budgets') renderBudgets();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderStaticLabels() {
    const now = new Date();
    document.getElementById('todayLabel').textContent = now.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase();
    document.getElementById('currentDateLabel').textContent = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    ['insightsMonthLabel', 'budgetsMonthLabel'].forEach((id) => { document.getElementById(id).textContent = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }); });
    document.getElementById('transactionDate').value = todayISO();
  }

  function renderDashboard() {
    const monthExpenses = monthTransactions('expense');
    const monthIncome = monthTransactions('income');
    const spent = totalOf(monthExpenses);
    const income = totalOf(monthIncome);
    const budget = budgetsTotal();
    const net = income - spent;
    document.getElementById('totalSpent').textContent = money(spent);
    document.getElementById('totalIncome').textContent = money(income);
    document.getElementById('netCashflow').textContent = money(net);
    document.getElementById('netCashflow').style.color = net < 0 ? '#cf786d' : '#203a33';
    document.getElementById('cashflowNote').textContent = net < 0 ? 'Spending is ahead of income' : 'Income minus spending';
    document.getElementById('cashflowSymbol').textContent = net < 0 ? '↘' : '◎';
    document.getElementById('monthlyBudget').textContent = money(budget);
    const percent = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
    document.getElementById('budgetProgress').style.width = percent + '%';
    document.getElementById('budgetProgress').style.background = spent > budget ? '#dc806e' : '';
    document.getElementById('budgetNote').textContent = budget > 0 ? (spent > budget ? money(spent - budget) + ' over budget' : money(budget - spent) + ' remaining') : 'Set your category limits';
    document.getElementById('spentComparison').textContent = monthExpenses.length + (monthExpenses.length === 1 ? ' expense recorded' : ' expenses recorded');
    document.getElementById('bannerSavings').textContent = money(net);
    document.getElementById('transactionCount').textContent = state.transactions.length > 99 ? '99+' : state.transactions.length;
    renderDailyChart();
    renderCategoryChart();
    renderRecentTransactions();
  }

  function renderDailyChart() {
    const holder = document.getElementById('dailyChart');
    const days = [];
    const now = new Date();
    for (let offset = 13; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      days.push({ date: isoOf(d), amount: 0, label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) });
    }
    const daily = new Map(days.map((d) => [d.date, d]));
    state.transactions.filter((t) => t.type === 'expense').forEach((t) => {
      const day = daily.get(t.date);
      if (day) day.amount += t.amount;
    });
    const total = days.reduce((sum, d) => sum + d.amount, 0);
    document.getElementById('trendTotal').textContent = money(total);
    const max = Math.max(...days.map((d) => d.amount), 1);
    const W = 560, H = 135, left = 8, right = 8, top = 12, bottom = 15;
    const x = (i) => left + i * ((W - left - right) / (days.length - 1));
    const y = (v) => H - bottom - (v / max) * (H - top - bottom);
    const points = days.map((d, i) => ({ x: x(i), y: y(d.amount), amount: d.amount, label: d.label }));
    const line = points.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ');
    const area = line + ` L ${points[points.length - 1].x},${H - bottom} L ${points[0].x},${H - bottom} Z`;
    const grid = [0.25, 0.5, 0.75].map((p) => {
      const yy = top + (H - top - bottom) * p;
      return `<line x1="${left}" y1="${yy}" x2="${W - right}" y2="${yy}" stroke="#eef2ee" stroke-dasharray="3 5"/>`;
    }).join('');
    const circles = points.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="${i === points.length - 1 ? 3.7 : 2.2}" fill="${i === points.length - 1 ? '#fff' : '#72b188'}" stroke="#39815b" stroke-width="${i === points.length - 1 ? 2 : 1}" opacity="${p.amount ? 1 : .25}"><title>${escapeHTML(p.label)}: ${money(p.amount)}</title></circle>`).join('');
    holder.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily expenses over the last fourteen days">${grid}<path d="${area}" fill="url(#chartFill)" opacity=".8"/><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#bfe2c8"/><stop offset="100%" stop-color="#eaf6ec" stop-opacity=".15"/></linearGradient></defs><path d="${line}" fill="none" stroke="#438963" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${circles}</svg>`;
    const axis = document.getElementById('dailyChartAxis');
    axis.innerHTML = `<span>${escapeHTML(days[0].label)}</span><span>${escapeHTML(days[4].label)}</span><span>${escapeHTML(days[9].label)}</span><span>${escapeHTML(days[13].label)}</span>`;
  }

  function renderCategoryChart() {
    const holder = document.getElementById('categoryChart');
    const totals = currentExpenseCategoryTotals();
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const sum = entries.reduce((acc, entry) => acc + entry[1], 0);
    if (!entries.length) {
      holder.innerHTML = '<div class="chart-empty">Categories will show up here after you record an expense.</div>';
      return;
    }
    holder.innerHTML = entries.map(([category, value]) => {
      const meta = metaFor(category);
      const share = sum > 0 ? Math.round((value / sum) * 100) : 0;
      return `<div class="category-row"><span class="category-symbol" style="background:${meta.bg};color:${meta.color}">${meta.icon}</span><div class="category-info"><div class="category-info-top"><strong>${escapeHTML(category)}</strong><span>${money(value)}</span></div><div class="category-bar"><span style="width:${share}%;background:${meta.color}"></span></div></div><span class="category-percent">${share}%</span></div>`;
    }).join('');
  }

  function transactionRow(t, includeActions = true) {
    const meta = metaFor(t.category);
    const positive = t.type === 'income';
    const title = escapeHTML(t.title);
    const note = t.note ? `<small>${escapeHTML(t.note)}</small>` : `<small>${positive ? 'Income' : 'Expense'} · ${escapeHTML(t.payment || 'Other')}</small>`;
    return `<tr><td><div class="transaction-name"><span class="transaction-symbol" style="background:${meta.bg};color:${meta.color}">${meta.icon}</span><div><strong title="${title}">${title}</strong>${note}</div></div></td><td><span class="category-tag"><span style="color:${meta.color}">${meta.icon}</span>${escapeHTML(t.category)}</span></td><td>${escapeHTML(fmtDate(t.date, { day: 'numeric', month: 'short', year: 'numeric' }))}</td><td class="payment-cell">${escapeHTML(t.payment || 'Other')}</td><td class="amount-cell ${positive ? 'amount-positive' : ''}">${positive ? '+' : '−'}${escapeHTML(money(t.amount))}</td><td>${includeActions ? `<div class="row-actions"><button class="row-action" data-edit="${escapeHTML(t.id)}" aria-label="Edit ${title}" title="Edit">✎</button><button class="row-action delete" data-delete="${escapeHTML(t.id)}" aria-label="Delete ${title}" title="Delete">×</button></div>` : ''}</td></tr>`;
  }

  function renderRecentTransactions() {
    const recent = [...state.transactions].sort(sortDateDesc).slice(0, 5);
    const body = document.getElementById('recentTransactions');
    const empty = document.getElementById('recentEmpty');
    body.innerHTML = recent.map((t) => transactionRow(t)).join('');
    empty.style.display = recent.length ? 'none' : 'flex';
    document.querySelector('#view-dashboard .transaction-table-wrap').style.display = recent.length ? '' : 'none';
  }

  function buildCategoryFilter() {
    const select = document.getElementById('categoryFilter');
    const selected = select.value || 'all';
    const existing = new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES, ...state.transactions.map((t) => t.category)]);
    select.innerHTML = '<option value="all">All categories</option>' + [...existing].sort().map((name) => `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join('');
    select.value = existing.has(selected) ? selected : 'all';
  }

  function filteredTransactions() {
    const q = document.getElementById('searchInput').value.trim().toLowerCase();
    const type = document.getElementById('typeFilter').value;
    const category = document.getElementById('categoryFilter').value;
    const sort = document.getElementById('sortFilter').value;
    let list = state.transactions.filter((t) => {
      const matchesSearch = !q || [t.title, t.category, t.note, t.payment, t.date].some((v) => String(v || '').toLowerCase().includes(q));
      return matchesSearch && (type === 'all' || t.type === type) && (category === 'all' || t.category === category);
    });
    if (sort === 'newest') list.sort(sortDateDesc);
    if (sort === 'oldest') list.sort((a, b) => a.date.localeCompare(b.date));
    if (sort === 'highest') list.sort((a, b) => b.amount - a.amount);
    if (sort === 'lowest') list.sort((a, b) => a.amount - b.amount);
    return list;
  }

  function renderTransactions() {
    buildCategoryFilter();
    const list = filteredTransactions();
    const expenses = totalOf(list, 'expense');
    const income = totalOf(list, 'income');
    document.getElementById('allCount').textContent = list.length.toLocaleString('en-IN');
    document.getElementById('allExpenses').textContent = money(expenses);
    document.getElementById('allIncome').textContent = money(income);
    document.getElementById('allTransactionsBody').innerHTML = list.map((t) => transactionRow(t)).join('');
    const empty = document.getElementById('transactionsEmpty');
    empty.classList.toggle('hidden', list.length > 0);
    document.querySelector('#view-transactions .transaction-table-wrap').classList.toggle('hidden', list.length === 0);
    document.getElementById('transactionsFoot').innerHTML = `<span>Showing ${list.length} of ${state.transactions.length} transactions</span><span>${list.length ? 'Amounts shown in Indian rupees (₹)' : 'Try a different filter or add a transaction.'}</span>`;
  }

  function renderInsights() {
    const allMonthExpenses = monthTransactions('expense');
    const spent = totalOf(allMonthExpenses);
    const income = totalOf(monthTransactions('income'));
    const now = new Date();
    document.getElementById('insightSpent').textContent = money(spent);
    document.getElementById('dailyAverage').textContent = money(spent / now.getDate());
    const largest = [...allMonthExpenses].sort((a, b) => b.amount - a.amount)[0];
    document.getElementById('largestExpense').textContent = money(largest ? largest.amount : 0);
    document.getElementById('largestExpenseName').textContent = largest ? largest.title : 'No expenses this month';
    document.getElementById('insightCount').textContent = state.transactions.length.toLocaleString('en-IN');
    const totals = currentExpenseCategoryTotals();
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((s, e) => s + e[1], 0);
    const categoryHolder = document.getElementById('insightCategories');
    if (!entries.length) categoryHolder.innerHTML = '<div class="chart-empty">Add transactions to discover your spending patterns.</div>';
    else categoryHolder.innerHTML = entries.map(([cat, val]) => {
      const meta = metaFor(cat);
      const pct = total ? val / total * 100 : 0;
      return `<div class="insight-category-row"><span class="category-symbol" style="background:${meta.bg};color:${meta.color}">${meta.icon}</span><div class="insight-cat-main"><div class="insight-cat-top"><strong>${escapeHTML(cat)}</strong><span>${money(val)}</span></div><div class="category-bar"><span style="width:${pct}%;background:${meta.color}"></span></div></div><span class="insight-share">${pct.toFixed(1)}% of spending</span></div>`;
    }).join('');
    renderMonthlyChart();
    const totalBudget = budgetsTotal();
    const remaining = totalBudget - spent;
    if (!state.transactions.length) {
      document.getElementById('tipTitle').textContent = 'Clarity comes from consistency.';
      document.getElementById('tipText').textContent = 'Log your everyday spending to spot patterns you might otherwise miss.';
    } else if (spent > totalBudget) {
      document.getElementById('tipTitle').textContent = 'You are past your planned budget.';
      document.getElementById('tipText').textContent = 'Review category limits and recent expenses to decide what to adjust next.';
    } else if (remaining >= totalBudget * 0.25) {
      document.getElementById('tipTitle').textContent = 'You have room to breathe.';
      document.getElementById('tipText').textContent = 'Your spending is within your total budget. Keep tracking the little things to stay on course.';
    } else {
      document.getElementById('tipTitle').textContent = 'You are getting close to your limit.';
      document.getElementById('tipText').textContent = 'A quick look at your category breakdown can help you decide where to ease up.';
    }
  }

  function renderMonthlyChart() {
    const holder = document.getElementById('monthlyChart');
    const now = new Date();
    const months = [];
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = monthOf(isoOf(d));
      months.push({ key, label: monthName(d), amount: totalOf(state.transactions.filter((t) => t.type === 'expense' && monthOf(t.date) === key)) });
    }
    const max = Math.max(...months.map((m) => m.amount), 1);
    holder.innerHTML = months.map((m, index) => {
      const height = m.amount ? Math.max(4, m.amount / max * 100) : 2;
      return `<div class="month-col"><div class="month-bar-track"><div class="month-bar ${index === months.length - 1 ? 'current' : ''}" style="height:${height}%" title="${escapeHTML(m.label)}: ${money(m.amount)}"></div></div><span class="month-label">${escapeHTML(m.label)}</span></div>`;
    }).join('');
  }

  function renderBudgets() {
    const monthSpend = currentExpenseCategoryTotals();
    const totalBudget = budgetsTotal();
    const totalSpent = Object.values(monthSpend).reduce((s, v) => s + v, 0);
    const ratio = totalBudget > 0 ? totalSpent / totalBudget : 0;
    const progress = Math.min(100, ratio * 100);
    document.getElementById('budgetOverviewTotal').textContent = money(totalBudget);
    document.getElementById('budgetOverviewCaption').textContent = 'Across ' + Object.keys(state.budgets).length + ' categories';
    document.getElementById('budgetOverviewProgress').style.width = progress + '%';
    document.getElementById('budgetOverviewProgress').style.background = ratio > 1 ? '#dd816f' : '';
    document.getElementById('budgetOverviewSpent').textContent = money(totalSpent) + ' spent';
    document.getElementById('budgetOverviewLeft').textContent = (ratio > 1 ? money(totalSpent - totalBudget) + ' over limit' : money(totalBudget - totalSpent) + ' remaining');
    document.getElementById('budgetPercent').textContent = Math.round(ratio * 100) + '%';
    const ring = document.querySelector('.budget-ring');
    const degrees = Math.min(360, Math.round(progress * 3.6));
    ring.style.background = `conic-gradient(${ratio > 1 ? '#dd816f' : '#438961'} 0deg ${degrees}deg, #dcebe0 ${degrees}deg 360deg)`;
    document.getElementById('budgetCards').innerHTML = Object.entries(state.budgets).map(([category, limit]) => {
      const meta = metaFor(category);
      const spent = monthSpend[category] || 0;
      const percent = limit > 0 ? spent / limit * 100 : (spent > 0 ? 100 : 0);
      const capped = Math.min(100, percent);
      const over = spent > limit;
      const remaining = limit - spent;
      return `<article class="budget-card"><div class="budget-card-header"><span class="category-symbol" style="background:${meta.bg};color:${meta.color}">${meta.icon}</span><div class="budget-card-title"><strong>${escapeHTML(category)}</strong><span>${percent.toFixed(0)}% of limit used</span></div><div class="budget-used"><strong>${money(spent)}</strong>spent</div></div><div class="budget-progress"><span style="width:${capped}%;background:${over ? '#df8975' : meta.color}"></span></div><div class="budget-card-bottom"><span>${over ? money(Math.abs(remaining)) + ' over limit' : money(remaining) + ' remaining'} · Limit ${money(limit)}</span><button class="budget-edit" data-budget="${escapeHTML(category)}">Edit limit</button></div></article>`;
    }).join('');
  }

  function openModal(type = 'expense', transaction = null) {
    formType = transaction?.type || type;
    const modal = document.getElementById('transactionModal');
    document.getElementById('transactionForm').reset();
    document.getElementById('transactionId').value = transaction?.id || '';
    document.getElementById('transactionTitle').value = transaction?.title || '';
    document.getElementById('transactionAmount').value = transaction?.amount ?? '';
    document.getElementById('transactionDate').value = transaction?.date || todayISO();
    document.getElementById('transactionNote').value = transaction?.note || '';
    document.getElementById('transactionPayment').value = transaction?.payment || 'UPI';
    document.getElementById('modalTitle').textContent = transaction ? 'Edit transaction' : 'Add transaction';
    document.getElementById('saveTransactionBtn').innerHTML = transaction ? 'Save changes <span>→</span>' : 'Save transaction <span>→</span>';
    document.getElementById('formError').textContent = '';
    document.querySelectorAll('.type-option').forEach((button) => button.classList.toggle('active', button.dataset.type === formType));
    document.getElementById('transactionCategory').innerHTML = categoryOptions(formType, transaction?.category || (formType === 'income' ? 'Salary' : 'Food'));
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => document.getElementById('transactionTitle').focus(), 30);
  }

  function closeModal() {
    const modal = document.getElementById('transactionModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function saveTransaction(event) {
    event.preventDefault();
    const id = document.getElementById('transactionId').value;
    const title = document.getElementById('transactionTitle').value.trim();
    const amount = Number(document.getElementById('transactionAmount').value);
    const date = document.getElementById('transactionDate').value;
    const category = document.getElementById('transactionCategory').value;
    const payment = document.getElementById('transactionPayment').value;
    const note = document.getElementById('transactionNote').value.trim();
    const error = document.getElementById('formError');
    if (!title) { error.textContent = 'Please enter a description.'; return; }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000) { error.textContent = 'Enter an amount greater than ₹0 and less than ₹1,00,00,00,000.'; return; }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { error.textContent = 'Please choose a valid date.'; return; }
    if (!category) { error.textContent = 'Please choose a category.'; return; }
    const transaction = { id: id || makeId(), type: formType, title, amount: Math.round(amount * 100) / 100, date, category, payment, note };
    if (id) {
      const index = state.transactions.findIndex((t) => t.id === id);
      if (index !== -1) state.transactions[index] = transaction;
      else state.transactions.push(transaction);
    } else {
      state.transactions.push(transaction);
    }
    saveState();
    closeModal();
    renderAll();
    showToast(id ? 'Transaction updated.' : (formType === 'income' ? 'Income added.' : 'Expense added.'));
    if (activeView === 'transactions') renderTransactions();
  }

  function editTransaction(id) {
    const transaction = state.transactions.find((t) => t.id === id);
    if (transaction) openModal(transaction.type, transaction);
  }

  function deleteTransaction(id) {
    const transaction = state.transactions.find((t) => t.id === id);
    if (!transaction) return;
    if (!window.confirm('Delete "' + transaction.title + '"? This cannot be undone.')) return;
    state.transactions = state.transactions.filter((t) => t.id !== id);
    saveState();
    renderAll();
    showToast('Transaction deleted.');
  }

  function renderAll() {
    renderDashboard();
    if (activeView === 'transactions') renderTransactions();
    if (activeView === 'analytics') renderInsights();
    if (activeView === 'budgets') renderBudgets();
  }

  function downloadBlob(contents, filename, mime) {
    const blob = new Blob([contents], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportBackup() {
    const backup = { app: 'Spendwise', version: 1, exportedAt: new Date().toISOString(), transactions: state.transactions, budgets: state.budgets };
    downloadBlob(JSON.stringify(backup, null, 2), 'spendwise-backup-' + todayISO() + '.json', 'application/json');
    showToast('Your backup is ready to save.');
  }

  function exportCSV() {
    const list = filteredTransactions();
    const headers = ['Date', 'Type', 'Description', 'Category', 'Amount (INR)', 'Payment method', 'Note'];
    const quote = (value) => '"' + String(value ?? '').replace(/"/g, '""') + '"';
    const rows = list.map((t) => [t.date, t.type, t.title, t.category, Number(t.amount).toFixed(2), t.payment, t.note].map(quote).join(','));
    downloadBlob('\ufeff' + [headers.map(quote).join(','), ...rows].join('\r\n'), 'spendwise-transactions-' + todayISO() + '.csv', 'text/csv;charset=utf-8');
    showToast('CSV exported.');
  }

  function importBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || !Array.isArray(parsed.transactions)) throw new Error('This file does not contain a Spendwise transaction list.');
        const backupTransactions = parsed.transactions.filter((t) =>
          t && typeof t.id === 'string' && typeof t.title === 'string' &&
          (t.type === 'income' || t.type === 'expense') &&
          Number.isFinite(Number(t.amount)) && Number(t.amount) > 0 &&
          /^\d{4}-\d{2}-\d{2}$/.test(String(t.date || '')) && typeof t.category === 'string'
        ).map((t) => ({ id: t.id, type: t.type, title: t.title.slice(0, 80), amount: Number(t.amount), date: t.date, category: t.category, payment: String(t.payment || 'Other').slice(0, 30), note: String(t.note || '').slice(0, 240) }));
        if (backupTransactions.length !== parsed.transactions.length) throw new Error('Some records are invalid. No data was imported.');
        if (!window.confirm('Import ' + backupTransactions.length + ' transactions and replace your current Spendwise data? Export a backup first if you want to keep the current version.')) return;
        state.transactions = backupTransactions;
        if (parsed.budgets && typeof parsed.budgets === 'object') {
          Object.keys(state.budgets).forEach((category) => {
            const n = Number(parsed.budgets[category]);
            if (Number.isFinite(n) && n >= 0) state.budgets[category] = n;
          });
        }
        saveState();
        renderAll();
        showToast('Backup imported successfully.');
      } catch (error) {
        showToast(error.message || 'That file could not be imported.', 'error');
      }
    };
    reader.onerror = () => showToast('Unable to read the selected file.', 'error');
    reader.readAsText(file);
  }

  function editBudget(category) {
    const current = state.budgets[category];
    const answer = window.prompt('Monthly budget for ' + category + ' (₹):', String(current));
    if (answer === null) return;
    const value = Number(answer.trim());
    if (answer.trim() === '' || !Number.isFinite(value) || value < 0 || value > 1000000000) {
      showToast('Enter a valid budget from ₹0 to ₹1,00,00,00,000.', 'error');
      return;
    }
    state.budgets[category] = Math.round(value * 100) / 100;
    saveState();
    renderAll();
    showToast(category + ' budget updated.');
  }

  function resetBudgets() {
    if (!window.confirm('Reset all category limits to the suggested amounts? Your transactions will not be changed.')) return;
    state.budgets = { ...DEFAULT_BUDGETS };
    saveState();
    renderAll();
    showToast('Suggested budgets restored.');
  }

  function loadDemoData() {
    if (state.transactions.length && !window.confirm('This will add sample transactions alongside the data already here. Continue?')) return;
    const now = new Date();
    const dateAt = (monthOffset, day) => {
      const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, day);
      return isoOf(new Date(d.getFullYear(), d.getMonth(), Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())));
    };
    const sample = [
      ['expense', 'Weekly groceries', 1850, 'Food', dateAt(0, Math.max(1, now.getDate() - 1)), 'UPI'],
      ['expense', 'Metro & cab rides', 460, 'Transport', dateAt(0, Math.max(1, now.getDate() - 2)), 'UPI'],
      ['income', 'Monthly stipend', 12000, 'Salary', dateAt(0, Math.min(3, now.getDate())), 'Bank transfer'],
      ['expense', 'Coffee with friends', 380, 'Food', dateAt(0, Math.max(1, now.getDate() - 4)), 'UPI'],
      ['expense', 'Streaming subscription', 299, 'Entertainment', dateAt(0, Math.max(1, now.getDate() - 5)), 'Debit card'],
      ['expense', 'Phone recharge', 399, 'Bills', dateAt(0, Math.max(1, now.getDate() - 7)), 'UPI'],
      ['expense', 'New notebook', 250, 'Education', dateAt(-1, 14), 'Cash'],
      ['expense', 'Weekend dinner', 920, 'Food', dateAt(-1, 18), 'UPI'],
      ['income', 'Freelance project', 4500, 'Freelance', dateAt(-1, 20), 'Bank transfer'],
      ['expense', 'Sneakers', 2299, 'Shopping', dateAt(-2, 8), 'Credit card'],
      ['expense', 'Doctor visit', 600, 'Health', dateAt(-2, 16), 'UPI'],
      ['expense', 'Train tickets', 1450, 'Travel', dateAt(-3, 11), 'Debit card'],
      ['income', 'Monthly stipend', 12000, 'Salary', dateAt(-1, 3), 'Bank transfer'],
      ['expense', 'Electricity bill', 1650, 'Bills', dateAt(-1, 9), 'UPI']
    ].map(([type, title, amount, category, date, payment]) => ({ id: makeId(), type, title, amount, category, date, payment, note: '' }));
    state.transactions.push(...sample);
    saveState();
    renderAll();
    showToast('Sample transactions added. Explore and edit them freely.');
  }

  function bindEvents() {
    document.addEventListener('click', (event) => {
      const viewButton = event.target.closest('[data-view]');
      if (viewButton) { event.preventDefault(); setView(viewButton.dataset.view); return; }
      const editButton = event.target.closest('[data-edit]');
      if (editButton) { editTransaction(editButton.dataset.edit); return; }
      const deleteButton = event.target.closest('[data-delete]');
      if (deleteButton) { deleteTransaction(deleteButton.dataset.delete); return; }
      const budgetButton = event.target.closest('[data-budget]');
      if (budgetButton) { editBudget(budgetButton.dataset.budget); return; }
    });

    ['addTransactionTop', 'addTransactionList', 'bannerAddBtn', 'emptyAddBtn'].forEach((id) => {
      const button = document.getElementById(id);
      if (button) button.addEventListener('click', () => openModal('expense'));
    });
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelModal').addEventListener('click', closeModal);
    document.getElementById('transactionModal').addEventListener('click', (event) => {
      if (event.target.id === 'transactionModal') closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeModal();
    });
    document.querySelectorAll('.type-option').forEach((button) => button.addEventListener('click', () => {
      formType = button.dataset.type;
      document.querySelectorAll('.type-option').forEach((b) => b.classList.toggle('active', b === button));
      const current = document.getElementById('transactionCategory').value;
      const categories = formType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      document.getElementById('transactionCategory').innerHTML = categoryOptions(formType, categories.includes(current) ? current : (formType === 'income' ? 'Salary' : 'Food'));
    }));
    document.getElementById('transactionForm').addEventListener('submit', saveTransaction);
    ['searchInput', 'typeFilter', 'categoryFilter', 'sortFilter'].forEach((id) => {
      document.getElementById(id).addEventListener(id === 'searchInput' ? 'input' : 'change', renderTransactions);
    });
    document.getElementById('resetFiltersBtn').addEventListener('click', () => {
      document.getElementById('searchInput').value = '';
      document.getElementById('typeFilter').value = 'all';
      document.getElementById('categoryFilter').value = 'all';
      document.getElementById('sortFilter').value = 'newest';
      renderTransactions();
    });
    document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
    document.getElementById('exportDataBtn').addEventListener('click', exportBackup);
    document.getElementById('importDataBtn').addEventListener('click', () => document.getElementById('importFile').click());
    document.getElementById('importFile').addEventListener('change', (event) => {
      importBackup(event.target.files && event.target.files[0]);
      event.target.value = '';
    });
    document.getElementById('resetBudgetsBtn').addEventListener('click', resetBudgets);
    document.getElementById('loadDemoBtn').addEventListener('click', loadDemoData);
    document.getElementById('mobileMenu').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
  }

  function init() {
    renderStaticLabels();
    document.getElementById('transactionCategory').innerHTML = categoryOptions('expense', 'Food');
    document.getElementById('categoryFilter').innerHTML = '<option value="all">All categories</option>';
    bindEvents();
    renderAll();
  }

  init();
})();