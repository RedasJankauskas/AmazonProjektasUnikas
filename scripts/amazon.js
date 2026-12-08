import { products, loadProductsFetch } from '../data/products.js';
import renderCartQuantity from './amazon/cartQuantity.js';
import productSearch from './amazon/productSearch.js';
import { catalogHTML } from './catalog/grid.js';
import { bindCatalogActions } from './catalog/actions.js';

async function renderProductsGrid() {
  await loadProductsFetch();
  renderCartQuantity();
  const search = new URL(window.location.href).searchParams.get('search');
  document.querySelector('.js-products-grid').innerHTML = catalogHTML(products, search);
  bindCatalogActions();
  productSearch();
}

renderProductsGrid();
