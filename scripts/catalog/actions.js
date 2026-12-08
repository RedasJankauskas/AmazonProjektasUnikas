import { cart } from '../../data/cart.js';
import { getProduct } from '../../data/products.js';
import renderCartQuantity from '../amazon/cartQuantity.js';

function addSelectedQuantity(event) {
  const productId = event.currentTarget.dataset.productId;
  const selector = document.querySelector(`.js-quantity-selector-${productId}`);
  cart.addToCart(productId, Number(selector.value));
  renderCartQuantity();
}

function selectColor(event) {
  const button = event.currentTarget;
  const product = getProduct(button.dataset.productId);
  if (!button.classList.contains('is-selected')) {
    document.querySelector('.is-selected')?.classList.remove('is-selected');
    button.classList.add('is-selected');
  }
  const color = button.innerHTML.toLowerCase();
  product.image = `images/products/variations/adults-plain-cotton-tshirt-2-pack-${color}.jpg`;
  console.log(product);
}

export function bindCatalogActions() {
  document.querySelectorAll('.js-add-to-cart').forEach(button => button.addEventListener('click', addSelectedQuantity));
  document.querySelectorAll('.js-variation-option').forEach(button => button.addEventListener('click', selectColor));
}
