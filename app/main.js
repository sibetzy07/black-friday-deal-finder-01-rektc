// Entry point: hash routing for the deal list and deal detail pages.
// No network requests are made at runtime; every link out is a plain
// anchor to a store page.

import { render, state } from './views.js';

const root = document.getElementById('app');

// Shareable filtered views: ?q=…&cat=…&store=…&disc=… pre-fill the filters.
const params = new URLSearchParams(window.location.search);
if (params.get('q')) state.query = params.get('q');
if (params.get('cat')) state.category = params.get('cat');
if (params.get('store')) state.store = params.get('store');
if (params.get('disc')) state.minDiscount = Number(params.get('disc')) || 0;
if (params.get('sort')) state.sort = params.get('sort');

function show() {
  render(root);
}

window.addEventListener('hashchange', show);
show();
