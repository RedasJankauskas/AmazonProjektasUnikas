import { loadProductsFetch } from '../data/products.js';
import { orders } from '../data/orders.js';
import renderCartQuantity from './amazon/cartQuantity.js';
import productSearch from './amazon/productSearch.js';
import { orderHTML } from './orderHistory/view.js';
import { bindRepeatPurchases } from './orderHistory/actions.js';

async function loadPage() {
  await loadProductsFetch();
  renderCartQuantity();
  document.querySelector('.js-orders-grid').innerHTML = orders.map(orderHTML).join('');
  bindRepeatPurchases();
  productSearch();
}

loadPage();
