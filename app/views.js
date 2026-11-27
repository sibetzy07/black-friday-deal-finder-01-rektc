// Views: the deal list and the deal detail page, rendered from data.js.
// All prices, discounts and verdicts are computed here from the verified
// sale and usual prices — nothing is hard-coded twice.

import { DEALS, CATEGORIES, STORES, CHECKED_LABEL, CHECKED_NOTE, discountOf, savingsOf, verdictOf, bySlug } from './data.js';

export const state = {
  query: '',
  category: 'All categories',
  store: 'All stores',
  minDiscount: 0,
  sort: 'biggest-saving',
};

const money = (n) =>
  '$' + n.toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function verdictBadge(deal) {
  const v = verdictOf(deal);
  return '<span class="verdict ' + v.tone + '">' + esc(v.label) + '</span>';
}

function cardHtml(deal) {
  const pct = discountOf(deal);
  const tag = deal.tag ? ' · ' + esc(deal.tag) : '';
  return (
    '<article class="card">' +
    '<div class="card-top"><span class="cat">' + esc(deal.category) + tag + '</span>' +
    '<span class="pct">−' + pct + '%</span></div>' +
    '<h2><a href="#/deal/' + deal.slug + '">' + esc(deal.name) + '</a></h2>' +
    '<p class="store">' + esc(deal.brand) + ' · ' + esc(deal.store) + '</p>' +
    '<div class="price-row"><span class="sale">' + money(deal.sale) + '</span>' +
    '<span class="usual">' + money(deal.usual) + '</span>' +
    '<span class="save">Save ' + money(savingsOf(deal)) + '</span></div>' +
    verdictBadge(deal) +
    '<p class="checked">Checked ' + esc(CHECKED_LABEL) + ' · ' + esc(deal.source) + '</p>' +
    '<a class="go" href="#/deal/' + deal.slug + '">See the verdict →</a>' +
    '</article>'
  );
}

function filteredDeals() {
  const q = state.query.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category !== 'All categories' && d.category !== state.category) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (discountOf(d) < state.minDiscount) return false;
    if (q && !(d.name + ' ' + d.brand + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === 'biggest-saving') list.sort((a, b) => savingsOf(b) - savingsOf(a));
  else if (state.sort === 'biggest-discount') list.sort((a, b) => discountOf(b) - discountOf(a));
  else if (state.sort === 'lowest-price') list.sort((a, b) => a.sale - b.sale);
  else if (state.sort === 'highest-price') list.sort((a, b) => b.sale - a.sale);
  return list;
}

function options(values, current) {
  return values.map((v) => '<option value="' + esc(v) + '"' + (v === current ? ' selected' : '') + '>' + esc(v) + '</option>').join('');
}

export function listView(root) {
  const list = filteredDeals();
  const discounts = [0, 20, 30, 50];
  const discountLabels = { 0: 'Any discount', 20: '20% off or more', 30: '30% off or more', 50: '50% off or more' };
  const sorts = [
    ['biggest-saving', 'Biggest saving first'],
    ['biggest-discount', 'Biggest % off first'],
    ['lowest-price', 'Lowest price first'],
    ['highest-price', 'Highest price first'],
  ];
  root.innerHTML =
    '<h1>16 real Black Friday deals, checked one by one</h1>' +
    '<p class="lede">No inflated “was” prices, no mystery links. Each deal below shows its store, its sale price, its usual price, when it was checked — and an honest verdict on whether it is really a deal.</p>' +
    '<div class="controls" role="search">' +
    '<input type="search" id="q" placeholder="Search deals — try “Dyson”, “TV”, “LEGO”…" value="' + esc(state.query) + '" aria-label="Search deals">' +
    '<select id="cat" aria-label="Filter by category">' + options(['All categories', ...CATEGORIES], state.category) + '</select>' +
    '<select id="store" aria-label="Filter by store">' + options(['All stores', ...STORES], state.store) + '</select>' +
    '<select id="disc" aria-label="Filter by discount">' + discounts.map((d) => '<option value="' + d + '"' + (state.minDiscount === d ? ' selected' : '') + '>' + discountLabels[d] + '</option>').join('') + '</select>' +
    '<select id="sort" aria-label="Sort deals">' + sorts.map(([v, l]) => '<option value="' + v + '"' + (state.sort === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' +
    '<span class="count">' + list.length + ' of ' + DEALS.length + ' deals</span>' +
    '</div>' +
    '<div class="chips">' +
    ['All categories', ...CATEGORIES].map((c) => '<button class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (state.category === c) + '">' + esc(c) + '</button>').join('') +
    '</div>' +
    (list.length
      ? '<div class="grid">' + list.map(cardHtml).join('') + '</div>'
      : '<div class="empty"><strong>No deals match.</strong><br>Try clearing the search or loosening a filter.</div>') +
    '<p class="checked" style="margin-top:16px">' + esc(CHECKED_NOTE) + '</p>';

  root.querySelector('#q').addEventListener('input', (e) => { state.query = e.target.value; refreshList(root); });
  root.querySelector('#cat').addEventListener('change', (e) => { state.category = e.target.value; render(root); });
  root.querySelector('#store').addEventListener('change', (e) => { state.store = e.target.value; render(root); });
  root.querySelector('#disc').addEventListener('change', (e) => { state.minDiscount = Number(e.target.value); render(root); });
  root.querySelector('#sort').addEventListener('change', (e) => { state.sort = e.target.value; render(root); });
  root.querySelectorAll('.chip').forEach((b) =>
    b.addEventListener('click', () => { state.category = b.dataset.cat; render(root); }),
  );
}

// Re-render only the grid + count while typing, keeping focus in the box.
function refreshList(root) {
  const list = filteredDeals();
  const grid = root.querySelector('.grid');
  const empty = root.querySelector('.empty');
  const count = root.querySelector('.count');
  if (count) count.textContent = list.length + ' of ' + DEALS.length + ' deals';
  if (list.length) {
    if (grid) grid.innerHTML = list.map(cardHtml).join('');
    else if (empty) empty.outerHTML = '<div class="grid">' + list.map(cardHtml).join('') + '</div>';
  } else if (grid) {
    grid.outerHTML = '<div class="empty"><strong>No deals match.</strong><br>Try clearing the search or loosening a filter.</div>';
  }
}

export function detailView(root, slug) {
  const deal = bySlug(slug);
  if (!deal) {
    root.innerHTML = '<div class="empty"><strong>That deal is not on the list.</strong><br><a href="#/">Back to all deals</a></div>';
    return;
  }
  const pct = discountOf(deal);
  const v = verdictOf(deal);
  const others = DEALS.filter((d) => d.category === deal.category && d.slug !== deal.slug).slice(0, 3);
  root.innerHTML =
    '<section class="detail">' +
    '<a class="back" href="#/">← All deals</a>' +
    '<h1>' + esc(deal.name) + '</h1>' +
    '<p class="store">' + esc(deal.brand) + ' · ' + esc(deal.category) + ' · ' + esc(deal.store) + (deal.tag ? ' · ' + esc(deal.tag) : '') + '</p>' +
    '<div class="facts">' +
    '<div class="fact"><b>Sale price</b><span>' + money(deal.sale) + '</span></div>' +
    '<div class="fact"><b>Usual price</b><span>' + money(deal.usual) + '</span></div>' +
    '<div class="fact"><b>You save</b><span>' + money(savingsOf(deal)) + ' (' + pct + '%)</span></div>' +
    '<div class="fact"><b>Verdict</b><span style="font-size:15px">' + esc(v.label) + '</span></div>' +
    '</div>' +
    '<div class="why"><h2>Is it really a deal?</h2><p><strong>' + esc(v.label) + '.</strong> ' + esc(v.why) + '</p><p>' + esc(deal.note) + '</p></div>' +
    '<div class="proof"><h2>Proof</h2>' +
    '<p>Price checked ' + esc(CHECKED_LABEL) + ' — source: ' + esc(deal.source) + '. The sale price and the usual price above are the two figures the store itself showed side by side; the ' + pct + '% discount is computed from them, not from an advertised claim.</p>' +
    '<p>' + esc(CHECKED_NOTE) + '</p></div>' +
    '<a class="store-btn" href="' + esc(deal.url) + '" target="_blank" rel="noopener">See it at ' + esc(deal.store) + ' →</a>' +
    '<p class="checked">Link opens the store product page in a new tab. DealVerdict earns nothing from the link.</p>' +
    '</section>' +
    (others.length
      ? '<h2 style="margin-top:22px">More in ' + esc(deal.category) + '</h2><div class="grid">' + others.map(cardHtml).join('') + '</div>'
      : '');
}

export function render(root) {
  const hash = window.location.hash || '#/';
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) detailView(root, m[1]);
  else listView(root);
  window.scrollTo(0, 0);
}
