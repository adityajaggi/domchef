{
const D = window.DC;
const $ = id => document.getElementById(id);
const inr = n => (n < 0 ? '(' : '') + '₹' + Math.abs(Math.round(n)).toLocaleString('en-IN') + (n < 0 ? ')' : '');
const lakh = n => '₹' + (n / 1e5).toLocaleString('en-IN', {maximumFractionDigits: 1}) + ' lakh';
const cr = n => '₹' + (n / 1e7).toLocaleString('en-IN', {maximumFractionDigits: 2}) + ' Cr';
const num = n => Math.round(n).toLocaleString('en-IN');
const kpis = arr => arr.map(([v, l, k]) => `<div class="${k ? 'key' : ''}"><b>${v}</b><span>${l}</span></div>`).join('');
const table = (head, rows, opts = {}) => /* opts.left: column indexes kept left-aligned */
  `<thead><tr>${head.map((h, i) => `<th class="${i && !(opts.left || []).includes(i) ? 'n' : ''}">${h}</th>`).join('')}</tr></thead><tbody>` +
  rows.map(r => `<tr class="${r.tot ? 'tot' : ''}">${r.c.map((c, i) => {
    const neg = typeof c === 'number' && c < 0;
    return `<td class="${i && !(opts.left || []).includes(i) ? 'n' : ''}${neg ? ' neg' : ''}">${typeof c === 'number' ? (opts.raw ? num(c) : inr(c)) : c}</td>`;
  }).join('')}</tr>`).join('') + '</tbody>';
const B = D.base, K = D.kit, L = D.lite, X = D.box, T = D.totals;

// hero + problem
$('heroStats').innerHTML = [['₹' + D.meal.net_per_meal.toFixed(0), 'per home-cooked meal'], [cr(T.rev), 'year-one revenue (plan)'], [D.payback.month, 'investors paid back']]
  .map(([v, l]) => `<div><dd>${v}</dd><dt>${l}</dt></div>`).join('');
const meals = [['Food delivery app', D.meal.swiggy], ['Tiffin service', D.meal.tiffin], ['PG mess (often skipped)', D.meal.mess], ['DomChef refill meal', D.meal.net_per_meal, 1]];
$('mealBars').innerHTML = '<h3>Typical cost per meal in Delhi</h3>' + meals.map(([l, v, us]) =>
  `<div class="bar ${us ? 'us' : ''}"><div class="lab"><span>${l}</span><span>₹${Math.round(v)}</span></div><div class="track"><div class="fill" style="width:${v / D.meal.swiggy * 100}%"></div></div></div>`).join('') +
  '<p class="note">Approximate market prices, Delhi NCR, 2026.</p>';

// pricing
const plans = [
  [L.name, L.price, 'one time', ['Foldable cookware & utensil set', '7 starter meals + QR recipes', 'For hostels that ban cooktops']],
  [K.name, K.price, 'one time · ₹1,899 for partner hostels', ['1200W compact induction', 'Full foldable cookware set', '7 starter meals + QR recipes', '1-year cooktop warranty'], 1],
  [X.name, X.price, `about ₹${Math.round(X.price / 10)} per meal · subscribe & save 5%`, ['10 single-person meal packs', '5 rotating recipes each week', 'Delivered to your PG or hostel desk']]];
$('plans').innerHTML = plans.map(([n, p, per, f, star]) =>
  `<article class="plan ${star ? 'star' : ''}"><h3>${n}</h3><div class="price">₹${num(p)}</div><div class="per">${per}</div><ul>${f.map(x => `<li>${x}</li>`).join('')}</ul></article>`).join('');

// stage 4-5
$('k45').innerHTML = kpis([[inr(X.contrib), 'contribution per refill box', 1], [X.margin + '%', 'box contribution margin'], [num(D.be.boxes), 'boxes/month to break even'], [D.ltv_cac + '×', 'LTV / CAC']]);
$('evRev').textContent = inr(D.pilot.revenue) + ' (40 kits + 60 boxes)';
const ueCard = (p, label) => `<article><h4>${label}</h4><table><tbody>
  <tr><td>Selling price</td><td class="n">${inr(p.price)}</td></tr>
  <tr><td>Avg discount</td><td class="n">${inr(-p.discount)}</td></tr>
  <tr><td><b>Net revenue</b></td><td class="n"><b>${inr(p.net)}</b></td></tr>
  ${Object.entries(p.costs).map(([k, v]) => `<tr><td>${k}</td><td class="n">${inr(v)}</td></tr>`).join('')}
  <tr><td><b>Total variable cost</b></td><td class="n"><b>${inr(p.var)}</b></td></tr></tbody></table>
  <div class="res c"><span>Contribution</span><span>${inr(p.contrib)} · ${p.margin}%</span></div></article>`;
$('ue').innerHTML = ueCard(X, 'Weekly Refill Box (the core unit)') + ueCard(K, 'Starter Kit (sold near cost)') + ueCard(L, 'Lite Kit');
$('fixedT').innerHTML = table(['Monthly fixed costs', '₹'], [...Object.entries(D.fixed).map(([k, v]) => ({c: [k, v]})), {c: ['Total monthly fixed costs', D.fixed_total], tot: 1}]);
$('opT').innerHTML = table(['Base month (800 boxes)', '₹'], [
  {c: ['Revenue: 800 × ₹617', 800 * X.net]}, {c: ['Variable costs: 800 × ₹406', -800 * X.var]},
  {c: ['Monthly contribution', D.be.base_contrib]}, {c: ['Fixed costs', -D.fixed_total]},
  {c: ['Monthly operating profit', D.be.base_profit], tot: 1}]);
$('be').innerHTML = [['Fixed costs', inr(D.fixed_total)], ['÷ Contribution per box', inr(X.contrib)], ['Break-even boxes', num(D.be.boxes) + ' / month'],
  ['Break-even revenue', inr(D.be.revenue)], ['Margin of safety', D.be.mos_pct + '% (' + D.be.mos_boxes + ' boxes)']]
  .map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('');
$('cacT').innerHTML = `<thead><tr><th>Metric</th><th>Calculation</th><th>Result</th></tr></thead><tbody>${[
  ['Customer acquisition cost', 'Ambassador ₹150 + PG tie-up ₹80 + digital ₹70', inr(D.cac)],
  ['Blended kit contribution', '70% Starter × ₹136 + 30% Lite × ₹166', inr(Math.round(K.contrib * 0.7 + L.contrib * 0.3))],
  ['Monthly contribution per active customer', '2 boxes × ₹211', inr(2 * X.contrib)],
  ['Expected lifetime', '1 ÷ 15% monthly churn', D.lifetime + ' months'],
  ['Contribution-based LTV', 'Kit + ₹422 × 6.7 months', inr(D.ltv)],
  ['LTV / CAC', `${inr(D.ltv)} ÷ ${inr(D.cac)}`, D.ltv_cac + '× (target above 3×)'],
  ['CAC payback', '₹300 ÷ ₹422 per month', 'under 1 month']]
  .map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
$('scen45').innerHTML = table(['Parameter', 'Conservative', 'Base', 'Optimistic'], [
  {c: ['Boxes sold / month', '400', '800', '1,200']}, {c: ['Contribution / box', X.contrib, X.contrib, X.contrib]},
  {c: ['Monthly contribution', 400 * X.contrib, 800 * X.contrib, 1200 * X.contrib]},
  {c: ['Monthly fixed costs', D.fixed_total, D.fixed_total, D.fixed_total]},
  {c: ['Operating profit / (loss)', 400 * X.contrib - D.fixed_total, 800 * X.contrib - D.fixed_total, 1200 * X.contrib - D.fixed_total], tot: 1}]);

// stage 6
const tl = [['Finalise MVP & recipes', 18, 26, 'CEO + COO', 'Kit BOM, 5 tested recipes'], ['Confirm suppliers & costs', 21, 31, 'COO + CFO', '2 quotes per item'],
  ['Marketing & order process', 28, 34, 'CMO + CTO', 'WhatsApp catalogue, posters'], ['Pilot launch', 35, 35, 'CEO', 'Mon 4 Jan, first 15 orders'],
  ['Pilot delivery', 35, 55, 'COO', 'Order & delivery log'], ['Feedback & follow-up', 42, 59, 'CMO', '40 feedback forms'],
  ['Analyse vs targets', 56, 60, 'CFO', 'Pilot dashboard'], ['Go / Pivot / Stop review', 61, 61, 'Board', 'Decision memo, 30 Jan']];
// day index: 1 = 1 Dec 2026; 35 = 4 Jan 2027
const day = d => { const t = new Date(2026, 11, d); return t.toLocaleDateString('en-IN', {day: 'numeric', month: 'short'}); };
const span0 = 18, span1 = 68, pct = d => (d - span0) / (span1 - span0) * 100;
$('timeline').innerHTML = `<div class="tl head"><span>Activity</span><div class="t">${day(18)} → ${day(61)}</div></div>` +
  tl.map(([a, s, e, o, out]) => `<div class="tl"><span><b>${a}</b><br>${o} · ${out}</span><div class="t"><i style="left:${pct(s)}%;width:max(${pct(e + 1) - pct(s)}%,8px)">${day(s)}${e > s ? '–' + day(e) : ''}</i></div></div>`).join('');
$('pilotBudget').innerHTML = table(['Cost item', 'Basis', 'Estimated'], [
  ...Object.entries(D.pilot.budget).map(([k, v]) => ({c: [k, v.why, v.amt]})), {c: ['Total pilot cost', '', D.pilot.cost], tot: 1}], {left: [1]});
const P = D.pilot;
$('pilotTargets').innerHTML = `<thead><tr><th>Metric</th><th class="n">Target</th></tr></thead><tbody>${[
  ['Prospects reached', '400'], ['Leads / enquiries', '120'], ['Trials / cook-along attendees', '60'], ['Paying customers', P.customers + ' (' + P.kits + ' Starter, ' + P.lite + ' Lite)'],
  ['Refill boxes delivered', P.boxes], ['Revenue collected', inr(P.revenue)], ['Avg order value', inr(P.revenue / (P.customers + P.boxes))],
  ['Contribution per box', '≥ ₹180'], ['Repeat customers', '≥ 15'], ['Refunds / defects', '≤ 2'], ['Satisfaction', '≥ 4.2 / 5']]
  .map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join('')}</tbody>`;
const maxR = Math.max(...B.map(r => r.rev));
$('revChart').innerHTML = B.map(r => `<div class="c ${r.op > 0 ? 'pos' : ''}"><b>${(r.rev / 1e5).toFixed(1)}L</b><i style="height:${r.rev / maxR * 100}%"></i><em>${r.m.slice(0, 3)}</em></div>`).join('');
$('proj').innerHTML = `<thead><tr><th>Month</th><th class="n">New customers</th><th class="n">Active</th><th class="n">Kits</th><th class="n">Refill boxes</th><th class="n">Revenue</th><th>Basis / action</th></tr></thead><tbody>` +
  B.map((r, i) => `<tr><td>M${i + 1} ${r.m}</td><td class="n">${num(r.new)}</td><td class="n">${num(r.active)}</td><td class="n">${num(r.kits)}</td><td class="n">${num(r.boxes)}</td><td class="n">${inr(r.rev)}</td><td>${r.note}</td></tr>`).join('') +
  `<tr class="tot"><td>Total</td><td class="n">${num(T.new)}</td><td class="n">${num(B[11].active)} at end</td><td class="n">${num(T.new)}</td><td class="n">${num(T.boxes)}</td><td class="n">${inr(T.rev)}</td><td></td></tr></tbody>`;
const S = D.scen;
$('scen6').innerHTML = `<thead><tr><th>Driver / result</th><th class="n">Conservative</th><th class="n">Base</th><th class="n">Optimistic</th><th>Reason</th></tr></thead><tbody>${[
  ['New customers (12 months)', num(S.cons.new), num(S.base.new), num(S.opt.new), '0.65× / 1× / 1.35× the partnership pipeline'],
  ['Monthly churn', '20%', '15%', '12%', 'How sticky the refill habit is'],
  ['Boxes per active customer', '1.7', '2.0', '2.2', 'Share of meals cooked at home'],
  ['Refill boxes (12 months)', num(S.cons.boxes), num(S.base.boxes), num(S.opt.boxes), ''],
  ['Active customers at month 12', num(S.cons.end_active), num(S.base.end_active), num(S.opt.end_active), ''],
  ['12-month revenue', inr(S.cons.rev), inr(S.base.rev), inr(S.opt.rev), ''],
  ['12-month operating profit', inr(S.cons.op), inr(S.base.op), inr(S.opt.op), 'Fixed costs are kept the same, to show the effect of demand'],
  ['Trigger', 'Churn above 25% → cut 2nd shift, pivot to bulk deals', 'Plan', 'Above 1,500 active → open Bengaluru early', '']]
  .map(r => `<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</tbody>`;

// stage 7
$('k7').innerHTML = kpis([[cr(T.rev), 'year-one revenue'], [Math.round(T.gp / T.rev * 100) + '%', 'gross margin'], [D.be_month, 'first profitable month', 1], [D.payback.month, 'peak cash burn recovered'], [lakh(D.funding.ask), 'pre-seed ask']]);
const fin = (rows, tot) => `<thead><tr><th>Particulars</th>${B.map(r => `<th class="n">${r.m}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>` +
  rows.map(([l, f, t, noTot]) => `<tr class="${t ? 'tot' : ''}"><td>${l}</td>${B.map(r => { const v = f(r); return `<td class="n${v < 0 ? ' neg' : ''}">${inr(v)}</td>`; }).join('')}<td class="n">${noTot ? '' : inr(B.reduce((s, r) => s + f(r), 0))}</td></tr>`).join('') + '</tbody>';
$('pl').innerHTML = fin([
  ['Revenue / sales', r => r.rev, 1], ['Cost of sales (materials, product, delivery)', r => r.cos], ['Gross profit', r => r.gp, 1],
  ['Salaries / wages', r => r.sal], ['Rent, utilities & administration', r => r.rent], ['Marketing & promotion', r => r.mkt],
  ['Technology / other operating expenses', r => r.tech], ['Total operating expenses', r => r.opex, 1], ['Operating profit / (loss)', r => r.op, 1],
  ['Depreciation, interest & tax', r => r.other], ['Net profit / (loss)', r => r.net, 1]]);
$('cf').innerHTML = fin([
  ['Opening cash balance', r => r.opening, 0, 1], ['Cash received from customers', r => r.rev], ['Owner / investor funds received', r => r.fund_in], ['Loan / other cash received', r => 0],
  ['Total cash inflows', r => r.cin, 1], ['Inventory, materials & suppliers paid', r => r.cos], ['Salaries, rent & operating payments', r => r.opex],
  ['Equipment / set-up purchases', r => r.setup_out], ['Loan repayment, interest & other', r => 0], ['Total cash outflows', r => r.cout, 1],
  ['Net cash flow', r => r.ncf, 1], ['Closing cash balance', r => r.closing, 1, 1]]);
const I = D.initial;
$('fund').innerHTML = `<thead><tr><th>Particulars</th><th class="n">Amount</th><th>Basis</th></tr></thead><tbody>${[
  ['<b>A. Initial / one-time investment</b>', '', ''], ...Object.entries(I).map(([k, v]) => [k, inr(v.amt), v.why]),
  ['<b>Total initial investment (A)</b>', inr(D.initial_total), 'Spent in Jan 2027, before Month 1', 1],
  ['<b>B. Working-capital buffer</b>', '', ''], ['Largest cumulative cash shortfall (from 7B)', inr(D.wc_buffer), 'Operating losses Feb–Aug 2027'],
  ['Contingency reserve', inr(D.contingency), 'About 1.5 months of fixed costs'], ['<b>Total working capital & contingency (B)</b>', inr(D.wc_buffer + D.contingency), '', 1],
  ['<b>C. Total funding required (A + B)</b>', inr(D.funding_required), '', 1],
  ['<b>D. Funds available</b>', '', ''], ['Promoter / team contribution', inr(D.promoter), '3 founders × ₹1,00,000'],
  ['Family, friends, investor or grant funding', inr(D.funding.ask), `Pre-seed ask: ${D.funding.equity_pct}% equity`], ['Loan / other committed funds', inr(0), 'None assumed'],
  ['<b>Total funds available (D)</b>', inr(D.promoter + D.funding.ask), '', 1],
  ['<b>Additional funding gap (C − D)</b>', inr(D.funding_required - D.promoter - D.funding.ask), 'Negative = surplus kept as growth runway for FY2', 1]]
  .map(([a, b, c, t]) => `<tr class="${t ? 'tot' : ''}"><td>${a}</td><td class="n">${b}</td><td>${c}</td></tr>`).join('')}</tbody>`;

// leadership + invest
$('staffT').innerHTML = `<thead><tr><th>From</th><th>Hire / change</th><th class="n">Monthly cost</th></tr></thead><tbody>` +
  D.staff.map(s => `<tr><td>${s.from_m}</td><td>${s.role}</td><td class="n">${inr(s.cost)}</td></tr>`).join('') + '</tbody>';
$('years').innerHTML = D.years.map(y => `<div><span>${y.y}</span><b>${cr(y.rev)}</b><span>Operating profit ${inr(y.ebitda)} · ${num(y.customers)} active customers · ${y.cities}</span></div>`).join('') +
  '<p class="note">FY2 and FY3 are top-down estimates from the FY1 exit run-rate (3.2× and 2.3× growth).</p>';
const F = D.funding;
$('askH').textContent = `We are raising ${lakh(F.ask)} for ${F.equity_pct}% equity`;
$('askP').textContent = `Pre-money valuation ${cr(F.pre_money)}. With ${lakh(D.promoter)} from the founders, this covers the ${lakh(D.funding_required)} launch requirement and leaves runway for the second city.`;
$('askList').innerHTML = [`Monthly break-even in ${D.be_month} (month 8)`, `Peak cash burn of ${lakh(D.peak_burn)} recovered by ${D.payback.month} (month ${D.payback.m_index})`,
  `Year-one revenue ${cr(T.rev)}, FY3 ${cr(D.years[2].rev)}`, `LTV/CAC of ${D.ltv_cac}× on a ₹${D.cac} acquisition cost`, 'Funds released in two tranches tied to milestones'].map(x => `<li>${x}</li>`).join('');
$('useBars').innerHTML = Object.entries(F.use).map(([k, v]) =>
  `<div class="bar"><div class="lab"><span>${k}</span><span>${lakh(F.ask * v)} · ${Math.round(v * 100)}%</span></div><div class="track"><div class="fill" style="width:${v * 100 / 0.35}%"></div></div></div>`).join('');

// label stacked table cells on phones
for (const c of document.querySelectorAll('.stack td')) {
  let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan;
  c.dataset.l = c.closest('table').querySelector('thead tr')?.cells[i]?.textContent || '';
}
}
